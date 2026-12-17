// Bu dosya Yapay Zekâ Akademisi'nin level tanımlarını, oyun görev havuzunu,
// oyun dışı eşdeğer ön/son test görev çiftlerini, level atlama ve rozet kurallarını tutar.

// Level atlama kuralı tek bir sabitte tutulur; kolayca değiştirilebilir.
export const SEVIYE_ATLAMA_KURALI = {
  minDeneme: 3,
  minOrtalama: 3.5,
  maxLevel: 5,
};

export const LEVELLER = {
  1: {
    baslik: "Sınıf 1: Temel Promptlar",
    aciklama: "İlk adımda yapay zekâdan ne istediğini açık ve net söylemeyi öğreniyorsun.",
    kriterler: ["hedef"],
    stil: "Give ONE short, simple, encouraging improvement tip in Turkish.",
  },
  2: {
    baslik: "Sınıf 2: Rol ve Bağlam",
    aciklama: "Şimdi hedefe ek olarak yapay zekâya uygun bir rol ve gerekli arka plan bilgisini vermelisin.",
    kriterler: ["hedef", "baglam", "rol"],
    stil: "Give 1 or 2 concrete improvement tips in Turkish.",
  },
  3: {
    baslik: "Sınıf 3: Kısıtlar ve Format",
    aciklama: "Artık tüm 5 kriter devrede! Çıktının biçimini ve sınırlarını da belirle.",
    kriterler: ["hedef", "baglam", "rol", "format", "kisit"],
    stil: "Give 2 specific improvement tips AND provide one short improved example sentence in Turkish.",
  },
  4: {
    baslik: "Sınıf 4: Promptu Geliştir",
    aciklama: "Zayıf bir prompt ve yetersiz bir yapay zekâ yanıtı göreceksin. Eksikleri bul ve promptu baştan yaz!",
    kriterler: ["hedef", "baglam", "rol", "format", "kisit"],
    stil: "Do NOT give the direct solution or rewrite the prompt for the student. Ask 2 guiding questions in Turkish so the student discovers the missing parts.",
  },
  5: {
    baslik: "Sınıf 5: Final Görevi",
    aciklama: "Ustalık sınavı! Gerçekçi okul ve toplum senaryoları için eksiksiz promptlar tasarla.",
    kriterler: ["hedef", "baglam", "rol", "format", "kisit"],
    stil: "Act as a strict evaluator: give a concise analysis of strengths and weaknesses in Turkish without hand-holding.",
  },
};

export const GOREVLER = {
  // Level 1: Temel promptlar (5 görev)
  l1_1: {
    id: "l1_1",
    level: 1,
    baslik: "Fotosentez Anlatımı",
    metin: "Yapay zekâdan fotosentezi 9. sınıf öğrencisine anlatmasını iste.",
  },
  l1_2: {
    id: "l1_2",
    level: 1,
    baslik: "Su Döngüsü",
    metin: "Yapay zekâdan doğadaki su döngüsünün aşamalarını anlaşılır şekilde açıklamasını iste.",
  },
  l1_3: {
    id: "l1_3",
    level: 1,
    baslik: "Verimli Ders Çalışma",
    metin: "Yapay zekâdan sınavlara hazırlanırken odaklanmayı artıran temel çalışma yöntemlerini yazmasını iste.",
  },
  l1_4: {
    id: "l1_4",
    level: 1,
    baslik: "İnternet Güvenliği İpuçları",
    metin: "Yapay zekâdan lise öğrencilerinin güçlü parola oluşturma ve oltalama mesajlarından korunma yollarını anlatmasını iste.",
  },
  l1_5: {
    id: "l1_5",
    level: 1,
    baslik: "Hücre Organelleri Özeti",
    metin: "Yapay zekâdan bitki ve hayvan hücresi arasındaki temel farkları açık ve anlaşılır biçimde özetlemesini iste.",
  },

  // Level 2: Rol ve bağlam (5 görev)
  l2_1: {
    id: "l2_1",
    level: 2,
    baslik: "Osmanlı Kuruluş Quizi",
    metin: "Yapay zekâya uygun bir uzmanlık rolü vererek Osmanlı'nın kuruluş dönemi için 5 soruluk bir çalışma quizi hazırlamasını iste.",
  },
  l2_2: {
    id: "l2_2",
    level: 2,
    baslik: "Newton Yasaları Deneyi",
    metin: "Fizik dersindeki proje ödevin için yapay zekâdan evde kolayca yapılabilecek bir Newton'un hareket yasaları deneyi önermesini iste.",
  },
  l2_3: {
    id: "l2_3",
    level: 2,
    baslik: "Sağlıklı Kahvaltı Planı",
    metin: "Okula gitmeden önce 10 dakikada hazırlanabilecek dengeli kahvaltı seçenekleri için yapay zekâya bir rol ve durum bağlamı vererek öneri iste.",
  },
  l2_4: {
    id: "l2_4",
    level: 2,
    baslik: "Kitap İnceleme Rehberi",
    metin: "Edebiyat ödevin için yapay zekâya bir edebiyat öğretmeni rolü vererek okuduğun bir romanı incelemede kullanacağın soru başlıklarını hazırlat.",
  },
  l2_5: {
    id: "l2_5",
    level: 2,
    baslik: "Algoritma Mantığı",
    metin: "Bilişim dersine yeni başlayan bir öğrenci için yapay zekâya yazılım eğitmeni rolü vererek günlük hayattan bir örnekle algoritma mantığını anlattır.",
  },

  // Level 3: Kısıtlar ve format (5 görev)
  l3_1: {
    id: "l3_1",
    level: 3,
    baslik: "Yapay Zekâ Etiği Münazarası",
    metin: "Okul münazarası için 'Yapay zekâ eğitimde kullanılmalı mı?' konusunda karşıt ve destekleyici görüşleri belirli bir format ve kelime sınırıyla iste.",
  },
  l3_2: {
    id: "l3_2",
    level: 3,
    baslik: "Periyodik Tablo Kartları",
    metin: "Kimya sınavı öncesinde ilk 20 elementi kolayca hatırlamak için yapay zekâdan belirli bir biçimde (ör. tablo/kart) ve kısa kısıtlarla çalışma notu iste.",
  },
  l3_3: {
    id: "l3_3",
    level: 3,
    baslik: "İngilizce Zamanlar Özeti",
    metin: "İngilizce dersinde sık karıştırılan Simple Past ve Present Perfect zamanlarını örnek cümlelerle, istediğin formatta ve seviyene uygun kısıtlarla karşılaştırmasını iste.",
  },
  l3_4: {
    id: "l3_4",
    level: 3,
    baslik: "Matematik Problem Çözümü",
    metin: "9. sınıf denklem kurma problemlerini çözmekte zorlanan bir öğrenci için yapay zekâdan adım adım çözüm şablonunu belirli kelime sınırı ve sade dille iste.",
  },
  l3_5: {
    id: "l3_5",
    level: 3,
    baslik: "Coğrafya İklim Tablosu",
    metin: "Türkiye'deki başlıca iklim tiplerini sıcaklık, yağış ve bitki örtüsü bakımından belirli sütunlara sahip kısa bir tablo halinde özetlemesini iste.",
  },

  // Level 4: Promptu Geliştir (zayıf prompt + zayıf cevap gösterilir, 5 görev)
  l4_1: {
    id: "l4_1",
    level: 4,
    baslik: "İklim Sunumunu Kurtar",
    metin: "Aşağıdaki zayıf prompt yüzünden yapay zekâ çok uzun, teknik ve sunuma uygun olmayan bir yanıt verdi. Eksikleri belirleyip promptu baştan yaz.",
    zayifPrompt: "Küresel ısınma hakkında bilgi ver.",
    zayifCevap: "Küresel ısınma, antropojenik sera gazı emisyonlarının atmosferdeki radyatif zorlamayı artırması sonucu troposferik sıcaklıkların uzun dönemli artışını ifade eden klimatolojik bir olgudur... (800 kelimelik karmaşık akademik metin devam ediyor)",
  },
  l4_2: {
    id: "l4_2",
    level: 4,
    baslik: "Kodlama Açıklamasını Sadeleştir",
    metin: "Bir öğrenci Python döngülerini öğrenmek için aşağıdaki promptu yazdı ama yanıtı hiç anlayamadı. Promptu rol, bağlam, format ve kısıt ekleyerek geliştir.",
    zayifPrompt: "Python döngüleri anlat.",
    zayifCevap: "Python'da iteratif kontrol yapıları iterable nesneler üzerinde __iter__ ve __next__ protokolünü kullanarak çalışır. Bellek verimliliği için generator ifadeleri tercih edilebilir...",
  },
  l4_3: {
    id: "l4_3",
    level: 4,
    baslik: "Okuma Listesini Özelleştir",
    metin: "Okul kulübü için kitap önerisi istendi ama gelen yanıt çok genel ve alakasız oldu. Aşağıdaki promptu tüm kriterleri kapsayacak şekilde yeniden yaz.",
    zayifPrompt: "Bana güzel kitaplar öner.",
    zayifCevap: "İşte popüler kitaplardan bazıları: 1. Savaş ve Barış, 2. Suç ve Ceza, 3. İlahi Komedya, 4. Don Kişot... (yaş grubu, tür, sayfa sınırı ve neden önerildiği yok)",
  },
  l4_4: {
    id: "l4_4",
    level: 4,
    baslik: "Sunum Konuşmasını Toparla",
    metin: "Okul töreninde 2 dakikalık bir konuşma yapılacaktı ama yapay zekâ çok resmi ve 10 dakikalık bir metin üretti. Promptu eksik kriterleri tamamlayarak yeniden yaz.",
    zayifPrompt: "Cumhuriyet hakkında konuşma metni yaz.",
    zayifCevap: "Saygıdeğer hazirun, tarih boyunca milletlerin mukadderatını tayin eden dönüm noktaları... (çok uzun, lise öğrencisi üslubuna uymuyor, süre sınırı yok)",
  },
  l4_5: {
    id: "l4_5",
    level: 4,
    baslik: "Biyoloji Özetini Netleştir",
    metin: "Sınav öncesi hızlı tekrar için istenen not çok dağınık çıktı. Aşağıdaki promptu rol, format ve uzunluk kısıtı ekleyerek baştan yaz.",
    zayifPrompt: "Mitoz bölünme yaz.",
    zayifCevap: "Mitoz hücre döngüsünün M fazında gerçekleşir ve karyokinez ile sitokinez süreçlerini kapsar... (evreler sıralanmamış, tablo veya madde yok)",
  },

  // Level 5: Final görevi (5 görev)
  l5_1: {
    id: "l5_1",
    level: 5,
    baslik: "TÜBİTAK Araştırma Planı",
    metin: "Okulda su tasarrufunu artırmaya yönelik bir TÜBİTAK 2204-A proje fikri için yapay zekâdan yöntem, veri toplama aracı ve zaman çizelgesi taslağı çıkaracak eksiksiz bir prompt yaz.",
  },
  l5_2: {
    id: "l5_2",
    level: 5,
    baslik: "Deprem Bilinci Broşürü",
    metin: "Lise öğrencileri ve veliler için hazırlanacak 1 sayfalık okul deprem bilinci broşürünün içeriğini ürettirecek profesyonel, net ve tüm kriterleri içeren bir prompt tasarla.",
  },
  l5_3: {
    id: "l5_3",
    level: 5,
    baslik: "Sıfır Atık Kampanyası",
    metin: "Okul kantininde plastik kullanımını azaltacak 2 haftalık öğrenci kampanyası için afiş sloganları ve etkinlik planı ürettirecek kapsamlı bir prompt yaz.",
  },
  l5_4: {
    id: "l5_4",
    level: 5,
    baslik: "Akran Zorbalığı Atölyesi",
    metin: "Okul rehberlik servisiyle birlikte 9. sınıflara uygulanacak 40 dakikalık akran zorbalığı farkındalık atölyesi için etkinlik akışı ve tartışma soruları ürettiren eksiksiz bir prompt yaz.",
  },
  l5_5: {
    id: "l5_5",
    level: 5,
    baslik: "Bilim Şenliği Standı",
    metin: "Okul bilim şenliğinde ziyaretçilerin ilgisini çekecek 3 dakikalık etkileşimli bir yapay zekâ standı sunumu ve soru-cevap kartları hazırlatacak kapsamlı bir prompt yaz.",
  },
};

// Ön test ve son test görevleri oyun görevlerinden TAMAMEN ayrıdır ve eşdeğer zorlukta çiftlerden oluşur.
export const TEST_GOREVLERI = {
  on: [
    {
      id: "on_1",
      cift: "A",
      baslik: "Görev 1 (Kavram Anlatımı)",
      metin: "Yapay zekâdan ses dalgalarının ortamlarda nasıl yayıldığını 10. sınıf öğrencisine anlatmasını iste.",
    },
    {
      id: "on_2",
      cift: "B",
      baslik: "Görev 2 (Çalışma Testi)",
      metin: "Yapay zekâdan Cumhuriyet'in ilk yıllarındaki yenilikler hakkında 5 soruluk bir çalışma testi hazırlamasını iste.",
    },
    {
      id: "on_3",
      cift: "C",
      baslik: "Görev 3 (Haftalık Plan)",
      metin: "Yapay zekâdan sınav haftası için 5 günlük dengeli bir ders tekrar programı oluşturmasını iste.",
    },
  ],
  son: [
    {
      id: "son_1",
      cift: "A'",
      baslik: "Görev 1 (Kavram Anlatımı)",
      metin: "Yapay zekâdan ışığın farklı ortamlarda nasıl kırıldığını 10. sınıf öğrencisine anlatmasını iste.",
    },
    {
      id: "son_2",
      cift: "B'",
      baslik: "Görev 2 (Çalışma Testi)",
      metin: "Yapay zekâdan Sanayi Devrimi'nin sonuçları hakkında 5 soruluk bir çalışma testi hazırlamasını iste.",
    },
    {
      id: "son_3",
      cift: "C'",
      baslik: "Görev 3 (Haftalık Plan)",
      metin: "Yapay zekâdan yaz tatili için 5 günlük dengeli bir kitap okuma ve hobi programı oluşturmasını iste.",
    },
  ],
};

export const ROZET_TANIMLARI = {
  ilk_adim: { ad: "İlk Adım", aciklama: "İlk prompt değerlendirmeni tamamladın." },
  rol_ustasi: { ad: "Rol Ustası", aciklama: "Rol kriterinden tam puan (5/5) aldın." },
  kisit_avcisi: { ad: "Kısıt Avcısı", aciklama: "Kısıt kriterinden tam puan (5/5) aldın." },
  level_atlayici: { ad: "Level Atlayıcı", aciklama: "Bir üst sınıfa yükselmeyi başardın." },
  mukemmeliyetci: { ad: "Mükemmeliyetçi", aciklama: "Bir denemede aktif tüm kriterlerden en az 4 puan aldın." },
};

/**
 * Aktif kriterlerin ortalamasını (0-5) ve deneme puanını (ortalama * 20) hesaplar.
 */
export function denemePuaniHesapla(puanlar, aktifKriterler) {
  const degerler = aktifKriterler.map((k) => puanlar[k]).filter((v) => typeof v === "number");
  if (degerler.length === 0) return { ortalama: 0, denemePuani: 0 };
  const toplam = degerler.reduce((acc, v) => acc + v, 0);
  const ortalama = toplam / degerler.length;
  return {
    ortalama: Math.round(ortalama * 100) / 100,
    denemePuani: Math.round(ortalama * 20),
  };
}

/**
 * Bir deneme kaydından aktif kriter ortalamasını hesaplar.
 */
export function kayitOrtalamasi(denemeRow) {
  const ayar = LEVELLER[denemeRow.level] || LEVELLER[1];
  const degerler = ayar.kriterler
    .map((k) => denemeRow[`puan_${k}`])
    .filter((v) => typeof v === "number");
  if (degerler.length === 0) return 0;
  return degerler.reduce((a, b) => a + b, 0) / degerler.length;
}

/**
 * Öğrencinin kazandığı yeni rozetleri belirler.
 */
export function yeniRozetleriBul({ mevcutRozetler, puanlar, aktifKriterler, levelAtladi }) {
  const sahip = new Set(mevcutRozetler || []);
  const yeniler = [];

  const ekle = (id) => {
    if (!sahip.has(id)) {
      sahip.add(id);
      yeniler.push(id);
    }
  };

  ekle("ilk_adim");
  if (puanlar.rol === 5) ekle("rol_ustasi");
  if (puanlar.kisit === 5) ekle("kisit_avcisi");
  if (levelAtladi) ekle("level_atlayici");

  const tumuIyi =
    aktifKriterler.length > 0 &&
    aktifKriterler.every((k) => typeof puanlar[k] === "number" && puanlar[k] >= 4);
  if (tumuIyi) ekle("mukemmeliyetci");

  return {
    tumRozetler: Array.from(sahip),
    yeniRozetler: yeniler,
  };
}
