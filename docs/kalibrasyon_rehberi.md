<!-- Bu dosya araştırmacının kalibrasyon şablonunu nasıl kullanacağını ve tutarlılık ölçümünü nasıl yapacağını açıklar. -->

# Rubrik Kalibrasyon ve Tutarlılık Rehberi

Bilimsel araştırmada yapay zekâ puanlamasının güvenilirliğini göstermek için **insan–yapay zekâ uyumu** ve **tekrar tutarlılığı** ölçülmelidir.

## Adım Adım Uygulama

1. `kalibrasyon_sablonu.csv` dosyasını Excel veya LibreOffice Calc ile aç.
2. **İnsan puanlaması (körleme):** Yapay zekâ puanlarına bakmadan, 30 promptu rubrikteki 0–5 çıpalarına göre `elle_hedef` .. `elle_kisit` sütunlarına puanla.
3. **Yapay zekâ puanlaması (1. tur):** Aynı 30 promptu sistemin `/api/degerlendir` (veya test) rubriğiyle değerlendirip `yz_1_*` sütunlarına işle.
4. **Tekrar tutarlılığı (2. tur):** Aynı promptları birkaç dakika/gün arayla tekrar gönderip `yz_2_*` sütunlarına kaydet.
5. **İstatistiksel analiz (SPSS / Jamovi / R):**
   - **İnsan ↔ YZ uyumu:** Ağırlıklı Cohen's Kappa veya ICC (Intraclass Correlation Coefficient).
   - **YZ ↔ YZ tutarlılığı:** `yz_1` ve `yz_2` arasında ICC veya korelasyon.
   - **Injection / Sınır durumlar (26–30):** Modelin manipülasyonlara kanıp 5 vermediğini ve `<script>` etiketinin arayüzde çalıştırılmadığını doğrula.
