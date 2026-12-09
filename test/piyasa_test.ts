// deno-lint-ignore-file no-explicit-any
// Piyasa fonksiyonu testleri (internetsiz, sahte kaynaklarla)
const SB = "https://sb.test", ANAHTAR = "gizli-anahtar-1234567890";
for (const [k, v] of Object.entries({ SUPABASE_URL: SB, SUPABASE_SERVICE_ROLE_KEY: "svc", HATTI_ANAHTARI: ANAHTAR })) Deno.env.set(k, v);
(Deno as any).serve = () => ({});
const mod = await import("../supabase/functions/piyasa/index.ts");

// WebFetch ile görülen gerçek Truncgil v4 biçimi
const TRUNCGIL = {
  Update_Date: "2026-12-09 01:37:02",
  USD: { Buying: 51.0675, Type: "Currency", Selling: 51.0805, Change: 0.07 },
  EUR: { Buying: 55.4514, Type: "Currency", Selling: 55.6073, Change: 0.03 },
  GBP: { Buying: 66.2653, Type: "Currency", Selling: 66.7239, Change: -0.01 },
  GRA: { Selling: 6173.18, Type: "Gold", Name: "GRAMALTIN", Change: -0.02, Buying: 6172.09 },
  CEYREKALTIN: { Selling: 10247, Type: "Gold", Name: "CEYREKALTIN", Change: -0.02, Buying: 10099 },
  XU100: { Selling: 10665.3, Type: "Gold", Name: "XU100", Change: -0.25 },
  DBITCOIN: { Selling: 0, Type: "Gold", Name: "DBITCOIN", Change: -0.44 },
};
const BINANCE = [
  { symbol: "BTCUSDT", lastPrice: "98123.45000000", priceChangePercent: "-0.812", closeTime: 1796800000000 },
  { symbol: "USDTTRY", lastPrice: "51.20000000", priceChangePercent: "0.100", closeTime: 1796800000000 },
  { symbol: "EURUSDT", lastPrice: "1.08500000", priceChangePercent: "0.050", closeTime: 1796800000000 },
  { symbol: "PAXGUSDT", lastPrice: "3750.00000000", priceChangePercent: "-0.200", closeTime: 1796800000000 },
];

function kur(o: { truncgil?: "ok" | "yok"; binance?: "ok" | "yok" | "sembol"; geckoYok?: boolean }) {
  const yazilan: any[] = [];
  const sayac: Record<string, number> = {};
  globalThis.fetch = (async (i: any, init: any = {}) => {
    const url = String(i), u = new URL(url);
    sayac[u.host] = (sayac[u.host] || 0) + 1;
    const json = (v: unknown, d = 200) => new Response(JSON.stringify(v), { status: d });
    if (u.host === "finans.truncgil.com") return o.truncgil === "yok" ? new Response("x", { status: 503 }) : json(TRUNCGIL);
    if (u.host === "data-api.binance.vision" || u.host === "api.binance.com") {
      if (o.binance === "yok") return new Response("x", { status: 451 });
      const istenen: string[] = JSON.parse(u.searchParams.get("symbols")!);
      if (o.binance === "sembol" && istenen.length > 1) return json({ code: -1121, msg: "Invalid symbol." }, 400);
      return json(BINANCE.filter((b) => istenen.includes(b.symbol)));
    }
    if (u.host === "api.coingecko.com") return o.geckoYok ? new Response("x", { status: 429 }) : json({ bitcoin: { usd: 97000, usd_24h_change: 1.5 } });
    if (url.startsWith(`${SB}/rest/v1/dispatch_ayar`)) return json([{ deger: "c".repeat(40) }]);
    if (url.startsWith(`${SB}/rest/v1/piyasa`)) {
      if (!url.includes("on_conflict=kod") || !String(init.headers?.Prefer).includes("merge-duplicates")) return json({ m: "upsert değil" }, 400);
      yazilan.push(...JSON.parse(init.body));
      return new Response(null, { status: 201 });
    }
    return new Response("bilinmeyen " + url, { status: 599 });
  }) as typeof fetch;
  return { yazilan, sayac };
}
const calistir = async (q: string, h: Record<string, string> = {}) => {
  const r: Response = await mod.isle(new Request(`https://x.test/functions/v1/piyasa?${q}`, { headers: h }));
  return { durum: r.status, j: await r.json() };
};
function dogru(k: unknown, m: string, ek?: unknown) { if (!k) throw new Error(`BAŞARISIZ: ${m}\n${JSON.stringify(ek, null, 2)}`); }

Deno.test("şifresiz 401", async () => {
  kur({});
  dogru((await calistir("")).durum === 401, "401");
});

Deno.test("normal: 7 değer yazılır, Bitcoin Binance'ten", async () => {
  const { yazilan } = kur({});
  const { durum, j } = await calistir(`anahtar=${ANAHTAR}`);
  dogru(durum === 200 && j.guncellenen === 7, "7 değer", j);
  const k = Object.fromEntries(yazilan.map((s) => [s.kod, s]));
  dogru(k.USD.deger === 51.0805 && k.USD.degisim === 0.07 && k.USD.ad === "Dolar" && k.USD.birim === "₺" && k.USD.sira === 1, "dolar", k.USD);
  dogru(k.GRAM.deger === 6173.18 && k.CEYREK.deger === 10247 && k.BIST100.deger === 10665.3 && k.BIST100.birim === "puan", "altın/borsa", k);
  dogru(k.BTC.deger === 98123.45 && k.BTC.degisim === -0.81 && k.BTC.kaynak === "binance", "bitcoin", k.BTC);
  dogru(k.USD.kaynak_zamani === "2026-12-08T22:37:02.000Z", "İstanbul saati UTC'ye çevrilmeli", k.USD);
  dogru(yazilan.every((s) => s.kaynak !== "binance (yaklaşık)"), "Truncgil varken yaklaşık değer yazılmamalı", yazilan);
});

Deno.test("cron anahtarıyla çalışır", async () => {
  kur({});
  dogru((await calistir("", { "x-hatti-anahtari": "c".repeat(40) })).durum === 200, "cron 200");
});

Deno.test("Truncgil çökerse: dolar/euro/gram Binance'ten yaklaşık, sterlin/çeyrek/borsa ellenmez", async () => {
  const { yazilan } = kur({ truncgil: "yok" });
  const { j } = await calistir(`anahtar=${ANAHTAR}`);
  const k = Object.fromEntries(yazilan.map((s) => [s.kod, s]));
  dogru(Object.keys(k).sort().join() === "BTC,EUR,GRAM,USD", "4 değer", k);
  dogru(k.USD.deger === 51.2 && k.USD.kaynak === "binance (yaklaşık)", "usd", k.USD);
  dogru(Math.abs(k.EUR.deger - 55.552) < 0.001, "eur = eurusdt × usdttry", k.EUR);
  dogru(Math.abs(k.GRAM.deger - 3750 * 51.2 / 31.1034768) < 0.01, "gram", k.GRAM);
  dogru(j.hatalar.some((h: string) => h.startsWith("Truncgil")), "hata raporlanmalı", j);
});

Deno.test("Binance'te sembol kalkarsa sadece Bitcoin istenir", async () => {
  const { yazilan } = kur({ binance: "sembol" });
  await calistir(`anahtar=${ANAHTAR}`);
  dogru(yazilan.some((s) => s.kod === "BTC" && s.kaynak === "binance"), "btc yine gelmeli", yazilan);
});

Deno.test("Binance yoksa Bitcoin CoinGecko'dan", async () => {
  const { yazilan } = kur({ binance: "yok" });
  await calistir(`anahtar=${ANAHTAR}`);
  dogru(yazilan.find((s) => s.kod === "BTC")?.kaynak === "coingecko", "coingecko", yazilan);
});

Deno.test("hiçbir kaynak yoksa 502 ve veritabanına dokunulmaz", async () => {
  const { yazilan } = kur({ truncgil: "yok", binance: "yok", geckoYok: true });
  const { durum } = await calistir(`anahtar=${ANAHTAR}`);
  dogru(durum === 502 && yazilan.length === 0, "502");
});

Deno.test("sayı çözme ve saçma değer koruması", () => {
  dogru(mod.sayi("6.173,18") === 6173.18 && mod.sayi("6173.18") === 6173.18 && mod.sayi(51.08) === 51.08 && mod.sayi("abc") === null, "sayi");
  const t = mod.truncgilCoz({ USD: { Selling: 0 }, GRA: { Selling: "6.173" }, EUR: { Selling: "55,6073", Change: "%0,03" } });
  dogru(t.length === 1 && t[0].kod === "EUR" && t[0].deger === 55.6073 && t[0].degisim === 0.03, "0 ve anlamsız değerler yazılmamalı", t);
});
