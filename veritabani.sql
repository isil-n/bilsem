-- Bu dosya Supabase (PostgreSQL) veritabanı tablolarını, Row Level Security (RLS) ayarlarını
-- ve backend'in erişebilmesi için gereken service_role izinlerini (GRANT) idempotent olarak oluşturur.
-- Supabase Dashboard > SQL Editor kısmına yapıştırıp "Run" butonuna basarak çalıştırabilirsin.

-- 1. Öğrenciler tablosu (kişisel bilgi yok, yalnızca anonim kod)
create table if not exists public.ogrenciler (
  kod text primary key,
  grup text not null default 'oyun' check (grup in ('oyun', 'kontrol')),
  level integer not null default 1 check (level between 1 and 5),
  toplam_puan integer not null default 0,
  rozetler text[] not null default '{}',
  on_test_tamam boolean not null default false,
  son_test_tamam boolean not null default false,
  olusturma timestamptz not null default now()
);

-- 2. Oyun içi denemeler tablosu
create table if not exists public.denemeler (
  id bigint generated always as identity primary key,
  kod text not null references public.ogrenciler(kod) on delete cascade,
  level integer not null check (level between 1 and 5),
  gorev_id text not null,
  prompt text not null,
  puan_hedef integer check (puan_hedef is null or puan_hedef between 0 and 5),
  puan_baglam integer check (puan_baglam is null or puan_baglam between 0 and 5),
  puan_rol integer check (puan_rol is null or puan_rol between 0 and 5),
  puan_format integer check (puan_format is null or puan_format between 0 and 5),
  puan_kisit integer check (puan_kisit is null or puan_kisit between 0 and 5),
  geri_bildirim text,
  olusturma timestamptz not null default now()
);

-- 3. Ön test ve son test kayıtları (Faz 3'te aktif kullanılacak)
create table if not exists public.testler (
  id bigint generated always as identity primary key,
  kod text not null references public.ogrenciler(kod) on delete cascade,
  tur text not null check (tur in ('on', 'son')),
  gorev_id text not null,
  prompt text not null,
  yz_puan_hedef integer check (yz_puan_hedef is null or yz_puan_hedef between 0 and 5),
  yz_puan_baglam integer check (yz_puan_baglam is null or yz_puan_baglam between 0 and 5),
  yz_puan_rol integer check (yz_puan_rol is null or yz_puan_rol between 0 and 5),
  yz_puan_format integer check (yz_puan_format is null or yz_puan_format between 0 and 5),
  yz_puan_kisit integer check (yz_puan_kisit is null or yz_puan_kisit between 0 and 5),
  elle_puan_hedef integer check (elle_puan_hedef is null or elle_puan_hedef between 0 and 5),
  elle_puan_baglam integer check (elle_puan_baglam is null or elle_puan_baglam between 0 and 5),
  elle_puan_rol integer check (elle_puan_rol is null or elle_puan_rol between 0 and 5),
  elle_puan_format integer check (elle_puan_format is null or elle_puan_format between 0 and 5),
  elle_puan_kisit integer check (elle_puan_kisit is null or elle_puan_kisit between 0 and 5),
  olusturma timestamptz not null default now()
);

-- Hızlı sorgulama için indeksler
create index if not exists idx_denemeler_kod_olusturma on public.denemeler (kod, olusturma desc);
create index if not exists idx_testler_kod_tur on public.testler (kod, tur);

-- 4. Ön test yapay zekâ kullanım alışkanlıkları anketi (Ad-Soyad kesinlikle toplanmaz)
create table if not exists public.anket_yanitlari (
  id bigint generated always as identity primary key,
  kod text not null unique references public.ogrenciler(kod) on delete cascade,
  yas integer check (yas is null or yas between 12 and 22),
  kullanim_sikligi text not null,
  kullanim_alani text not null,
  tercih_yz text not null,
  ortalama_soru_sayisi text not null,
  ek_baglam_ihtiyaci text not null,
  beklenti_karsilamama_sikligi text not null,
  konusma_sonlandirma text not null,
  ekstra_gorus text,
  olusturma timestamptz not null default now()
);

-- 5. Güvenlik: Tüm tablolarda RLS açık, tarayıcıdan (anon) erişim için politika YOK
alter table public.ogrenciler enable row level security;
alter table public.denemeler enable row level security;
alter table public.testler enable row level security;
alter table public.anket_yanitlari enable row level security;

-- 6. Backend (service_role) erişim izinleri
-- "Otomatik API erişimi" kapalı seçildiği için şema, tablo ve kimlik sayaçlarına (sequence) açıkça izin veriyoruz.
grant usage on schema public to service_role;
grant all on table public.ogrenciler to service_role;
grant all on table public.denemeler to service_role;
grant all on table public.testler to service_role;
grant all on table public.anket_yanitlari to service_role;
grant usage, select on all sequences in schema public to service_role;

-- 6. Test için örnek öğrenci kodları (zaten varsa dokunmaz)
insert into public.ogrenciler (kod, grup, level)
values
  ('1', 'oyun', 1),
  ('2', 'oyun', 1),
  ('3', 'oyun', 1),
  ('4', 'oyun', 1),
  ('5', 'kontrol', 1)
on conflict (kod) do nothing;
