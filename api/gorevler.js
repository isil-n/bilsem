// Bu dosya öğrencinin seviyesine uygun oyun görevlerini veya
// öğretmen bağlantısıyla açılan ön/son test görevlerini döndürür.

import { GOREVLER, LEVELLER, TEST_GOREVLERI } from "./_gorevler.js";
import { ServisHatasi, kodDogrula, sb } from "./_yardimci.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ hata: "Yalnızca GET isteği kabul edilir." });
  }

  try {
    const mod = req.query?.mod;

    // Ön veya son test görevleri isteniyorsa (oyun görevlerinden tamamen ayrıdır)
    if (mod === "on" || mod === "son") {
      return res.status(200).json({
        mod,
        gorevler: TEST_GOREVLERI[mod],
      });
    }

    const kod = kodDogrula(req.query?.kod);
    if (!kod) {
      return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
    }

    const ogrenciler = await sb(
      `ogrenciler?kod=eq.${encodeURIComponent(kod)}&select=kod,grup,level`
    );
    if (!ogrenciler || ogrenciler.length === 0) {
      return res.status(404).json({ hata: "Öğrenci kodu bulunamadı. Kodunu kontrol et." });
    }

    const ogrenci = ogrenciler[0];
    if (ogrenci.grup !== "oyun") {
      return res.status(403).json({ hata: "Bu ekran yalnızca eğitim grubu öğrencileri içindir." });
    }

    const level = ogrenci.level || 1;
    const levelBilgi = LEVELLER[level] || LEVELLER[1];

    // Öğrencinin mevcut sınıfına ait görevler (ve önceki sınıflara göz atmak isterse açık olanlar)
    const gorevler = Object.values(GOREVLER).filter((g) => g.level === level);

    return res.status(200).json({
      level,
      level_baslik: levelBilgi.baslik,
      level_aciklama: levelBilgi.aciklama,
      aktif_kriterler: levelBilgi.kriterler,
      gorevler,
    });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/gorevler BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
