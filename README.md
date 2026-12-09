# Dispatch · sunucu tarafı

Bu repo Dispatch haber uygulamasının Supabase tarafını tutar. `main` dalına gelen her değişiklik
testlerden geçerse GitHub Actions tarafından otomatik olarak Supabase'e yüklenir.

| Klasör | Ne işe yarar |
| --- | --- |
| `supabase/functions/haber-hatti` | RSS → gruplama → AI ile haber yazımı → görsel (önce gerçek fotoğraf, yoksa AI) → veritabanı |
| `supabase/functions/piyasa` | Döviz, altın, BIST 100 ve Bitcoin'i 30 saniyede bir `piyasa` tablosuna yazar |
| `supabase/sql/kurulum.sql` | Bir kez çalıştırılır: `piyasa` tablosu ve zamanlayıcılar |
| `test/` | İnternetsiz uçtan uca testler: `deno test -A --no-check test/` |

Gizli değerler Supabase'de durur (repoda şifre yoktur): `OPENAI_API_KEY`, `HATTI_ANAHTARI`, `PIXABAY_API_KEY`.
GitHub'da sadece `SUPABASE_ACCESS_TOKEN` (fonksiyon yükleme izni) vardır.

## Uygulama (Expo Snack)

`uygulama/App.js` uygulamanın kodudur. Snack bu dosyayı doğrudan GitHub'dan okur; dosya güncellenince
aynı Snack bağlantısı yeni sürümü açar (GitHub önbelleği yüzünden birkaç dakika sürebilir).
