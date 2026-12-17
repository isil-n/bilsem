// Bu dosya öğrencinin gönderdiği oyun promptunu Gemini API ile değerlendirir,
// puan, rozet ve level atlama kurallarını uygular ve veritabanına kaydeder.

import {
  GOREVLER,
  LEVELLER,
  ROZET_TANIMLARI,
  SEVIYE_ATLAMA_KURALI,
  denemePuaniHesapla,
  kayitOrtalamasi,
  yeniRozetleriBul,
} from "./_gorevler.js";
import { ANA_TALIMAT, levelEkiOlustur } from "./_talimat.js";
import {
  ServisHatasi,
  geminiDegerlendir,
  govdeOku,
  kodDogrula,
  promptDogrula,
  sb,
} from "./_yardimci.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ hata: "Yalnızca POST isteği kabul edilir." });
  }

  try {
    const govde = govdeOku(req);
    if (!govde) {
      return res.status(400).json({ hata: "Geçersiz JSON verisi." });
    }

    const kod = kodDogrula(govde.kod);
    if (!kod) {
      return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
    }

    const gorev = GOREVLER[govde.gorevId];
    if (!gorev) {
      return res.status(400).json({ hata: "Geçersiz görev seçimi." });
    }

    const temizPrompt = promptDogrula(govde.prompt);
    if (!temizPrompt) {
      return res.status(400).json({ hata: "Komut 3 ile 1000 karakter arasında olmalı." });
    }

    // Öğrenciyi ve seviyesini veritabanından oku (istemciye güvenme)
    const ogrenciler = await sb(
      `ogrenciler?kod=eq.${encodeURIComponent(kod)}&select=kod,grup,level,toplam_puan,rozetler`
    );
    if (!ogrenciler || ogrenciler.length === 0) {
      return res.status(404).json({ hata: "Öğrenci kodu bulunamadı. Kodunu kontrol et." });
    }

    const ogrenci = ogrenciler[0];
    if (ogrenci.grup !== "oyun") {
      return res.status(403).json({ hata: "Bu ekran yalnızca eğitim grubu öğrencileri içindir." });
    }

    const level = ogrenci.level || 1;
    if (gorev.level > level) {
      return res.status(403).json({ hata: "Bu görev henüz açılmamış. Önce mevcut sınıfını tamamla." });
    }

    const aktifKriterler = (LEVELLER[level] || LEVELLER[1]).kriterler;

    // Günlük deneme sınırı (öğrenci başına 100/gün)
    const dunden = encodeURIComponent(new Date(Date.now() - 24 * 3600 * 1000).toISOString());
    const son24Saat = await sb(
      `denemeler?kod=eq.${encodeURIComponent(kod)}&olusturma=gte.${dunden}&select=id&limit=100`
    );
    if (son24Saat && son24Saat.length >= 100) {
      return res.status(429).json({ hata: "Günlük deneme sınırına (100) ulaştın. Yarın tekrar dene." });
    }

    // Etiket kaçışına karşı öğrenci metnindeki <ogrenci_promptu> etiketlerini temizle
    const guvenliPrompt = temizPrompt.replace(/<\/?ogrenci_promptu>/gi, "");

    const { puanlar, geri_bildirim } = await geminiDegerlendir({
      systemInstruction: ANA_TALIMAT + levelEkiOlustur(level),
      userText: `TASK: ${gorev.metin}\n\n<ogrenci_promptu>\n${guvenliPrompt}\n</ogrenci_promptu>`,
      aktifKriterler,
    });

    // Denemeyi kaydet
    await sb("denemeler", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        kod,
        level,
        gorev_id: gorev.id,
        prompt: temizPrompt,
        puan_hedef: puanlar.hedef,
        puan_baglam: puanlar.baglam,
        puan_rol: puanlar.rol,
        puan_format: puanlar.format,
        puan_kisit: puanlar.kisit,
        geri_bildirim,
      }),
    });

    // Puan ve level atlama hesaplaması
    const { denemePuani } = denemePuaniHesapla(puanlar, aktifKriterler);
    let yeniLevel = level;
    let levelAtladi = false;

    if (level < SEVIYE_ATLAMA_KURALI.maxLevel) {
      const levelDenemeleri = await sb(
        `denemeler?kod=eq.${encodeURIComponent(kod)}&level=eq.${level}&order=olusturma.desc&limit=${SEVIYE_ATLAMA_KURALI.minDeneme}&select=level,puan_hedef,puan_baglam,puan_rol,puan_format,puan_kisit`
      );

      if (levelDenemeleri && levelDenemeleri.length >= SEVIYE_ATLAMA_KURALI.minDeneme) {
        const toplamOrt = levelDenemeleri.reduce((acc, d) => acc + kayitOrtalamasi(d), 0);
        const sonOrt = toplamOrt / levelDenemeleri.length;
        if (sonOrt >= SEVIYE_ATLAMA_KURALI.minOrtalama) {
          yeniLevel = level + 1;
          levelAtladi = true;
        }
      }
    }

    // Rozetleri hesapla
    const { tumRozetler, yeniRozetler } = yeniRozetleriBul({
      mevcutRozetler: ogrenci.rozetler,
      puanlar,
      aktifKriterler,
      levelAtladi,
    });

    const yeniToplamPuan = (ogrenci.toplam_puan || 0) + denemePuani;

    // Öğrenci kaydını güncelle
    await sb(`ogrenciler?kod=eq.${encodeURIComponent(kod)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        level: yeniLevel,
        toplam_puan: yeniToplamPuan,
        rozetler: tumRozetler,
      }),
    });

    return res.status(200).json({
      level: yeniLevel,
      degerlendirilen_level: level,
      puanlar,
      geri_bildirim,
      deneme_puani: denemePuani,
      toplam_puan: yeniToplamPuan,
      yeni_rozetler: yeniRozetler.map((id) => ({ id, ...ROZET_TANIMLARI[id] })),
      level_atladi: levelAtladi,
    });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/degerlendir BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
