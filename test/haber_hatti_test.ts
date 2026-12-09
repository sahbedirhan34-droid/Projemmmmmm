// deno-lint-ignore-file no-explicit-any
// Haber hattı testleri: internete çıkmadan, sahte RSS / OpenAI / Pixabay / Supabase ile uçtan uca çalıştırır.
// Çalıştırma: deno test -A test/

const SB = "https://sb.test";
const ANAHTAR = "gizli-anahtar-1234567890";
const CRON = "c".repeat(48);

function ortamKur(ek: Record<string, string> = {}) {
  const v: Record<string, string> = {
    SUPABASE_URL: SB, SUPABASE_SERVICE_ROLE_KEY: "svc", OPENAI_API_KEY: "sk-test",
    HATTI_ANAHTARI: ANAHTAR, PIXABAY_API_KEY: "pk-test", ...ek,
  };
  for (const [k, d] of Object.entries(v)) Deno.env.set(k, d);
}
(Deno as any).serve = () => ({ finished: Promise.resolve() }); // testte sunucu açılmasın

let surum = 0;
async function modulYukle(ek: Record<string, string> = {}) {
  ortamKur(ek);
  return await import(`../supabase/functions/haber-hatti/index.ts?v=${++surum}`);
}

// ---------- Sahte dünya ----------
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(200).fill(7)]);
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));

function rss(ogeler: [string, string, string][]) {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>x</title>${ogeler.map(([t, l, d]) =>
    `<item><title><![CDATA[${t}]]></title><link>${l}</link><description>${d}</description><pubDate>Wed, 09 Dec 2026 10:00:00 +0300</pubDate></item>`).join("")}</channel></rss>`;
}
function atom(ogeler: [string, string][]) {
  return `<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom">${ogeler.map(([t, l]) =>
    `<entry><title>${t}</title><link rel="alternate" href="${l}"/><summary>Özet &amp; detay</summary><updated>2026-12-09T08:00:00Z</updated></entry>`).join("")}</feed>`;
}
// ISO-8859-9 (Türkçe eski kodlama) bir akış
function latin5(): Uint8Array {
  const metin = `<?xml version="1.0" encoding="ISO-8859-9"?><rss><channel><item><title>Öğrenciler için sınav takvimi açıklandı: ğüşıöç</title><link>https://eski.test/1</link><description>Sınav tarihleri belli oldu.</description></item></channel></rss>`;
  const harita: Record<string, number> = { "ğ": 0xf0, "Ğ": 0xd0, "ı": 0xfd, "İ": 0xdd, "ş": 0xfe, "Ş": 0xde, "ç": 0xe7, "Ç": 0xc7, "ö": 0xf6, "Ö": 0xd6, "ü": 0xfc, "Ü": 0xdc };
  return new Uint8Array([...metin].map((ch) => harita[ch] ?? ch.charCodeAt(0)));
}

type Senaryo = {
  aiGorsel: "dogrulama" | "calisiyor";
  fotoPuan: number;               // seçim modelinin verdiği puan
  grupBozuk?: boolean;            // gruplama JSON'u bozuk gelsin
  gpt4oYok?: boolean;             // FOTO_MODEL (gpt-4o) hesapta yok
  gecikme?: number;               // her OpenAI çağrısına eklenecek ms
  kaynakLinkCakisma?: string;     // bu kaynak_link ile kayıt varmış gibi 409 ver
};

class Dunya {
  islenen = new Map<string, number | null>();
  haberler: any[] = [];
  depo = new Map<string, number>();
  ayar: Record<string, string> = { cron_anahtari: CRON };
  sayac: Record<string, number> = {};
  sonId = 100;
  kaynaklar = [
    { id: 1, ad: "TRT Haber · Son Dakika", rss: "https://trt.test/sondakika.rss" },
    { id: 2, ad: "TRT Haber · Ekonomi", rss: "https://trt.test/ekonomi.rss" },
    { id: 3, ad: "BBC · Teknoloji", rss: "https://bbc.test/tech.xml" },
    { id: 4, ad: "Eski Kodlama", rss: "https://eski.test/rss" },
    { id: 5, ad: "Bozuk Kaynak", rss: "https://bozuk.test/rss" },
  ];
  constructor(public s: Senaryo) {}
  say(k: string) { this.sayac[k] = (this.sayac[k] || 0) + 1; }

  async fetch(input: string | URL | Request, init: RequestInit = {}): Promise<Response> {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const yontem = (init.method || "GET").toUpperCase();
    const govde = typeof init.body === "string" ? init.body : "";
    const u = new URL(url);
    const json = (v: unknown, durum = 200) => new Response(JSON.stringify(v), { status: durum, headers: { "content-type": "application/json" } });

    // RSS
    if (u.host === "trt.test" && u.pathname === "/sondakika.rss") {
      return new Response(rss([
        ["Akaryakıta zam geldi: benzin 2 lira arttı", "https://trt.test/a1", "Benzinin litre fiyatı 2 lira arttı."],
        ["İstanbul'da uyuşturucu operasyonu: 16 gözaltı", "https://trt.test/a2", "Operasyon düzenlendi."],
        ["Fenerbahçe derbiyi kazandı", "https://trt.test/a3", "Maç 2-1 bitti."],
        ["Yarın kar yağışı bekleniyor", "https://trt.test/a4", "Meteoroloji uyardı."],
        ["Akaryakıta zam geldi: benzin 2 lira arttı", "https://trt.test/a1-kopya", "Aynı haber başka linkte."],
      ]), { headers: { "content-type": "application/rss+xml" } });
    }
    if (u.host === "trt.test" && u.pathname === "/ekonomi.rss") {
      return new Response(rss([
        ["Benzine 2 liralık zam pompaya yansıdı", "https://trt.test/e1", "Zam gece yarısı geçerli oldu."],
        ["Altın fiyatları rekor kırdı", "https://trt.test/e2", "Gram altın yükseldi."],
        ["Akaryakıta zam geldi: benzin 2 lira arttı", "https://trt.test/a1", "Aynı link iki akışta."],
      ]));
    }
    if (u.host === "bbc.test") return new Response(atom([["New smartphone launched with AI camera", "https://bbc.test/t1"], ["Scientists find water on Mars moon", "https://bbc.test/t2"]]));
    if (u.host === "eski.test") return new Response(latin5() as unknown as BodyInit, { headers: { "content-type": "text/xml" } });
    if (u.host === "bozuk.test") return new Response("kapalı", { status: 503 });

    // Supabase REST
    if (url.startsWith(`${SB}/rest/v1/`)) {
      this.say(`db ${yontem} ${u.pathname.split("/").pop()}`);
      const tablo = u.pathname.split("/").pop()!;
      if (tablo === "dispatch_ayar") return json(this.ayar.cron_anahtari ? [{ deger: this.ayar.cron_anahtari }] : []);
      if (tablo === "kaynaklar") return json(this.kaynaklar);
      if (tablo === "islenen_linkler" && yontem === "GET") {
        const liste = decodeURIComponent(u.searchParams.get("link")!.replace(/^in\.\(|\)$/g, ""));
        const linkler = [...liste.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\(.)/g, "$1"));
        return json(linkler.filter((l) => this.islenen.has(l)).map((link) => ({ link })));
      }
      if (tablo === "islenen_linkler" && yontem === "POST") {
        for (const s of JSON.parse(govde)) if (!this.islenen.has(s.link)) this.islenen.set(s.link, s.haber_id);
        return new Response(null, { status: 201 });
      }
      if (tablo === "haberler" && yontem === "GET") {
        const sec = u.searchParams.get("select") || "";
        if (sec === "ajans") return json(this.haberler.map((h) => ({ ajans: h.ajans })));
        return json(this.haberler.slice().reverse().map((h) => ({ id: h.id, manset: h.manset, metin: h.metin, kaynaklar_listesi: h.kaynaklar_listesi })));
      }
      if (tablo === "haberler" && yontem === "POST") {
        const s = JSON.parse(govde);
        for (const alan of ["manset", "metin", "durum", "ajans", "kategori", "uyarilar", "gorsel_adaylar", "kaynaklar_listesi"]) {
          if (!(alan in s)) return json({ message: `eksik alan ${alan}` }, 400);
        }
        if (JSON.stringify(s.gorsel_adaylar).includes("data:")) return json({ message: "base64 veritabanına yazılmamalı" }, 400);
        if (this.s.kaynakLinkCakisma === s.kaynak_link || this.haberler.some((h) => h.kaynak_link === s.kaynak_link)) {
          return json({ code: "23505", message: "duplicate key value violates unique constraint" }, 409);
        }
        const satir = { id: ++this.sonId, ...s };
        this.haberler.push(satir);
        return json([satir], 201);
      }
      if (tablo === "haberler" && yontem === "PATCH") {
        const id = Number(u.searchParams.get("id")!.replace("eq.", ""));
        Object.assign(this.haberler.find((h) => h.id === id), JSON.parse(govde));
        return new Response(null, { status: 204 });
      }
      return json({ message: "bilinmeyen tablo" }, 404);
    }
    // Supabase Storage
    if (url.startsWith(`${SB}/storage/v1/object/gorseller/`)) {
      this.say("depo");
      const b = init.body as Uint8Array;
      this.depo.set(url.split("/").pop()!, b.length);
      return json({ Key: "ok" });
    }

    // OpenAI
    if (url === "https://api.openai.com/v1/models") return json({ data: [{ id: "gpt-4o-mini" }, { id: "gpt-image-2" }, { id: "dall-e-3" }] });
    if (url === "https://api.openai.com/v1/chat/completions") {
      if (this.s.gecikme) await new Promise((r) => setTimeout(r, this.s.gecikme));
      const istek = JSON.parse(govde);
      const sistem = istek.messages[0].role === "system" ? String(istek.messages[0].content) : "";
      const kullanici = istek.messages[istek.messages.length - 1].content;
      const cevap = (o: unknown) => json({ choices: [{ message: { content: typeof o === "string" ? o : JSON.stringify(o) } }] });
      if (sistem.startsWith("Sana numaralı YENİ")) {
        this.say("ai grupla");
        if (this.s.grupBozuk) return cevap("{bozuk json");
        const satirlar = String(kullanici).split("YAYINLANMIŞ:")[0].split("\n").filter((x) => /^\d+\./.test(x));
        const gruplar: any[] = [];
        const zam: number[] = [];
        satirlar.forEach((x) => {
          const n = Number(x.split(".")[0]);
          if (/zam/i.test(x)) zam.push(n);
          else if (/gözaltı|derbi|Fenerbahçe/i.test(x)) gruplar.push({ ogeler: [n], eski: null, ajans: "yok" });
          else if (/altın/i.test(x)) gruplar.push({ ogeler: [n], eski: null, ajans: "akce" });
          else gruplar.push({ ogeler: [n], eski: null }); // ajans tahmini yok: yine de yazılmalı
        });
        if (zam.length) gruplar.push({ ogeler: zam, eski: null, ajans: "akce" });
        return cevap({ gruplar });
      }
      if (sistem.startsWith("Sen Dispatch")) {
        this.say("ai yaz");
        const k = String(kullanici);
        const ajans = /zam|altın/i.test(k) ? "akce" : /kar|yağış/i.test(k) ? "rasat" : /smartphone/i.test(k) ? "polaris" : /Mars/i.test(k) ? "orion" : /sınav/i.test(k) ? "pusula" : "yok";
        if (ajans === "yok") return cevap({ ajans: "yok" });
        return cevap({ ajans, manset: "Benzine 2 lira zam", metin: "Benzinin litresi ==2 lira== arttı.", aciklama: "Zam gece yarısı pompaya yansıdı.", il: null, ilce: null, son_dakika: false, siyaset: false, guven: 85, gorsel_arama: "gas station pump", uyarilar: [] });
      }
      if (Array.isArray(kullanici)) {
        this.say("ai foto sec");
        if (this.s.gpt4oYok && istek.model === "gpt-4o") return json({ error: { message: "The model `gpt-4o` does not exist or you do not have access to it.", code: "model_not_found" } }, 404);
        const gorseller = kullanici.filter((p: any) => p.type === "image_url");
        if (!gorseller.every((p: any) => String(p.image_url.url).startsWith("data:image/jpeg;base64,"))) return json({ error: { message: "görsel base64 değil" } }, 400);
        return cevap({ no: 2, puan: this.s.fotoPuan });
      }
      return json({ error: { message: "beklenmeyen istek" } }, 400);
    }
    if (url === "https://api.openai.com/v1/images/generations") {
      const istek = JSON.parse(govde);
      this.say(`ai gorsel ${istek.model}`);
      if (this.s.aiGorsel === "dogrulama") {
        if (istek.model === "gpt-image-2.5-flare") return json({ error: { message: "The model 'gpt-image-2.5-flare' does not exist." } }, 400);
        return json({ error: { message: "Your organization must be verified to use the model `gpt-image-2`." } }, 403);
      }
      if (istek.output_format) return json({ error: { message: "Unknown parameter: 'output_format'." } }, 400); // sade isteğe düşmeli
      return json({ data: [{ b64_json: b64(JPEG) }] });
    }

    // Pixabay
    if (u.host === "pixabay.com" && u.pathname === "/api/") {
      this.say("pixabay ara");
      const hits = Array.from({ length: 9 }, (_, i) => ({
        id: 1000 + i, pageURL: `https://pixabay.com/photos/x-${i}/`, user: `kisi${i}`,
        previewURL: `https://cdn.pixabay.com/photo/2026/01/0${i}/foto-${1000 + i}_150.jpg`,
        webformatURL: `https://pixabay.com/get/g${i}_640.jpg`, largeImageURL: `https://pixabay.com/get/g${i}_1280.jpg`,
      }));
      return json({ total: 9, hits });
    }
    if (u.host === "pixabay.com" && u.pathname.startsWith("/get/")) { this.say("pixabay get"); return new Response("too many", { status: 429 }); }
    if (u.host === "cdn.pixabay.com") {
      this.say("cdn");
      if (u.pathname.includes("_1280")) { this.say("cdn 1280"); }
      return new Response(JPEG as unknown as BodyInit, { headers: { "content-type": "image/jpeg" } });
    }
    return new Response("bilinmeyen adres " + url, { status: 599 });
  }
}

function kur(s: Senaryo) {
  const d = new Dunya(s);
  globalThis.fetch = ((i: any, init?: any) => d.fetch(i, init)) as typeof fetch;
  return d;
}
const istek = (sorgu: string, baslik: Record<string, string> = {}) => new Request(`https://x.test/functions/v1/haber-hatti?${sorgu}`, { headers: baslik });
async function calistir(mod: any, sorgu: string, baslik: Record<string, string> = {}) {
  const r: Response = await mod.isle(istek(sorgu, baslik));
  return { durum: r.status, j: await r.json() };
}
function dogru(kosul: unknown, mesaj: string, ek?: unknown) {
  if (!kosul) throw new Error(`BAŞARISIZ: ${mesaj}${ek !== undefined ? "\n" + JSON.stringify(ek, null, 2) : ""}`);
}

const mod = await modulYukle();

Deno.test("yetkisiz istek 401 döner, şifre sızdırmaz", async () => {
  kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  const { durum, j } = await calistir(mod, "deneme=1");
  dogru(durum === 401 && j.hata === "yetkisiz", "401 bekleniyordu", j);
  dogru(!JSON.stringify(j).includes(ANAHTAR), "şifre yanıtta görünmemeli");
  const yanlis = await calistir(mod, "deneme=1&anahtar=yanlis-anahtar-xxxxxxxx");
  dogru(yanlis.durum === 401, "yanlış şifre 401 olmalı");
});

Deno.test("boş cron anahtarı ile giriş yapılamaz (\\0 saldırısı)", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  d.ayar = {};
  const m = await modulYukle(); // önbellek temiz
  const r1 = await calistir(m, `deneme=1&anahtar=${encodeURIComponent("\u0000")}`);
  dogru(r1.durum === 401, "\\0 ile girilmemeli", r1.j);
  const r2 = await calistir(m, `deneme=1`, { "x-hatti-anahtari": "" });
  dogru(r2.durum === 401, "boş başlıkla girilmemeli");
});

Deno.test("zamanlayıcı veritabanındaki cron anahtarıyla girebilir", async () => {
  kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  const m = await modulYukle();
  const { durum } = await calistir(m, "deneme=1", { "x-hatti-anahtari": CRON });
  dogru(durum === 200, "cron anahtarıyla 200 bekleniyordu");
});

Deno.test("deneme modu: AI'a gitmez, yazmaz; kodlamalar ve tekrarlar doğru", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  const { durum, j } = await calistir(mod, `deneme=1&anahtar=${ANAHTAR}`);
  dogru(durum === 200, "200 bekleniyordu", j);
  dogru(!Object.keys(d.sayac).some((k) => k.startsWith("ai") || k === "depo" || k.includes("POST")), "deneme modunda AI/yazma olmamalı", d.sayac);
  dogru(j.kaynak === 5 && j.bulunan === 11, "kaynak/bulunan sayısı", j);
  dogru(j.yeni === 9, "aynı link ve aynı başlık tekrarları elenmeli (11 → 9)", j);
  dogru(j.ornekler.some((x: string) => x.includes("ğüşıöç")), "ISO-8859-9 Türkçe karakterler bozulmamalı", j.ornekler);
  dogru(j.hatalar.some((x: string) => x.startsWith("Bozuk Kaynak")), "bozuk kaynak hata olarak raporlanmalı", j.hatalar);
  dogru(j.ornekler[0].startsWith("TRT Haber · Son Dakika") && j.ornekler[1].startsWith("TRT Haber · Ekonomi") && j.ornekler[2].startsWith("BBC"), "kaynaklar sırayla karışık dağıtılmalı", j.ornekler);
});

Deno.test("AI görsel kapalıyken (doğrulama yok): gerçek fotoğraf kullanılır, AI en fazla 1 kez denenir", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  const m = await modulYukle();
  const { durum, j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(durum === 200, "200", j);
  dogru(d.sayac["ai grupla"] === 1, "gruplama tek çağrı", d.sayac);
  dogru(j.elenen === 2, "gözaltı ve derbi AI yazımına gitmeden elenmeli", j);
  dogru(d.sayac["ai yaz"] === 6, "6 grup yazılmalı (zam grubu tek)", { sayac: d.sayac, j });
  dogru(j.yayinda >= 5, "en az 5 haber yayında", j);
  dogru(j.fotolu === j.yayinda + j.beklemede, "her habere gerçek fotoğraf konmalı", j);
  dogru(j.gercek_foto === j.fotolu && j.ai_gorsel === 0, "hepsi gerçek foto", j);
  dogru(!d.sayac["ai gorsel gpt-image-2.5-flare"] && !d.sayac["ai gorsel gpt-image-2"], "puan 8 iken AI görsel hiç denenmemeli", d.sayac);
  dogru(!d.sayac["pixabay get"], "önce CDN denenmeli, pixabay.com/get'e gerek kalmamalı", d.sayac);
  dogru(j.cok_kaynakli === 1, "zam haberi çok kaynaklı olmalı", j);
  const zam = d.haberler.find((h) => h.ajans === "akce" && h.kaynaklar_listesi.length > 1);
  dogru(zam && zam.gorsel.startsWith(`${SB}/storage/v1/object/public/gorseller/`), "görsel adresi doğru", zam);
  dogru(zam.gorsel_kredi === "Pixabay · kisi1", "kredi: seçilen 2. aday", zam);
  dogru(d.islenen.has("https://trt.test/a1-kopya"), "aynı başlıklı kopya link de işlendi sayılmalı", [...d.islenen.keys()]);
  dogru(d.islenen.size === 10, "tüm 10 yeni link işaretlenmeli", [...d.islenen.entries()]);
  dogru(j.hatalar.filter((x: string) => x.startsWith("Görsel")).length === 0, "puan 8 iken görsel hatası olmamalı", j.hatalar);

  // İkinci çalışma: yeni haber yok, AI'a hiç gidilmez
  const once = { ...d.sayac };
  const ikinci = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(ikinci.j.yeni === 0 && (d.sayac["ai grupla"] || 0) === once["ai grupla"], "ikinci çalışmada AI çağrısı olmamalı", { j: ikinci.j, sayac: d.sayac });
});

Deno.test("fotoğraf puanı düşük + AI görsel kapalı: AI 2 modelde birer kez denenir, sonra 5+ puanlı foto yedek kullanılır", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 6 });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(d.sayac["ai gorsel gpt-image-2.5-flare"] === 1 && d.sayac["ai gorsel gpt-image-2"] === 1, "her model en fazla 1 kez denenmeli (devre kesici)", d.sayac);
  dogru(j.gorsel_ai_durumu.startsWith("kapalı") && j.gorsel_ai_durumu.includes("verified"), "AI görsel neden kapalı görünmeli", j.gorsel_ai_durumu);
  dogru(j.fotolu === j.yayinda + j.beklemede && j.gercek_foto === j.fotolu, "yedek gerçek foto kullanılmalı", j);
  dogru(j.hatalar.filter((x: string) => x.includes("AI görsel üretilemedi")).length === 1, "AI hatası tek satır olmalı", j.hatalar);
});

Deno.test("AI görsel çalışıyor + foto puanı düşük: AI görsel üretilir, desteklenmeyen parametrede sade isteğe düşer", async () => {
  const d = kur({ aiGorsel: "calisiyor", fotoPuan: 4 });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(j.ai_gorsel === j.fotolu && j.fotolu > 0, "AI görseller kullanılmalı", j);
  dogru(j.gorsel_ai_durumu === "çalışıyor (gpt-image-2.5-flare)", "ilk model çalışmalı", j.gorsel_ai_durumu);
  dogru([...d.depo.keys()].every((k) => k.endsWith("-ai.jpg")), "AI görselleri jpg olarak kaydedilmeli", [...d.depo.keys()]);
  const h = d.haberler[0];
  dogru(h.gorsel_kredi === null && h.ai_notu.includes("AI görsel"), "AI görselde görünür kredi olmamalı", h);
});

Deno.test("A/B: AB_ORAN=0 iken önce AI görsel denenir", async () => {
  const d = kur({ aiGorsel: "calisiyor", fotoPuan: 9 });
  const m = await modulYukle({ AB_ORAN: "0" });
  const { j } = await calistir(m, `anahtar=${ANAHTAR}&sinir=2`);
  Deno.env.delete("AB_ORAN");
  dogru(j.ai_gorsel === 2 && !d.sayac["pixabay ara"], "AI önce gelmeli, Pixabay'e gerek kalmamalı", { j, s: d.sayac });
});

Deno.test("seçim modeli (gpt-4o) yoksa haber modeline geçer", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8, gpt4oYok: true });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}&sinir=3`);
  dogru(j.fotolu === 3, "yine de fotoğraf seçilmeli", { j, s: d.sayac });
  dogru(d.sayac["ai foto sec"] === 4, "sadece ilk seferde gpt-4o denenip bırakılmalı (1 hata + 3 başarı)", d.sayac);
});

Deno.test("bozuk gruplama: haberler tek tek işlenir, çökmez", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8, grupBozuk: true });
  const m = await modulYukle();
  const { durum, j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(durum === 200 && j.grup === 9, "her haber kendi grubu olmalı", j);
  dogru(j.hatalar.some((x: string) => x.startsWith("Gruplama yapılamadı")), "gruplama hatası raporlanmalı", j.hatalar);
  dogru(d.sayac["ai yaz"] === 9 && j.atlanan === 2, "kapsam dışı 2 haber yazımdan sonra atlanmalı", { j, s: d.sayac });
});

Deno.test("sinir=2: en fazla 2 haber yazılır", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}&sinir=2`);
  dogru(d.sayac["ai yaz"] === 2 && j.yayinda + j.beklemede === 2, "2 haber", { j, s: d.sayac });
  dogru(j.cok_kaynakli === 1, "önce çok kaynaklı olay yazılmalı", j);
});

Deno.test("kotalar doluysa AI'a hiç gidilmez", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  for (const [a, k] of Object.entries(mod.AJANSLAR as Record<string, { kota: number }>)) for (let i = 0; i < k.kota; i++) d.haberler.push({ id: ++d.sonId, ajans: a, manset: "x", metin: "y", kaynak_link: `k${a}${i}` });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(!Object.keys(d.sayac).some((k) => k.startsWith("ai")), "AI çağrısı olmamalı", d.sayac);
  dogru(j.notlar.some((x: string) => x.includes("kotaları dolu")), "not düşülmeli", j);
});

Deno.test("akçe kotası doluysa akçe grupları AI'a gitmeden işaretlenir", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  for (let i = 0; i < 15; i++) d.haberler.push({ id: ++d.sonId, ajans: "akce", manset: "x", metin: "y", kaynak_link: `kakce${i}` });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(j.kota_dolu === 2, "zam ve altın grupları kota dolu sayılmalı", j);
  dogru(d.sayac["ai yaz"] === 4, "kalan 4 grup yazılmalı", d.sayac);
});

Deno.test("aynı haber zaten kayıtlıysa (409) tekrar sayılır, link işaretlenir, çökmez", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8, kaynakLinkCakisma: "https://bbc.test/t1" });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}`);
  dogru(j.tekrar === 1 && d.islenen.has("https://bbc.test/t1"), "409 tekrar olarak işlenmeli", j);
  dogru(j.hatalar.length === 1, "sadece bozuk kaynak hatası kalmalı", j.hatalar);
});

Deno.test("yayınlanmış olayla aynı haber: sadece kaynak eklenir, AI yazmaz", async () => {
  const d = kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  d.haberler.push({ id: 7, ajans: "akce", manset: "Benzine zam", metin: "Benzine zam geldi", kaynak_link: "https://eski.test/zam", kaynaklar_listesi: [{ ad: "AA", link: "https://eski.test/zam" }] });
  const eskiFetch = globalThis.fetch;
  globalThis.fetch = (async (i: any, init?: any) => {
    const r = await eskiFetch(i, init);
    if (String(i) === "https://api.openai.com/v1/chat/completions" && JSON.parse(init.body).messages[0].content.startsWith("Sana numaralı")) {
      const j = await r.json();
      const g = JSON.parse(j.choices[0].message.content);
      for (const x of g.gruplar) if (x.ajans === "akce" && x.ogeler.length > 1) x.eski = "E7";
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(g) } }] }));
    }
    return r;
  }) as typeof fetch;
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}`);
  const h7 = d.haberler.find((h) => h.id === 7);
  dogru(j.eklenen_kaynak === 2 && h7.kaynaklar_listesi.length === 3, "2 kaynak eklenmeli", { j, h7 });
  dogru(d.islenen.get("https://trt.test/a1") === 7, "linkler 7 numaralı habere bağlanmalı");
});

Deno.test("süre sınırı: yavaş AI'da süre dolunca durur ve yine yanıt verir", async () => {
  kur({ aiGorsel: "dogrulama", fotoPuan: 8, gecikme: 300 });
  const m = await modulYukle({ HATTI_SURE_MS: "5000" });
  const t0 = Date.now();
  const { durum, j } = await calistir(m, `anahtar=${ANAHTAR}`);
  Deno.env.delete("HATTI_SURE_MS");
  dogru(durum === 200 && Date.now() - t0 < 6_000, "süre içinde yanıt vermeli", { ms: Date.now() - t0, j });
  dogru(j.notlar.some((x: string) => x.includes("Süre doldu")), "süre notu düşülmeli", j);
});

Deno.test("teşhis: hesaptaki görsel modellerini ve hataları gösterir", async () => {
  kur({ aiGorsel: "dogrulama", fotoPuan: 8 });
  const m = await modulYukle();
  const { j } = await calistir(m, `anahtar=${ANAHTAR}&teshis=gorsel`);
  dogru(Array.isArray(j.hesaptaki_gorsel_modelleri) && j.hesaptaki_gorsel_modelleri.includes("gpt-image-2"), "model listesi", j);
  dogru(j.denenen.length === 2 && j.denenen[1].sonuc.includes("verified"), "her modelin hatası görünmeli", j);
});

Deno.test("yardımcılar", () => {
  dogru(mod.istanbulGunBasi(Date.parse("2026-12-09T22:30:00Z")) === "2026-12-09T21:00:00.000Z", "İstanbul gece yarısı (UTC 22:30 = İst 01:30)");
  dogru(mod.istanbulGunBasi(Date.parse("2026-12-09T20:30:00Z")) === "2026-12-08T21:00:00.000Z", "İstanbul gece yarısı (UTC 20:30 = İst 23:30)");
  dogru(mod.temizle("<![CDATA[<p>Merhaba &amp; d&#252;nya &#x131;&rsquo;</p>]]>") === "Merhaba & dünya ı’", "temizle");
  dogru(mod.temizle("&lt;b&gt;kalın&lt;/b&gt; yazı") === "kalın yazı", "kaçışlı HTML etiketleri de temizlenmeli");
  dogru(mod.modelHatasi(400, '{"error":{"message":"Your request was rejected as a result of our safety system."}}') === "yok", "güvenlik reddi modeli kapatmaz");
  dogru(mod.modelHatasi(429, '{"error":{"code":"insufficient_quota"}}') === "hepsi", "kredi bitti hepsini kapatır");
  dogru(mod.modelHatasi(403, "must be verified") === "model", "doğrulama modeli kapatır");
  dogru(mod.turBul(JPEG) === "image/jpeg" && mod.turBul(new Uint8Array([1, 2, 3])) === null, "turBul");
  const a = mod.adayYap({ id: 5, previewURL: "https://cdn.pixabay.com/photo/2020/01/01/a-5_150.jpg", largeImageURL: "https://pixabay.com/get/x.jpg", webformatURL: "https://pixabay.com/get/y.jpg", user: "u" });
  dogru(a.secim.endsWith("a-5_640.jpg") && a.buyukler[0].endsWith("a-5_1280.jpg"), "CDN adresleri", a);
  const g = mod.gruplariCoz({ gruplar: [{ ogeler: [1, "2", 2, 99], eski: "E7", ajans: "AKCE" }, { ogeler: [2], ajans: "uydurma" }] }, 4, new Set([7]));
  dogru(JSON.stringify(g) === JSON.stringify([{ ogeler: [0, 1], eski: 7, ajans: "akce" }, { ogeler: [2], eski: null, ajans: null }, { ogeler: [3], eski: null, ajans: null }]), "gruplariCoz", g);
  dogru(mod.jsonAl('Tabii: {"a":1} tamam').a === 1, "jsonAl");
});
