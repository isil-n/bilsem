// Bu dosya ön test ve son test yanıtlarını öğrenciye geri bildirim göstermeden kaydeder,
// arka planda sabit 5 kriterli rubrikle yapay zekâ puanlamasını yaparak testler tablosuna yazar.

import { TEST_GOREVLERI } from "./_gorevler.js";
import { ANA_TALIMAT, TEST_PUANLAMA_EKI } from "./_talimat.js";
import {
  ServisHatasi,
  TUM_KRITERLER,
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

    const tur = govde.tur;
    if (tur !== "on" && tur !== "son") {
      return res.status(400).json({ hata: "Geçersiz test türü." });
    }

    const gorevListesi = TEST_GOREVLERI[tur];
    const gorev = gorevListesi.find((g) => g.id === govde.gorevId);
    if (!gorev) {
      return res.status(400).json({ hata: "Geçersiz test görevi." });
    }

    const temizPrompt = promptDogrula(govde.prompt);
    if (!temizPrompt) {
      return res.status(400).json({ hata: "Komut 3 ile 1000 karakter arasında olmalı." });
    }

    const ogrenciler = await sb(
      `ogrenciler?kod=eq.${encodeURIComponent(kod)}&select=kod,on_test_tamam,son_test_tamam`
    );
    if (!ogrenciler || ogrenciler.length === 0) {
      return res.status(404).json({ hata: "Öğrenci kodu bulunamadı. Kodunu kontrol et." });
    }

    // Aynı öğrencinin aynı test görevini tekrar göndermesini engelle
    const mevcutKayit = await sb(
      `testler?kod=eq.${encodeURIComponent(kod)}&tur=eq.${tur}&gorev_id=eq.${encodeURIComponent(gorev.id)}&select=id&limit=1`
    );
    if (mevcutKayit && mevcutKayit.length > 0) {
      return res.status(409).json({ hata: "Bu test görevini zaten gönderdin." });
    }

    // Arka planda tüm 5 kriterle yapay zekâ puanını hesapla (öğrenciye gösterilmez)
    const guvenliPrompt = temizPrompt.replace(/<\/?ogrenci_promptu>/gi, "");
    let yzPuanlar = { hedef: null, baglam: null, rol: null, format: null, kisit: null };
    try {
      const sonuc = await geminiDegerlendir({
        systemInstruction: ANA_TALIMAT + TEST_PUANLAMA_EKI,
        userText: `TASK: ${gorev.metin}\n\n<ogrenci_promptu>\n${guvenliPrompt}\n</ogrenci_promptu>`,
        aktifKriterler: TUM_KRITERLER,
      });
      yzPuanlar = sonuc.puanlar;
    } catch (err) {
      // Yapay zekâ puanlaması geçici olarak başarısız olsa bile öğrencinin test promptu kaybolmamalı
      console.error("[/api/test YZ_PUANLAMA_ATLANDI]", err.message);
    }

    await sb("testler", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        kod,
        tur,
        gorev_id: gorev.id,
        prompt: temizPrompt,
        yz_puan_hedef: yzPuanlar.hedef,
        yz_puan_baglam: yzPuanlar.baglam,
        yz_puan_rol: yzPuanlar.rol,
        yz_puan_format: yzPuanlar.format,
        yz_puan_kisit: yzPuanlar.kisit,
      }),
    });

    // Bu test türündeki tüm görevler tamamlandıysa ogrenciler tablosunu işaretle
    const tamamlananlar = await sb(
      `testler?kod=eq.${encodeURIComponent(kod)}&tur=eq.${tur}&select=gorev_id`
    );
    const benzersizSayi = new Set((tamamlananlar || []).map((r) => r.gorev_id)).size;
    if (benzersizSayi >= gorevListesi.length) {
      const alan = tur === "on" ? "on_test_tamam" : "son_test_tamam";
      await sb(`ogrenciler?kod=eq.${encodeURIComponent(kod)}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ [alan]: true }),
      });
    }

    // Öğrenciye yalnızca kaydedildi bilgisi döner (puan/geri bildirim verilmez)
    return res.status(200).json({ mesaj: "Kaydedildi" });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/test BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
