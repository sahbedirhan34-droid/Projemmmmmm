-- Dispatch · Kurulum (bir kez çalıştır): piyasa tablosu + zamanlayıcılar
-- Supabase > SQL Editor > yeni sorgu (+) > bu metnin tamamını yapıştır > Run
-- Tekrar çalıştırmak zararsızdır.

-- 0) Eklentiler (zaten varsa bir şey yapmaz)
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 1) Piyasa tablosu: uygulama döviz, altın, borsa ve bitcoin değerlerini buradan okur
create table if not exists public.piyasa (
  kod           text primary key,               -- USD, EUR, GBP, GRAM, CEYREK, BIST100, BTC
  ad            text not null,                  -- Dolar, Euro, ...
  deger         numeric not null,
  degisim       numeric,                        -- günlük % değişim
  birim         text not null default '₺',
  sira          smallint not null default 0,
  kaynak        text,
  kaynak_zamani timestamptz,
  guncellendi   timestamptz not null default now()
);
alter table public.piyasa enable row level security;
drop policy if exists "piyasa herkese acik" on public.piyasa;
create policy "piyasa herkese acik" on public.piyasa for select to anon, authenticated using (true);
grant select on public.piyasa to anon, authenticated;

-- 2) Zamanlayıcının şifresi: veritabanında rastgele üretilir, uygulamaya ve kimseye gösterilmez
create table if not exists public.dispatch_ayar (ad text primary key, deger text not null);
alter table public.dispatch_ayar enable row level security;
revoke all on public.dispatch_ayar from anon, authenticated;
insert into public.dispatch_ayar (ad, deger)
values ('cron_anahtari', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict (ad) do nothing;

-- 3) Zamanlayıcılar: eskiler varsa kaldırılır, yenileri kurulur
select cron.unschedule(jobid) from cron.job where jobname in ('dispatch-haber-hatti', 'dispatch-piyasa');

-- Haber hattı: her saat başı 5. dakikada
select cron.schedule('dispatch-haber-hatti', '5 * * * *', $$
  select net.http_post(
    url := 'https://iieombudzolvcqdwevur.supabase.co/functions/v1/haber-hatti',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-hatti-anahtari', (select deger from public.dispatch_ayar where ad = 'cron_anahtari')),
    body := '{}'::jsonb,
    timeout_milliseconds := 150000
  );
$$);

-- Piyasa: 30 saniyede bir
select cron.schedule('dispatch-piyasa', '30 seconds', $$
  select net.http_post(
    url := 'https://iieombudzolvcqdwevur.supabase.co/functions/v1/piyasa',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-hatti-anahtari', (select deger from public.dispatch_ayar where ad = 'cron_anahtari')),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
$$);

-- 4) Spor kapsam dışı: TRT Spor akışını kapat (boşuna okunmasın)
update public.kaynaklar set aktif = false where rss like '%trthaber.com/spor_articles%';

-- Bitti. Kontrol için:  select jobname, schedule, active from cron.job;
-- Durdurmak için:       select cron.unschedule('dispatch-piyasa');
