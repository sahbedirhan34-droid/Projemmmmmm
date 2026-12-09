// deno-lint-ignore-file no-explicit-any
// Dispatch · Piyasa verileri (Supabase Edge Function: "piyasa")
//
// Dolar, Euro, Sterlin, gram altın, çeyrek altın, BIST 100 ve Bitcoin'i çekip public.piyasa tablosuna yazar.
// Zamanlayıcı (pg_cron) bunu 30 saniyede bir çalıştırır; uygulama tabloyu okur. Yapay zekâ kullanmaz, ücretsizdir.
//
// Kaynaklar:
//   finans.truncgil.com  → döviz, altın, BIST 100 (Türkiye piyasa fiyatları, satış)
//   Binance (açık veri)  → Bitcoin; Truncgil çalışmazsa dolar, euro ve gram altın için yaklaşık yedek
// Bir kaynak çalışmazsa o değerler ellenmez, son bilinen değer ve zamanı tabloda kalır.
//
// Çalıştırma: .../functions/v1/piyasa?anahtar=ŞİFRE   (zamanlayıcı veritabanındaki cron_anahtari ile çağırır)

const SURUM = "2026-12-09.1";
const ONS_GRAM = 31.1034768;

function ortam(ad: string, yedek = ""): string {
  const v = (Deno.env.get(ad) ?? "").trim();
  return v || yedek;
}
const SB_URL = ortam("SUPABASE_URL").replace(/\/+$/, "");
const SB_KEY = ortam("SUPABASE_SERVICE_ROLE_KEY");
const sbBaslik = (ek: Record<string, string> = {}) => ({ apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", ...ek });

export type Satir = {
  kod: string; ad: string; deger: number; degisim: number | null; birim: string; sira: number;
  kaynak: string; kaynak_zamani: string | null; guncellendi: string;
};
// Uygulamadaki sıra ve adlar
export const TANIM: Record<string, { ad: string; birim: string; sira: number; min: number; max: number }> = {
  USD: { ad: "Dolar", birim: "₺", sira: 1, min: 1, max: 10_000 },
  EUR: { ad: "Euro", birim: "₺", sira: 2, min: 1, max: 10_000 },
  GBP: { ad: "Sterlin", birim: "₺", sira: 3, min: 1, max: 10_000 },
  GRAM: { ad: "Gram altın", birim: "₺", sira: 4, min: 100, max: 1_000_000 },
  CEYREK: { ad: "Çeyrek altın", birim: "₺", sira: 5, min: 100, max: 5_000_000 },
  BIST100: { ad: "BIST 100", birim: "puan", sira: 6, min: 100, max: 10_000_000 },
  BTC: { ad: "Bitcoin", birim: "$", sira: 7, min: 100, max: 100_000_000 },
};

// "6.173,18" / "6173.18" / 6173.18 → 6173.18
export function sayi(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  let s = v.replace(/[^\d.,-]/g, "");
  if (s.includes(",") && s.includes(".")) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (s.includes(",")) s = s.replace(",", ".");
  const n = Number(s);
  return s !== "" && Number.isFinite(n) ? n : null;
}
const yuvarla = (n: number, b: number) => Math.round(n * 10 ** b) / 10 ** b;
function esit(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let f = 0;
  for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return f === 0;
}
// "2026-12-09 01:37:02" (İstanbul saati) → ISO
export function istanbulZamani(s: unknown): string | null {
  const m = String(s ?? "").match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? "00"}+03:00`);
  return isNaN(+d) ? null : d.toISOString();
}
function satir(kod: string, deger: number | null, degisim: number | null, kaynak: string, zaman: string | null): Satir | null {
  const t = TANIM[kod];
  if (!t || deger === null || !(deger >= t.min && deger <= t.max)) return null;
  const d = degisim !== null && Number.isFinite(degisim) && Math.abs(degisim) < 50 ? yuvarla(degisim, 2) : null;
  return { kod, ad: t.ad, deger: yuvarla(deger, kod === "BTC" || kod === "BIST100" ? 2 : 4), degisim: d, birim: t.birim, sira: t.sira, kaynak, kaynak_zamani: zaman, guncellendi: new Date().toISOString() };
}

async function jsonGetir(url: string, ms = 8_000): Promise<any> {
  const r = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 (compatible; DispatchBot/1.0)" }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) { await r.body?.cancel(); throw new Error(`${new URL(url).host} ${r.status}`); }
  return await r.json();
}

// Truncgil: { Update_Date, USD:{Selling,Buying,Change}, GRA:{...}, CEYREKALTIN:{...}, XU100:{...} }
export function truncgilCoz(j: any): Satir[] {
  const zaman = istanbulZamani(j?.Update_Date);
  const al = (anahtar: string) => {
    const o = j?.[anahtar];
    return { deger: sayi(o?.Selling ?? o?.selling ?? o?.["Satış"] ?? o?.satis), degisim: sayi(o?.Change ?? o?.change ?? o?.["Değişim"] ?? o?.degisim) };
  };
  const eslesme: [string, string][] = [["USD", "USD"], ["EUR", "EUR"], ["GBP", "GBP"], ["GRAM", "GRA"], ["CEYREK", "CEYREKALTIN"], ["BIST100", "XU100"]];
  return eslesme.map(([kod, anahtar]) => { const v = al(anahtar); return satir(kod, v.deger, v.degisim, "truncgil", zaman); })
    .filter((x): x is Satir => !!x);
}

// Binance 24 saatlik özet: [{symbol, lastPrice, priceChangePercent, closeTime}]
export function binanceCoz(liste: any[], truncgilVar: Set<string>): Satir[] {
  const s: Record<string, { fiyat: number; yuzde: number | null; zaman: string | null }> = {};
  for (const t of Array.isArray(liste) ? liste : []) {
    const fiyat = sayi(t?.lastPrice);
    if (fiyat === null) continue;
    s[String(t.symbol)] = { fiyat, yuzde: sayi(t?.priceChangePercent), zaman: Number(t?.closeTime) ? new Date(Number(t.closeTime)).toISOString() : null };
  }
  const out: (Satir | null)[] = [];
  const btc = s.BTCUSDT;
  if (btc) out.push(satir("BTC", btc.fiyat, btc.yuzde, "binance", btc.zaman));
  // Truncgil gelmediyse yaklaşık değerler (USDT ≈ USD)
  const usd = s.USDTTRY;
  const carp = (a: number | null, b: number | null) => (a === null || b === null) ? null : ((1 + a / 100) * (1 + b / 100) - 1) * 100;
  if (usd && !truncgilVar.has("USD")) out.push(satir("USD", usd.fiyat, usd.yuzde, "binance (yaklaşık)", usd.zaman));
  if (usd && s.EURUSDT && !truncgilVar.has("EUR")) out.push(satir("EUR", s.EURUSDT.fiyat * usd.fiyat, carp(s.EURUSDT.yuzde, usd.yuzde), "binance (yaklaşık)", usd.zaman));
  if (usd && s.PAXGUSDT && !truncgilVar.has("GRAM")) out.push(satir("GRAM", s.PAXGUSDT.fiyat * usd.fiyat / ONS_GRAM, carp(s.PAXGUSDT.yuzde, usd.yuzde), "binance (yaklaşık)", usd.zaman));
  return out.filter((x): x is Satir => !!x);
}

async function binanceGetir(semboller: string[], hatalar: string[]): Promise<any> {
  const q = encodeURIComponent(JSON.stringify(semboller));
  for (const kok of ["https://data-api.binance.vision", "https://api.binance.com"]) {
    try { return await jsonGetir(`${kok}/api/v3/ticker/24hr?symbols=${q}`); } catch (e) { hatalar.push(`Binance: ${(e as Error).message}`); }
  }
  throw new Error("Binance'e ulaşılamadı");
}

let cronBellek: { deger: string; zaman: number } | null = null;
async function cronAnahtari(): Promise<string> {
  if (cronBellek && Date.now() - cronBellek.zaman < 600_000) return cronBellek.deger;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/dispatch_ayar?select=deger&ad=eq.cron_anahtari`, { headers: sbBaslik(), signal: AbortSignal.timeout(8_000) });
    const deger = r.ok ? String((await r.json())?.[0]?.deger ?? "").trim() : "";
    cronBellek = { deger, zaman: Date.now() };
    return deger;
  } catch { return ""; }
}

function yanit(veri: unknown, durum = 200) {
  return new Response(JSON.stringify(veri, null, 2), { status: durum, headers: { "Content-Type": "application/json; charset=utf-8" } });
}

export async function isle(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const beklenen = ortam("HATTI_ANAHTARI");
  const gelen = (req.headers.get("x-hatti-anahtari") || url.searchParams.get("anahtar") || "").trim();
  let yetkili = !!gelen && !!beklenen && esit(gelen, beklenen);
  if (!yetkili && gelen.length >= 16) { const c = await cronAnahtari(); yetkili = c.length >= 16 && esit(gelen, c); }
  if (!yetkili) return yanit({ hata: "yetkisiz" }, 401);
  if (!SB_URL || !SB_KEY) return yanit({ hata: "eksik ayar" }, 500);

  const hatalar: string[] = [];
  const satirlar: Satir[] = [];
  const [truncgil, binance] = await Promise.allSettled([
    jsonGetir("https://finans.truncgil.com/v4/today.json"),
    (async () => {
      // Bir sembol kaldırılırsa tüm istek hata verir; o zaman sadece Bitcoin istenir
      try { return await binanceGetir(["BTCUSDT", "USDTTRY", "EURUSDT", "PAXGUSDT"], hatalar); } catch { return await binanceGetir(["BTCUSDT"], hatalar); }
    })(),
  ]);
  if (truncgil.status === "fulfilled") {
    const t = truncgilCoz(truncgil.value);
    if (!t.length) hatalar.push("Truncgil: veri biçimi tanınmadı");
    satirlar.push(...t);
  } else hatalar.push(`Truncgil: ${truncgil.reason?.message ?? truncgil.reason}`);
  const var_ = new Set(satirlar.map((s) => s.kod));
  if (binance.status === "fulfilled") satirlar.push(...binanceCoz(binance.value, var_));
  if (!satirlar.some((s) => s.kod === "BTC")) {
    try {
      const j = await jsonGetir("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true");
      const b = satir("BTC", sayi(j?.bitcoin?.usd), sayi(j?.bitcoin?.usd_24h_change), "coingecko", null);
      if (b) satirlar.push(b);
    } catch (e) { hatalar.push(`CoinGecko: ${(e as Error).message}`); }
  }

  if (satirlar.length) {
    const r = await fetch(`${SB_URL}/rest/v1/piyasa?on_conflict=kod`, {
      method: "POST", headers: sbBaslik({ Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify(satirlar), signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) hatalar.push(`Veritabanı ${r.status}: ${(await r.text()).slice(0, 160)}`);
    else await r.body?.cancel();
  }
  return yanit({
    surum: SURUM, guncellenen: satirlar.length,
    degerler: satirlar.sort((a, b) => a.sira - b.sira).map((s) => `${s.ad}: ${s.deger} ${s.birim} (${s.degisim ?? "?"}%) · ${s.kaynak}`),
    hatalar,
  }, satirlar.length ? 200 : 502);
}

Deno.serve(isle);
