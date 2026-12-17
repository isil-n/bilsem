// Bu dosya araştırmacının ADMIN_TOKEN ile veritabanı tablolarını
// istatistik programlarına (SPSS, Jamovi, Excel) doğrudan aktarılabilir UTF-8 BOM'lu CSV olarak indirmesini sağlar.

import { timingSafeEqual } from "node:crypto";
import { ServisHatasi, ortamDegiskeniAl, sb } from "../_yardimci.js";

const IZINLI_TABLOLAR = {
  denemeler: [
    "id",
    "kod",
    "level",
    "gorev_id",
    "prompt",
    "puan_hedef",
    "puan_baglam",
    "puan_rol",
    "puan_format",
    "puan_kisit",
    "geri_bildirim",
    "olusturma",
  ],
  testler: [
    "id",
    "kod",
    "tur",
    "gorev_id",
    "prompt",
    "yz_puan_hedef",
    "yz_puan_baglam",
    "yz_puan_rol",
    "yz_puan_format",
    "yz_puan_kisit",
    "elle_puan_hedef",
    "elle_puan_baglam",
    "elle_puan_rol",
    "elle_puan_format",
    "elle_puan_kisit",
    "olusturma",
  ],
  ogrenciler: [
    "kod",
    "grup",
    "level",
    "toplam_puan",
    "rozetler",
    "on_test_tamam",
    "son_test_tamam",
    "olusturma",
  ],
};

function tokenEslesir(gelen, beklenen) {
  const a = Buffer.from(String(gelen || ""), "utf8");
  const b = Buffer.from(String(beklenen || ""), "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

function csvHucresi(deger) {
  if (deger === null || deger === undefined) return "";
  const metin = Array.isArray(deger) ? deger.join("|") : String(deger);
  if (/[",\r\n]/.test(metin)) {
    return `"${metin.replace(/"/g, '""')}"`;
  }
  return metin;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ hata: "Yalnızca GET isteği kabul edilir." });
  }

  try {
    const beklenenToken = ortamDegiskeniAl("ADMIN_TOKEN");
    const gelenToken = (req.query?.token || "").trim();

    if (!tokenEslesir(gelenToken, beklenenToken)) {
      return res.status(401).json({ hata: "Yetkisiz erişim." });
    }

    const tablo = req.query?.tablo;
    const kolonlar = IZINLI_TABLOLAR[tablo];
    if (!kolonlar) {
      return res.status(400).json({ hata: "Geçersiz tablo. İzin verilenler: denemeler, testler, ogrenciler." });
    }

    const sirala = tablo === "ogrenciler" ? "kod.asc" : "id.asc";
    const satirlar = await sb(`${tablo}?select=${kolonlar.join(",")}&order=${sirala}`);

    const baslik = kolonlar.join(",");
    const govde = (satirlar || []).map((satir) =>
      kolonlar.map((k) => csvHucresi(satir[k])).join(",")
    );

    // Excel/SPSS Türkçe karakterleri bozmasın diye UTF-8 BOM (\uFEFF) eklenir
    const csv = "\uFEFF" + [baslik, ...govde].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${tablo}.csv"`);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(csv);
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/admin/export BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
