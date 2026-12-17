<!-- Bu dosya projenin tam kurulum, kullanım, test ve bilimsel araştırma öncesi etik/izin kontrol listesini içerir. -->

# Yapay Zekâ Akademisi — Prompt Yazma E-Öğrenme Platformu

Lise öğrencilerine yapay zekâya etkili, açık ve amaca uygun komut (**prompt**) yazma becerisi kazandıran, oyunlaştırılmış e-öğrenme ve **TÜBİTAK 2204-A** araştırma platformu.

> **Araştırma Sorusu:** Dijital oyunlaştırma temelli bir e-öğrenme sisteminin lise öğrencilerinin prompt yazma becerilerinin gelişimine etkisi nedir?

Sistem, araştırma sonucunu önceden varsaymaz; hem ön test hem son test hem de oyun içi denemeleri aynı sabit 5 kriterli rubrikle (0–5) tarafsız biçimde ölçer.

---

## Dosya Yapısı

- `index.html` — Tek sayfa öğrenci arayüzü (giriş, ana ekran, görev/sonuç, `?mod=on` ve `?mod=son` test modu)
- `api/_yardimci.js` — Supabase REST, Gemini API ve girdi doğrulama yardımcıları
- `api/_talimat.js` — Sabit ana talimat, few-shot rubrik örnekleri, prompt injection koruması ve level ekleri
- `api/_gorevler.js` — 5 sınıf × 3 görevlik oyun havuzu, ayrı ön/son test çiftleri, rozet ve level atlama kuralları
- `api/degerlendir.js` — Oyun içi prompt değerlendirme ve ilerleme güncelleme (`POST`)
- `api/ilerleme.js` — Öğrenci ilerleme özeti (`GET`)
- `api/gorevler.js` — Öğrencinin sınıfına veya test moduna göre görev listesi (`GET`)
- `api/test.js` — Ön/son test kayıt ve arka plan yapay zekâ puanlaması (`POST`)
- `api/admin/export.js` — Araştırmacı için UTF-8 BOM'lu CSV dışa aktarım (`GET`)
- `veritabani.sql` — Supabase PostgreSQL tabloları, RLS ve `service_role` izinleri
- `docs/kalibrasyon_sablonu.csv` & `docs/kalibrasyon_rehberi.md` — 30 promptluk puanlama tutarlılığı şablonu

---

## Başlangıç Seviyesi İçin Kurulum Adımları

### 1. Supabase Veritabanını Kur
1. **supabase.com**'da projeni aç > sol menüden **SQL Editor** > **New query**.
2. `veritabani.sql` dosyasının içeriğini yapıştırıp **Run** butonuna bas.
3. **Table Editor** > `ogrenciler` tablosunda `1`..`5` kayıtlarının oluştuğunu gör.

### 2. Vercel Ortam Değişkenlerini Ayarla
Vercel projenin **Settings > Environment Variables** bölümüne şu değişkenleri ekle (asla GitHub'a yükleme):
- `SUPABASE_URL`: `https://proje-kimligin.supabase.co` *(sonunda `/` olmamalı)*
- `SUPABASE_SERVICE_KEY`: Supabase **Secret** anahtarı (`sb_secret_...`) veya **service_role** anahtarı (`eyJ...`). *(`anon`/`publishable` anahtarı kullanma.)*
- `GEMINI_API_KEY`: Google AI Studio API anahtarı.
- `GEMINI_MODEL` *(isteğe bağlı)*: Varsayılan `gemini-2.5-flash`.
- `ADMIN_TOKEN`: Veri dışa aktarımı için uzun, rastgele bir parola.

### 3. GitHub ve Vercel Yayını
1. Tüm proje dosyalarını GitHub depona yükle.
2. Vercel'de **Deployments > ... > Redeploy** yap (ortam değişkenlerinin aktif olması için şarttır).

---

## Kısa Kullanım Kılavuzu

- **Oyun Modu (Eğitim Grubu):** Öğrenciler ana sayfadan (`https://siten.vercel.app`) kendilerine verilen kodla (`1`, `2`, `3`, `4` gibi) giriş yapar.
- **Ön Test / Son Test Modu:** Öğretmen öğrencilere `https://siten.vercel.app/?mod=on` (ön test) veya `https://siten.vercel.app/?mod=son` (son test) bağlantısını verir. Bu modda geri bildirim gösterilmez.
- **Veri İndirme (Araştırmacı):** Tarayıcıdan şu adresi açarak Excel/SPSS uyumlu CSV indirebilirsin:
  - `https://siten.vercel.app/api/admin/export?token=ADMIN_TOKENIN&tablo=denemeler`
  - `tablo` yerine `testler` veya `ogrenciler` yazılabilir.

---

## Gerçek Öğrencilerle Deneyden Önce Yapılacaklar

1. **MEB Araştırma İzni:** Uygulama yapılmadan önce İl/İlçe Millî Eğitim Müdürlüğü'nden resmi araştırma izni alınmalıdır.
2. **Veli Onam Formu:** Öğrencilerin anonim kodlarla sisteme gireceği ve yazdıkları komutların değerlendirme amacıyla Google Gemini API'ye gönderileceği veli onam formunda açıkça belirtilmelidir.
3. **Veri Kullanım Şartları Kontrolü:** Google Gemini API ücretsiz katmanında gönderilen verilerin Google tarafından nasıl işlendiği/saklandığı deney öncesinde Google'ın güncel kullanım şartlarından kontrol edilmelidir.
4. **Yaş Şartı ve API Hesabı:** Google AI Studio / Gemini API hesabı yaş sınırı nedeniyle bir **yetişkin (danışman öğretmen veya veli)** adına açılmalıdır.
5. **Kimlik Gizliliği:** Öğrenci kodu ↔ gerçek isim eşleştirme listesi yalnızca öğretmende kâğıt üzerinde tutulmalı, sisteme asla girilmemelidir.
6. **Kalibrasyon:** Deney öncesi `docs/kalibrasyon_sablonu.csv` ile insan–yapay zekâ puanlama tutarlılığı test edilmelidir.
