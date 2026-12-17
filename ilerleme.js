// Bu dosya öğrencinin mevcut levelını, toplam puanını, rozetlerini,
// son denemelerini ve kriter bazlı ortalamalarını döndürür.

import {
  LEVELLER,
  ROZET_TANIMLARI,
  SEVIYE_ATLAMA_KURALI,
  kayitOrtalamasi,
} from "./_gorevler.js";
import { ServisHatasi, TUM_KRITERLER, kodDogrula, sb } from "./_yardimci.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ hata: "Yalnızca GET isteği kabul edilir." });
  }

  try {
    const kod = kodDogrula(req.query?.kod);
    if (!kod) {
      return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
    }

    const ogrenciler = await sb(
      `ogrenciler?kod=eq.${encodeURIComponent(kod)}&select=kod,grup,level,toplam_puan,rozetler,on_test_tamam,son_test_tamam`
    );
    if (!ogrenciler || ogrenciler.length === 0) {
      return res.status(404).json({ hata: "Öğrenci kodu bulunamadı. Kodunu kontrol et." });
    }

    const ogrenci = ogrenciler[0];
    const level = ogrenci.level || 1;
    const levelBilgi = LEVELLER[level] || LEVELLER[1];

    const denemeler = await sb(
      `denemeler?kod=eq.${encodeURIComponent(kod)}&order=olusturma.desc&limit=50&select=id,level,gorev_id,puan_hedef,puan_baglam,puan_rol,puan_format,puan_kisit,olusturma`
    );

    // Kriter bazlı genel ortalamalar
    const kriterOrtalamalari = {};
    for (const k of TUM_KRITERLER) {
      const degerler = (denemeler || [])
        .map((d) => d[`puan_${k}`])
        .filter((v) => typeof v === "number");
      kriterOrtalamalari[k] =
        degerler.length > 0
          ? Math.round((degerler.reduce((a, b) => a + b, 0) / degerler.length) * 100) / 100
          : null;
    }

    // Mevcut level'daki son 3 deneme ilerlemesi
    const buLevelDenemeleri = (denemeler || []).filter((d) => d.level === level);
    const sonUc = buLevelDenemeleri.slice(0, SEVIYE_ATLAMA_KURALI.minDeneme);
    const sonUcOrtalama =
      sonUc.length > 0
        ? Math.round((sonUc.reduce((acc, d) => acc + kayitOrtalamasi(d), 0) / sonUc.length) * 100) / 100
        : 0;

    return res.status(200).json({
      kod: ogrenci.kod,
      grup: ogrenci.grup,
      level,
      level_baslik: levelBilgi.baslik,
      level_aciklama: levelBilgi.aciklama,
      aktif_kriterler: levelBilgi.kriterler,
      toplam_puan: ogrenci.toplam_puan || 0,
      rozetler: (ogrenci.rozetler || []).map((id) => ({
        id,
        ...(ROZET_TANIMLARI[id] || { ad: id, aciklama: "" }),
      })),
      on_test_tamam: Boolean(ogrenci.on_test_tamam),
      son_test_tamam: Boolean(ogrenci.son_test_tamam),
      kriter_ortalamalari: kriterOrtalamalari,
      level_ilerleme: {
        yapilan_deneme: buLevelDenemeleri.length,
        gereken_deneme: SEVIYE_ATLAMA_KURALI.minDeneme,
        son_uc_ortalama: sonUcOrtalama,
        hedef_ortalama: SEVIYE_ATLAMA_KURALI.minOrtalama,
      },
      son_denemeler: (denemeler || []).slice(0, 10),
    });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/ilerleme BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
