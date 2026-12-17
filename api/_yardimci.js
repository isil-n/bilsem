// Bu dosya tüm API uç noktalarının ortak kullandığı ortam değişkeni kontrolü,
// Supabase REST erişimi, Gemini API çağrısı ve girdi doğrulama yardımcılarını içerir.

export const TUM_KRITERLER = ["hedef", "baglam", "rol", "format", "kisit"];

export class ServisHatasi extends Error {
  constructor(mesaj, status = 500) {
    super(mesaj);
    this.name = "ServisHatasi";
    this.status = status;
  }
}

/**
 * Ortam değişkenini okur; eksikse sunucu loguna adını yazar (değerini ASLA yazmaz)
 * ve öğrenciye genel bir mesaj döndürülmesi için ServisHatasi fırlatır.
 */
export function ortamDegiskeniAl(ad) {
  const deger = (process.env[ad] || "").trim();
  if (!deger) {
    console.error(`[YAPILANDIRMA_HATASI] Eksik ortam değişkeni: ${ad}`);
    throw new ServisHatasi("Sunucu yapılandırması eksik. Lütfen öğretmenine bildir.", 500);
  }
  return deger;
}

/**
 * Supabase REST API'ye (PostgREST) güvenli backend isteği atar.
 * Hem yeni secret anahtarı (sb_secret_...) hem eski service_role anahtarını (eyJ...) destekler.
 */
export async function sb(yol, secenekler = {}) {
  const rawUrl = ortamDegiskeniAl("SUPABASE_URL");
  const baseUrl = rawUrl.replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(baseUrl)) {
    console.error("[YAPILANDIRMA_HATASI] SUPABASE_URL geçerli bir http/https adresi değil.");
    throw new ServisHatasi("Sunucu yapılandırması hatalı. Lütfen öğretmenine bildir.", 500);
  }

  const key = ortamDegiskeniAl("SUPABASE_SERVICE_KEY");
  if (key.startsWith("sb_publishable_")) {
    console.error("[YAPILANDIRMA_HATASI] SUPABASE_SERVICE_KEY olarak publishable/anon anahtar girilmiş; secret anahtar gerekli.");
    throw new ServisHatasi("Sunucu yapılandırması hatalı. Lütfen öğretmenine bildir.", 500);
  }

  const headers = {
    apikey: key,
    ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
    "Content-Type": "application/json",
    ...(secenekler.headers || {}),
  };

  let r;
  try {
    r = await fetch(`${baseUrl}/rest/v1/${yol}`, {
      ...secenekler,
      headers,
    });
  } catch (err) {
    console.error("[SUPABASE_AG_HATASI]", yol.split("?")[0], err.message);
    throw new ServisHatasi("Veritabanı bağlantısı kurulamadı. Biraz sonra tekrar dene.", 503);
  }

  const metin = await r.text();
  if (!r.ok) {
    // Not: Sunucu loguna yalnızca tablo/yol ve Supabase durum detayı yazılır; anahtar veya prompt yazılmaz.
    console.error(`[SUPABASE_HATASI] status=${r.status} yol=${yol.split("?")[0]} detay=${metin.slice(0, 300)}`);
    throw new ServisHatasi("Veritabanı işlemi sırasında hata oluştu. Biraz sonra tekrar dene.", 500);
  }

  return metin ? JSON.parse(metin) : null;
}

/**
 * Öğrenci kodunu temizler ve yalnızca rakamlardan (1, 2, 3, 4...) oluşup oluşmadığını kontrol eder.
 */
export function kodDogrula(hamKod) {
  if (typeof hamKod !== "string" && typeof hamKod !== "number") return null;
  const temiz = String(hamKod).trim();
  return /^\d{1,6}$/.test(temiz) ? temiz : null;
}

/**
 * Prompt metninin uzunluk (3-1000 karakter) ve tip kontrolünü yapar.
 */
export function promptDogrula(hamPrompt) {
  if (typeof hamPrompt !== "string") return null;
  const kirpilmis = hamPrompt.trim();
  if (kirpilmis.length < 3 || hamPrompt.length > 1000) return null;
  return kirpilmis;
}

/**
 * Gemini'den dönen puan nesnesini doğrular:
 * Aktif kriterler 0-5 arası tamsayı olmalı, aktif olmayan kriterler null yapılır.
 */
export function puanlariDogrula(hamPuanlar, aktifKriterler) {
  if (!hamPuanlar || typeof hamPuanlar !== "object") return null;
  const temizPuanlar = {};

  for (const kriter of TUM_KRITERLER) {
    if (!aktifKriterler.includes(kriter)) {
      temizPuanlar[kriter] = null;
      continue;
    }
    const deger = hamPuanlar[kriter];
    if (typeof deger !== "number" || !Number.isInteger(deger) || deger < 0 || deger > 5) {
      return null;
    }
    temizPuanlar[kriter] = deger;
  }

  return temizPuanlar;
}

/**
 * Gemini API'yi çağırır, JSON yanıtı ayrıştırır.
 * JSON parse veya şema doğrulaması başarısız olursa bir kez otomatik yeniden dener.
 */
export async function geminiDegerlendir({ systemInstruction, userText, aktifKriterler }) {
  const apiKey = ortamDegiskeniAl("GEMINI_API_KEY");
  const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const govde = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: userText }] }],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 2000,
      responseMimeType: "application/json",
    },
  });

  for (let deneme = 1; deneme <= 2; deneme++) {
    let apiCevap;
    try {
      apiCevap = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: govde,
      });
    } catch (err) {
      console.error(`[GEMINI_AG_HATASI] deneme=${deneme} model=${model}`, err.message);
      throw new ServisHatasi("Yapay zekâ servisine ulaşılamadı. Biraz sonra tekrar dene.", 503);
    }

    if (!apiCevap.ok) {
      const hataMetni = await apiCevap.text();
      console.error(`[GEMINI_HATASI] status=${apiCevap.status} model=${model} detay=${hataMetni.slice(0, 300)}`);
      if (apiCevap.status === 429) {
        throw new ServisHatasi("Yapay zekâ servisi şu an çok yoğun (kota sınırı). Biraz sonra tekrar dene.", 429);
      }
      if (apiCevap.status >= 500) {
        throw new ServisHatasi("Yapay zekâ servisinde geçici bir sorun var. Biraz sonra tekrar dene.", 503);
      }
      throw new ServisHatasi("Yapay zekâ değerlendirmesi şu an yapılamadı. Lütfen öğretmenine bildir.", 502);
    }

    const veri = await apiCevap.json();
    const hamMetin = (veri.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "")
      .join("");
    const temizMetin = hamMetin.replace(/```json|```/gi, "").trim();

    try {
      const sonuc = JSON.parse(temizMetin);
      const puanlar = puanlariDogrula(sonuc?.puanlar, aktifKriterler);
      const geriBildirim = typeof sonuc?.geri_bildirim === "string" ? sonuc.geri_bildirim.trim() : "";

      if (puanlar && geriBildirim) {
        return { puanlar, geri_bildirim: geriBildirim };
      }
      console.warn(`[GEMINI_SEMA_HATASI] deneme=${deneme} model=${model}`);
    } catch {
      console.warn(`[GEMINI_JSON_HATASI] deneme=${deneme} model=${model}`);
    }
  }

  throw new ServisHatasi("Değerlendirme yanıtı okunamadı. Lütfen biraz sonra tekrar dene.", 502);
}

/**
 * İstek gövdesini güvenli şekilde nesne olarak okur.
 */
export function govdeOku(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}
