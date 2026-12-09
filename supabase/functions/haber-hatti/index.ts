// deno-lint-ignore-file no-explicit-any
// Dispatch · Haber hattı (Supabase Edge Function: "haber-hatti")
//
// Ne yapar: kaynakların RSS akışlarını okur → aynı olayı anlatan haberleri gruplar → kapsamdaki haberleri
// AI ile Dispatch tarzında, kendi cümleleriyle yazar → temsilî görsel bulur → veritabanına kaydeder.
// Görsel sırası: ÖNCE GERÇEK FOTOĞRAF (Pixabay, AI 9 aday arasından seçer). Uygun gerçek fotoğraf yoksa AI görsel üretilir.
//
// Gizli değerler (Supabase > Edge Functions > Secrets):
//   OPENAI_API_KEY    haber yazımı, fotoğraf seçimi, AI görsel
//   HATTI_ANAHTARI    elle çalıştırma şifresi (?anahtar=... veya "x-hatti-anahtari" başlığı)
//   PIXABAY_API_KEY   gerçek fotoğraf adayları
// İsteğe bağlı ayarlar (Secrets'a eklenirse kod değişmeden davranış değişir):
//   OPENAI_MODEL      haber yazımı modeli          (varsayılan gpt-4o-mini)
//   FOTO_MODEL        fotoğraf seçimi modeli       (varsayılan gpt-4o; görsel başına gpt-4o-mini'den ucuz)
//   GORSEL_MODELLERI  AI görsel modelleri, virgülle, sırayla denenir (varsayılan gpt-image-2.5-flare,gpt-image-2; düşük kalite ≈ 1 sent)
//   AB_ORAN           0-1: haberlerin ne kadarı önce gerçek fotoğrafla başlasın (varsayılan 1 = hepsi)
// SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY Supabase tarafından otomatik verilir.
//
// Çalıştırma (tarayıcıdan da olur):
//   .../functions/v1/haber-hatti?anahtar=ŞİFRE                normal çalışma
//   ...&deneme=1          sadece RSS okur, AI'a gitmez, hiçbir şey yazmaz (ücretsiz)
//   ...&sinir=3           bu turda en fazla 3 haber yazar (ucuz deneme)
//   ...&gorsel=0          görselsiz çalışır
//   ...&teshis=gorsel     AI görsel modellerini dener, hangisinin neden çalışmadığını gösterir
// Zamanlayıcı (pg_cron) şifre yerine veritabanındaki "cron_anahtari" ile çağırır (bkz. supabase/sql/kurulum.sql).

const SURUM = "2026-12-09.3";

// ---------- Ayarlar ----------
function ortam(ad: string, yedek = ""): string {
  const v = (Deno.env.get(ad) ?? "").trim();
  return v || yedek;
}
function sayiAyar(ad: string, yedek: number, min: number, max: number): number {
  const ham = ortam(ad);
  const n = Number(ham);
  if (!ham || !Number.isFinite(n)) return yedek;
  return Math.min(max, Math.max(min, n));
}

const MODEL = ortam("OPENAI_MODEL", "gpt-4o-mini");
const FOTO_MODEL = ortam("FOTO_MODEL", "gpt-4o");
const GORSEL_MODELLERI = ortam("GORSEL_MODELLERI", "gpt-image-2.5-flare,gpt-image-2")
  .split(",").map((s) => s.trim()).filter(Boolean);
const AB_ORAN = sayiAyar("AB_ORAN", 1, 0, 1);
const FOTO_MIN_PUAN = 7;          // gerçek fotoğrafın puanı bunun altındaysa AI görsel üretilir
const FOTO_YEDEK_PUAN = 5;        // AI görsel üretilemezse bu puana kadar gerçek fotoğraf yine kullanılır
const ADAY_SAYISI = 9;            // Pixabay'den kaç aday fotoğraf gelsin
const TUR_BASINA_EN_FAZLA = 15;   // bir çalışmada en fazla kaç yeni haber yazılsın (maliyet freni)
const YAYIN_ICIN_MIN_GUVEN = 70;  // AI güveni bunun altındaysa haber "beklemede" kalır, editör onaylar
const RSS_BASINA = 20;            // her kaynaktan en fazla kaç haber okunsun
const GRUPLAMA_EN_FAZLA = 80;     // bir turda en fazla kaç yeni haber gruplansın
const SURE_MS = sayiAyar("HATTI_SURE_MS", 130_000, 5_000, 140_000);  // Supabase 150 sn'de keser; önce bitiririz

const KATEGORILER = ["gundem", "yerel", "ekonomi", "spor", "dunya", "teknoloji", "saglik", "hava", "kultur", "trafik"];

// Dispatch ajansları: her biri sadece kendi konusunda haber yapar
export const AJANSLAR: Record<string, { ad: string; kategori: string; kota: number; konu: string; uslup: string }> = {
  akce: { ad: "Akçe Haber", kategori: "ekonomi", kota: 15, konu: "akaryakıt zamları, döviz ve altın, kira, asgari ücret ve maaşlar, emekli maaşı, faiz ve kredi, vergiler, market fiyatları", uslup: "rakamla konuş, 'okurun cebine etkisi ne' sorusunu cevapla" },
  pusula: { ad: "Pusula Haber", kategori: "gundem", kota: 14, konu: "okul tatilleri, sınav takvimleri, resmî tatiller, ulaşım ücretleri, ehliyet/pasaport gibi yeni kurallar, e-Devlet değişiklikleri", uslup: "'ne zaman, nasıl, ne yapmalıyım' sorularını kısa ve net cevapla" },
  rasat: { ad: "Rasat Haber", kategori: "hava", kota: 12, konu: "hava tahmini, sıcaklık ve yağış, mevsim geçişleri, polen ve UV uyarıları, kar ve yol durumu (afet OLAYLARI hariç)", uslup: "sade ve pratik, 'şemsiye al mı' netliğinde" },
  orion: { ad: "Orion Haber", kategori: "teknoloji", kota: 12, konu: "uzay ve gökyüzü olayları, bilimsel keşifler, sağlık araştırmaları, hayvanlar ve doğa, ilginç bilgiler", uslup: "merak uyandıran, anlaşılır, abartısız" },
  polaris: { ad: "Polaris Haber", kategori: "teknoloji", kota: 12, konu: "yeni telefonlar ve uygulamalar, yapay zekâ, internet ve sosyal medya güncellemeleri, siber güvenlik uyarıları, oyunlar", uslup: "jargonsuz, 'bu senin için ne demek' diye anlat" },
  meridyen: { ad: "Meridyen Haber", kategori: "dunya", kota: 15, konu: "dünya siyaseti ve diplomasisi: yabancı ülkelerdeki seçimler, hükümet kararları, zirveler ve anlaşmalar, yaptırımlar, uluslararası kuruluşlar (BM, NATO, AB). Türkiye'nin iç siyaseti HARİÇ", uslup: "tamamen tarafsız ve soğukkanlı; sıfat ve yorum katma, sadece ne olduğunu ve kimin ne dediğini yaz" },
};
const AJANS_LISTESI = Object.entries(AJANSLAR).map(([k, a]) => `- ${k} (${a.ad}): ${a.konu}. Üslup: ${a.uslup}.`).join("\n");
const HER_ZAMAN_YOK = "kaza, yangın, deprem, sel, patlama, suç, gözaltı, operasyon, savaş, eylem gibi OLAYLAR; spor; Türkiye siyaseti (yabancı ülkelerin siyaseti/diplomasisi meridyen'e girer); belirli bir kişiyle ilgili haberler (anma, cenaze, röportaj)";

const SISTEM = `Sen Dispatch haber uygulamasının editörüsün. Sana AYNI OLAY hakkında bir veya birkaç haber kaynağından gelen kısa haberler (başlık ve özet) verilecek.
Görevin olayı bu kaynaklardan öğrenip Dispatch'in kendi tarzında, TAMAMEN KENDİ CÜMLELERİNLE tek bir haber olarak yazmak.

ÖNCE AJANSI SEÇ. Haber şu ajanslardan HANGİSİNİN konusuna giriyorsa "ajans" alanına onun kodunu yaz:
${AJANS_LISTESI}
Haber hiçbirine girmiyorsa "ajans" alanına "yok" yaz ve diğer alanları boş bırak. ŞUNLAR HER ZAMAN "yok": ${HER_ZAMAN_YOK}.
Seçtiğin ajansın üslubuyla yaz. Görseller temsilîdir; bu yüzden sadece temsilî görselin yanıltmayacağı konu haberlerini yaz.

KURALLAR:
- Kaynağın cümlelerini ASLA kopyalama. Sadece olayın bilgisini (ne, nerede, ne zaman, kim) kullan.
- Birden fazla kaynak varsa bilgileri birleştir. Kaynaklar bir bilgide çelişiyorsa o bilgiyi yazma veya "kesinleşmedi" de, uyarilar'a "kaynaklar çelişiyor" ekle.
- Bilgi uydurma. Kaynakta olmayan rakam, isim, yer ekleme. Emin olmadığın alanı boş bırak.
- Her zaman Türkçe yaz, sade ve anlaşılır ol. Kaynak yabancı dildeyse anlamını Türkçeye çevirerek yaz; yabancı yer ve kişi adlarını Türkçedeki yaygın yazımıyla kullan.
- manset: en fazla 5 kelime, merak uyandıran ama yanıltmayan, gazete manşeti gibi. Okur manşetten olayın ne olduğunu anlamalı; "X Önlemleri", "Y Gelişmesi" gibi belirsiz manşet yazma. Tık tuzağı yapma.
- metin: 1-2 kısa cümle. En önemli 1 veya 2 ifadeyi ==böyle== işaretle (sadece kısa ifadeler, 2-4 kelime).
- aciklama: 2-4 cümle, samimi ve sakin bir dille; ne oldu, neden önemli, okuru ne bekliyor.
- kategori: şunlardan biri: ${KATEGORILER.join(", ")}.
- il ve ilce: haber Türkiye'de belirli bir yerdeyse doldur, değilse null.
- son_dakika: sadece gerçekten acil ve büyük olaylarda true.
- siyaset: haber TÜRKİYE'deki siyasi parti, seçim, politikacı tartışması içeriyorsa true. Yabancı ülke siyaseti (meridyen) için false.
- guven: 0-100 arası (tek kaynaksa en fazla 80), kaynakların bilgisinin ne kadar net ve tutarlı olduğuna dair tahminin.
- gorsel_arama: habere uygun temsilî stok fotoğraf bulmak için 2-4 kelimelik İNGİLİZCE arama ifadesi. Konuyu genel olarak gösteren bir nesne/sahne seç (örn. "gas station pump", "school classroom desks", "rainy city street", "rocket launch pad", "smartphone screen"). İnsan yüzü, marka logosu, belirli bir kişi veya tanınabilir belirli bir yer arama.
- uyarilar: varsa kısa uyarılar listesi (örn. "tek kaynak", "tarih belirsiz"). Yoksa boş liste.

SADECE şu JSON'u döndür, başka hiçbir şey yazma:
{"ajans":"","manset":"","metin":"","aciklama":"","kategori":"","il":null,"ilce":null,"son_dakika":false,"siyaset":false,"guven":0,"gorsel_arama":"","uyarilar":[]}`;

const GRUPLA = `Sana numaralı YENİ haberler (kaynak, başlık, kısa özet) ve "E" ile başlayan SON 24 SAATTE YAYINLANMIŞ haberler verilecek.
1) Aynı olayı anlatan yeni haberleri grupla. Aynı olay = aynı yer, aynı zaman, aynı gelişme (sadece aynı konu yetmez).
2) Bir grup zaten yayınlanmış bir haberle aynı olaysa "eski" alanına o haberin numarasını yaz (E'den sonraki sayı), değilse null.
3) Her grubun hangi ajansın konusuna girdiğini "ajans" alanına yaz:
${AJANS_LISTESI}
Hiçbirine girmiyorsa "yok" yaz. ŞUNLAR HER ZAMAN "yok": ${HER_ZAMAN_YOK}.
Her yeni numara tam olarak bir grupta olmalı; tek başına olan haber tek elemanlı grup olur.
SADECE şu JSON'u döndür: {"gruplar":[{"ogeler":[1,4],"eski":null,"ajans":"akce"}]}`;

// ---------- Türler ----------
export type Haber = { baslik: string; link: string; ozet: string; tarih: string | null };
type Kaynak = { ad: string; link: string };
type Oge = Haber & { kaynakId: number; kaynakAd: string; ekLinkler: string[] };
type Grup = { ogeler: number[]; eski: number | null; ajans: string | null };
type SonHaber = { id: number; manset: string; metin: string; kaynaklar_listesi: Kaynak[] | null };
type Aday = { id: number; kucuk: string; secim: string; buyukler: string[]; sayfa: string; kisi: string };
type Secim = { aday: Aday; puan: number };

class HttpHata extends Error {
  constructor(public durum: number, mesaj: string, public govde = "") { super(mesaj); }
}

// Her çalışmanın kendi durumu (aynı anda iki çalışma birbirini bozmasın diye)
class Baglam {
  bitis: number;
  aiModeller: string[] = [...GORSEL_MODELLERI];
  aiKapali = "";
  gorselModeli = "";
  fotoModel = FOTO_MODEL;
  gorselAcik = true;
  hatalar: string[] = [];
  constructor(sureMs: number) { this.bitis = Date.now() + sureMs; }
  kalan(): number { return this.bitis - Date.now(); }
  zaman(ms: number): AbortSignal {
    return AbortSignal.timeout(Math.max(1_000, Math.min(ms, this.kalan() - 2_000)));
  }
  hata(m: string) {
    const k = kisalt(m, 220);
    if (!this.hatalar.includes(k) && this.hatalar.length < 15) this.hatalar.push(k);
  }
}

// ---------- Küçük yardımcılar ----------
const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
export function kisalt(s: string, n: number): string {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}
function mesaj(e: unknown): string {
  if (e instanceof Error) return e.name === "TimeoutError" || e.name === "AbortError" ? "zaman aşımı" : e.message;
  return String(e);
}
function tekil<T>(a: T[]): T[] { return [...new Set(a.filter(Boolean))]; }
function metinAl(v: unknown, n: number): string { return typeof v === "string" ? kisalt(v, n) : ""; }
function esit(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let f = 0;
  for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return f === 0;
}
// İstanbul'da bugünün başlangıcı (Türkiye yıl boyu UTC+3)
export function istanbulGunBasi(simdi = Date.now()): string {
  const d = new Date(simdi + 3 * 3600e3);
  d.setUTCHours(0, 0, 0, 0);
  return new Date(d.getTime() - 3 * 3600e3).toISOString();
}
export function b64Yap(bayt: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bayt.length; i += 0x8000) s += String.fromCharCode(...bayt.subarray(i, i + 0x8000));
  return btoa(s);
}
export function b64Coz(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
// Dosyanın gerçek türünü ilk baytlarından anlar
export function turBul(b: Uint8Array): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}
const uzanti = (tur: string) => tur === "image/png" ? "png" : tur === "image/webp" ? "webp" : "jpg";

// ---------- RSS okuma (ek kütüphane yok) ----------
const VARLIKLAR: Record<string, string> = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
  hellip: "…", ndash: "–", mdash: "—", laquo: "«", raquo: "»", ccedil: "ç", Ccedil: "Ç", ouml: "ö", Ouml: "Ö",
  uuml: "ü", Uuml: "Ü", iacute: "í", eacute: "é", aacute: "á",
};
function varlikCoz(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { const n = parseInt(h, 16); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; })
    .replace(/&#(\d+);/g, (_, d) => { const n = Number(d); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; })
    .replace(/&([a-z]+);/gi, (m, ad) => VARLIKLAR[ad] ?? m);
}
export function temizle(s: string): string {
  const ham = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ");
  return varlikCoz(ham).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function etiket(blok: string, ad: string): string {
  const m = blok.match(new RegExp(`<${ad}(?:\\s[^>]*)?>([\\s\\S]*?)</${ad}>`, "i"));
  return m ? temizle(m[1]) : "";
}
export function rssCoz(xml: string): Haber[] {
  const out: Haber[] = [];
  const ogeler = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  for (const o of ogeler) {
    let link = etiket(o, "link");
    if (!/^https?:\/\//i.test(link)) {
      const m = o.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i) ?? o.match(/<link[^>]*href=["']([^"']+)["']/i);
      link = m ? varlikCoz(m[1]) : (etiket(o, "guid").match(/^https?:\/\/\S+$/i)?.[0] ?? "");
    }
    const baslik = etiket(o, "title");
    const ozet = (etiket(o, "description") || etiket(o, "summary") || etiket(o, "content")).slice(0, 800);
    const t = etiket(o, "pubDate") || etiket(o, "dc:date") || etiket(o, "published") || etiket(o, "updated");
    const d = t ? new Date(t) : null;
    if (baslik && /^https?:\/\//i.test(link)) {
      out.push({ baslik: kisalt(baslik, 300), link: link.trim(), ozet, tarih: d && !isNaN(+d) ? d.toISOString() : null });
    }
  }
  return out;
}
// Akışın karakter kodlamasını (UTF-8, ISO-8859-9 vb.) doğru çözer
export function metneCevir(bayt: Uint8Array, tur: string): string {
  const bas = new TextDecoder("latin1").decode(bayt.subarray(0, 300));
  const kod = (bas.match(/encoding=["']([\w.:-]+)["']/i)?.[1] || tur.match(/charset=["']?([\w.:-]+)/i)?.[1] || "utf-8").toLowerCase();
  try { return new TextDecoder(kod).decode(bayt); } catch { return new TextDecoder("utf-8").decode(bayt); }
}
async function rssOku(c: Baglam, adres: string): Promise<Haber[]> {
  const r = await fetch(adres, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; DispatchBot/1.0)", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
    signal: c.zaman(10_000),
  });
  if (!r.ok) { await r.body?.cancel(); throw new Error(`HTTP ${r.status}`); }
  return rssCoz(metneCevir(new Uint8Array(await r.arrayBuffer()), r.headers.get("content-type") || ""));
}
const normalBaslik = (s: string) => s.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// ---------- Supabase REST ----------
const SB_URL = ortam("SUPABASE_URL").replace(/\/+$/, "");
const SB_KEY = ortam("SUPABASE_SERVICE_ROLE_KEY");
const sbBaslik = (ek: Record<string, string> = {}) => ({ apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", ...ek });

async function sbGet<T = any>(c: Baglam, yol: string): Promise<T> {
  const r = await fetch(`${SB_URL}/rest/v1/${yol}`, { headers: sbBaslik(), signal: c.zaman(15_000) });
  if (!r.ok) throw new HttpHata(r.status, `Veritabanı okuma hatası ${r.status}: ${kisalt(await r.text(), 160)}`);
  return await r.json() as T;
}
async function sbYaz(c: Baglam, yol: string, govde: unknown, tercih: string, yontem = "POST"): Promise<Response> {
  return await fetch(`${SB_URL}/rest/v1/${yol}`, {
    method: yontem, headers: sbBaslik({ Prefer: tercih }), body: JSON.stringify(govde), signal: c.zaman(15_000),
  });
}
async function linkleriIsaretle(c: Baglam, linkler: string[], haberId: number | null) {
  const satirlar = tekil(linkler).map((link) => ({ link, haber_id: haberId }));
  if (!satirlar.length) return;
  const r = await sbYaz(c, "islenen_linkler", satirlar, "return=minimal,resolution=ignore-duplicates");
  if (!r.ok) throw new HttpHata(r.status, `İşlenen link kaydı ${r.status}: ${kisalt(await r.text(), 160)}`);
  await r.body?.cancel();
}
async function islenmisLinkler(c: Baglam, linkler: string[]): Promise<Set<string>> {
  if (!linkler.length) return new Set();
  const liste = linkler.map((l) => `"${l.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`).join(",");
  const satirlar = await sbGet<{ link: string }[]>(c, `islenen_linkler?select=link&link=in.(${encodeURIComponent(liste)})`);
  return new Set(satirlar.map((s) => s.link));
}

// Zamanlayıcının şifresi veritabanında durur (kurulum.sql üretir); bir kez okunup saklanır
let cronAnahtariBellek: { deger: string; zaman: number } | null = null;
async function cronAnahtari(c: Baglam): Promise<string> {
  if (cronAnahtariBellek && Date.now() - cronAnahtariBellek.zaman < 600_000) return cronAnahtariBellek.deger;
  try {
    const s = await sbGet<{ deger: string }[]>(c, "dispatch_ayar?select=deger&ad=eq.cron_anahtari");
    const deger = String(s?.[0]?.deger ?? "").trim();
    cronAnahtariBellek = { deger, zaman: Date.now() };
    return deger;
  } catch { return ""; }
}

// ---------- OpenAI ----------
export function jsonAl(yazi: string): Record<string, any> {
  const a = yazi.indexOf("{"), b = yazi.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("AI JSON döndürmedi");
  const j = JSON.parse(yazi.slice(a, b + 1));
  if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("AI JSON nesne döndürmedi");
  return j;
}
async function oa(c: Baglam, govde: Record<string, unknown>, ms = 45_000): Promise<Record<string, any>> {
  const istek = { model: MODEL, response_format: { type: "json_object" }, ...govde };
  for (let deneme = 0; ; deneme++) {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${ortam("OPENAI_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify(istek), signal: c.zaman(ms),
    });
    if (r.ok) {
      const j = await r.json();
      return jsonAl(String(j?.choices?.[0]?.message?.content ?? ""));
    }
    const govdeMetin = await r.text();
    const gecici = (r.status === 429 && !govdeMetin.includes("insufficient_quota")) || r.status >= 500;
    if (gecici && deneme === 0 && c.kalan() > 20_000) { await bekle(1_500); continue; }
    throw new HttpHata(r.status, `AI hatası ${r.status}: ${hataOzet(govdeMetin)}`, govdeMetin);
  }
}
function hataOzet(govde: string): string {
  try { const j = JSON.parse(govde); return kisalt(j?.error?.message || j?.message || govde, 160); } catch { return kisalt(govde, 160); }
}
// Bir model hatası kalıcı mı? "model": sadece o modeli bırak, "hepsi": AI görseli tamamen kapat, "yok": geçici
export function modelHatasi(durum: number, govde: string): "model" | "hepsi" | "yok" {
  const g = govde.toLowerCase();
  if (g.includes("insufficient_quota") || durum === 401) return "hepsi";
  if (g.includes("content_policy") || g.includes("moderation") || g.includes("safety")) return "yok";
  if (durum === 403 || durum === 404) return "model";
  if (durum === 400 && /model|verif|does not exist|not found|unknown parameter|unsupported|not supported|invalid value/.test(g)) return "model";
  return "yok";
}

// Bir olayın 1+ kaynaktaki haberlerinden tek Dispatch haberi yazar
function aiDuzenle(c: Baglam, grup: Oge[]) {
  const metin = grup.map((h, i) =>
    `--- Kaynak ${i + 1}: ${h.kaynakAd}\nTarih: ${h.tarih ?? "bilinmiyor"}\nBaşlık: ${h.baslik}\nÖzet: ${h.ozet || "(yok)"}`).join("\n\n");
  return oa(c, { max_completion_tokens: 900, messages: [{ role: "system", content: SISTEM }, { role: "user", content: `${grup.length} kaynak:\n\n${metin}` }] });
}

// Yeni haberleri aynı olaya göre gruplar, ajansını tahmin eder, yayınlanmış bir haberle aynıysa onu işaret eder
export function gruplariCoz(j: Record<string, any>, n: number, eskiIdler: Set<number>): Grup[] {
  const kullanildi = new Set<number>();
  const gruplar: Grup[] = [];
  const ham = Array.isArray(j?.gruplar) ? j.gruplar : [];
  for (const g of ham) {
    const og: number[] = (Array.isArray(g?.ogeler) ? g.ogeler : [])
      .map((x: unknown) => Math.round(Number(x)) - 1)
      .filter((i: number) => Number.isInteger(i) && i >= 0 && i < n && !kullanildi.has(i));
    const benzersiz = [...new Set(og)];
    if (!benzersiz.length) continue;
    benzersiz.forEach((i) => kullanildi.add(i));
    const eskiNo = Number(String(g?.eski ?? "").replace(/\D/g, "")) || null;
    const ajansHam = String(g?.ajans ?? "").toLowerCase().trim();
    const ajans = AJANSLAR[ajansHam] ? ajansHam : ajansHam === "yok" ? "yok" : null;
    gruplar.push({ ogeler: benzersiz, eski: eskiNo && eskiIdler.has(eskiNo) ? eskiNo : null, ajans });
  }
  for (let i = 0; i < n; i++) if (!kullanildi.has(i)) gruplar.push({ ogeler: [i], eski: null, ajans: null });
  return gruplar;
}
async function aiGrupla(c: Baglam, yeniler: Oge[], son: SonHaber[]): Promise<Grup[]> {
  if (!yeniler.length) return [];
  const liste = yeniler.map((h, i) => `${i + 1}. [${h.kaynakAd}] ${h.baslik}${h.ozet ? " — " + kisalt(h.ozet, 110) : ""}`).join("\n");
  const eskiler = son.map((e) => `E${e.id}. ${e.manset} — ${kisalt(String(e.metin ?? "").replace(/==/g, ""), 110)}`).join("\n");
  try {
    const j = await oa(c, { max_completion_tokens: 4_000, messages: [{ role: "system", content: GRUPLA }, { role: "user", content: `YENİ:\n${liste}\n\nYAYINLANMIŞ:\n${eskiler || "(yok)"}` }] });
    return gruplariCoz(j, yeniler.length, new Set(son.map((e) => e.id)));
  } catch (e) {
    c.hata(`Gruplama yapılamadı, haberler tek tek işlenecek (${mesaj(e)})`);
    return yeniler.map((_, i) => ({ ogeler: [i], eski: null, ajans: null }));
  }
}

// ---------- Görsel: gerçek fotoğraf (Pixabay) ----------
export function adayYap(h: Record<string, any>): Aday | null {
  const kucuk = String(h?.previewURL ?? ""), web = String(h?.webformatURL ?? ""), buyuk = String(h?.largeImageURL ?? "");
  if (!kucuk && !web && !buyuk) return null;
  // Pixabay CDN adresleri (pixabay.com/get adresleri sık sık 429 verir, CDN vermez)
  const m = kucuk.match(/^(https:\/\/cdn\.pixabay\.com\/.+)_150\.(jpe?g|png)$/i);
  const cdn640 = m ? `${m[1]}_640.${m[2]}` : "", cdn1280 = m ? `${m[1]}_1280.${m[2]}` : "";
  return {
    id: Number(h?.id) || 0, kucuk, secim: cdn640 || web || kucuk,
    buyukler: tekil([cdn1280, buyuk, web, cdn640]), sayfa: String(h?.pageURL ?? ""), kisi: String(h?.user ?? ""),
  };
}
async function pixabayAra(c: Baglam, q: string): Promise<Aday[]> {
  const key = ortam("PIXABAY_API_KEY");
  if (!key || !q) return [];
  const u = `https://pixabay.com/api/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q.slice(0, 95))}&image_type=photo&orientation=horizontal&safesearch=true&per_page=${ADAY_SAYISI}&lang=en`;
  let r = await fetch(u, { signal: c.zaman(10_000) });
  if (r.status === 429 && c.kalan() > 25_000) { await r.body?.cancel(); await bekle(2_000); r = await fetch(u, { signal: c.zaman(10_000) }); }
  if (!r.ok) { const t = await r.text(); throw new Error(`Pixabay arama ${r.status}: ${kisalt(t, 80)}`); }
  const j = await r.json();
  return (Array.isArray(j?.hits) ? j.hits : []).slice(0, ADAY_SAYISI).map(adayYap).filter((a: Aday | null): a is Aday => !!a);
}
async function gorselIndir(c: Baglam, adres: string, ms: number): Promise<{ bayt: Uint8Array; tur: string } | { durum: number }> {
  const r = await fetch(adres, { signal: c.zaman(ms) });
  if (!r.ok) { await r.body?.cancel(); return { durum: r.status }; }
  const bayt = new Uint8Array(await r.arrayBuffer());
  const tur = turBul(bayt);
  return tur ? { bayt, tur } : { durum: 415 };
}
// Adayların küçük hallerini indirip AI'a doğrudan veririz (OpenAI'ın Pixabay'den çekmesine gerek kalmaz)
async function adayGorselleri(c: Baglam, adaylar: Aday[]): Promise<{ aday: Aday; veri: string }[]> {
  const sonuc = await Promise.all(adaylar.map(async (a) => {
    for (const u of tekil([a.secim, a.kucuk])) {
      try {
        const g = await gorselIndir(c, u, 8_000);
        if ("bayt" in g && g.bayt.length < 3_000_000) return { aday: a, veri: `data:${g.tur};base64,${b64Yap(g.bayt)}` };
      } catch { /* bir sonraki boyutu dene */ }
    }
    return null;
  }));
  return sonuc.filter((x): x is { aday: Aday; veri: string } => !!x);
}
async function aiFotoSec(c: Baglam, manset: string, metin: string, liste: { aday: Aday; veri: string }[]): Promise<Secim | null> {
  if (!liste.length) return null;
  const icerik: unknown[] = [{ type: "text", text: `Haber manşeti: ${manset}\nHaber: ${metin.replace(/==/g, "")}\n\nAşağıda numaralı ${liste.length} stok fotoğraf var. Habere EN UYGUN, net ve kaliteli olanı seç. Fotoğraf olayı yanlış temsil etmesin (yanlış ülke, yanlış nesne, alakasız sahne olmasın). İçinde okunur yazı, logo veya tanınabilir bir kişi varsa düşük puan ver. SADECE şu JSON'u döndür: {"no":1,"puan":0}  (puan 0-10: seçtiğin fotoğrafın habere uygunluğu)` }];
  liste.forEach((x, i) => {
    icerik.push({ type: "text", text: `#${i + 1}` });
    icerik.push({ type: "image_url", image_url: { url: x.veri, detail: "low" } });
  });
  const istek = { max_completion_tokens: 60, messages: [{ role: "user", content: icerik }] };
  let j: Record<string, any>;
  try {
    j = await oa(c, { ...istek, model: c.fotoModel });
  } catch (e) {
    // Seçim modeli bu hesapta yoksa haber modeline geç
    if (c.fotoModel !== MODEL && e instanceof HttpHata && modelHatasi(e.durum, e.govde) === "model") {
      c.fotoModel = MODEL;
      j = await oa(c, { ...istek, model: MODEL });
    } else throw e;
  }
  const no = Math.round(Number(j.no)), puan = Number(j.puan);
  if (!(no >= 1 && no <= liste.length)) return null;
  return { aday: liste[no - 1].aday, puan: Number.isFinite(puan) ? Math.max(0, Math.min(10, puan)) : 0 };
}
async function depoyaYukle(c: Baglam, dosya: string, bayt: Uint8Array, tur: string): Promise<string> {
  const r = await fetch(`${SB_URL}/storage/v1/object/gorseller/${dosya}`, {
    method: "POST",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": tur, "x-upsert": "true", "cache-control": "max-age=31536000" },
    body: bayt as unknown as BodyInit, signal: c.zaman(20_000),
  });
  if (!r.ok) throw new Error(`Görsel kaydedilemedi ${r.status}: ${kisalt(await r.text(), 100)}`);
  await r.body?.cancel();
  return `${SB_URL}/storage/v1/object/public/gorseller/${dosya}`;
}
// Seçilen fotoğrafı indirip Supabase "gorseller" klasörüne kaydeder; büyükten küçüğe birkaç adres dener
async function fotoKaydet(c: Baglam, anahtar: string, a: Aday): Promise<string> {
  const notlar: string[] = [];
  for (const u of a.buyukler) {
    for (let d = 0; d < 2; d++) {
      let g: Awaited<ReturnType<typeof gorselIndir>>;
      try { g = await gorselIndir(c, u, 15_000); } catch (e) { notlar.push(mesaj(e)); break; }
      if ("bayt" in g) return await depoyaYukle(c, `${anahtar}-${a.id}.${uzanti(g.tur)}`, g.bayt, g.tur);
      notlar.push(String(g.durum));
      if (g.durum === 429 && d === 0 && c.kalan() > 25_000) { await bekle(1_500); continue; }
      break;
    }
  }
  throw new Error(`Fotoğraf indirilemedi (${notlar.join(", ")})`);
}

// ---------- Görsel: yapay zekâ ----------
// Önce en verimli istek; model bir parametreyi tanımazsa daha sade isteklerle tekrar denenir
export function gorselIstekleri(model: string, prompt: string): Record<string, unknown>[] {
  if (model.startsWith("dall-e")) return [{ model, prompt, size: model === "dall-e-3" ? "1792x1024" : "1024x1024", n: 1 }];
  return [
    { model, prompt, size: "1536x1024", quality: "low", output_format: "jpeg", output_compression: 80, n: 1 },
    { model, prompt, size: "1536x1024", quality: "low", n: 1 },
    { model, prompt, size: "1024x1024", n: 1 },
  ];
}
async function aiGorselBayt(c: Baglam, model: string, prompt: string): Promise<{ bayt: Uint8Array; tur: string }> {
  const istekler = gorselIstekleri(model, prompt);
  let r: Response | null = null;
  for (let i = 0; i < istekler.length; i++) {
    r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${ortam("OPENAI_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify(istekler[i]), signal: c.zaman(75_000),
    });
    if (r.ok) break;
    const t = await r.text();
    const parametreHatasi = r.status === 400 && /parameter|unsupported|not supported|invalid value/i.test(t) && !/does not exist|not found|verif|access/i.test(t);
    if (parametreHatasi && i < istekler.length - 1 && c.kalan() > 35_000) continue;
    throw new HttpHata(r.status, `${model} ${r.status}: ${hataOzet(t)}`, t);
  }
  if (!r || !r.ok) throw new Error(`${model}: istek yapılamadı`);
  const d = (await r.json())?.data?.[0];
  if (d?.b64_json) {
    const bayt = b64Coz(String(d.b64_json));
    const tur = turBul(bayt);
    if (tur) return { bayt, tur };
  } else if (d?.url) {
    const g = await gorselIndir(c, String(d.url), 20_000);
    if ("bayt" in g) return g;
  }
  throw new Error(`${model}: boş görsel döndü`);
}
const gorselPromptu = (manset: string, arama: string) =>
  `Realistic editorial news photograph representing: ${arama || manset}. Natural light, clean composition, photojournalism style. No text, no letters, no logos, no watermarks, no flags, no recognizable real people or faces.`;

async function aiGorselUret(c: Baglam, anahtar: string, manset: string, arama: string): Promise<string> {
  const prompt = gorselPromptu(manset, arama);
  const notlar: string[] = [];
  for (const m of [...c.aiModeller]) {
    if (c.kalan() < 30_000) { notlar.push("süre az kaldı"); break; }
    try {
      const g = await aiGorselBayt(c, m, prompt);
      c.gorselModeli = m;
      return await depoyaYukle(c, `${anahtar}-ai.${uzanti(g.tur)}`, g.bayt, g.tur);
    } catch (e) {
      notlar.push(mesaj(e));
      if (e instanceof HttpHata) {
        const tur = modelHatasi(e.durum, e.govde);
        if (tur === "hepsi") c.aiModeller = [];
        else if (tur === "model") c.aiModeller = c.aiModeller.filter((x) => x !== m);
      }
    }
  }
  if (!c.aiModeller.length && !c.aiKapali) c.aiKapali = notlar.join(" | ");
  throw new Error(`AI görsel üretilemedi: ${notlar.join(" | ")}`);
}

// Görsel sırası: önce gerçek fotoğraf; puanı 7'nin altındaysa AI görsel; o da olmazsa 5+ puanlı gerçek fotoğraf
async function gorselBul(c: Baglam, h: { manset: string; metin: string; arama: string; anahtar: string }) {
  const sonuc = { url: null as string | null, kredi: null as string | null, yol: "yok", tur: "", adaylar: [] as unknown[] };
  if (!c.gorselAcik) { sonuc.yol = "kapalı"; return sonuc; }
  const kayit: { enIyi: Secim | null } = { enIyi: null };

  const gercekFoto = async (): Promise<boolean> => {
    if (!h.arama || c.kalan() < 25_000) return false;
    const adaylar = await pixabayAra(c, h.arama);
    sonuc.adaylar = adaylar.map((a) => ({ id: a.id, kucuk: a.kucuk, sayfa: a.sayfa, kisi: a.kisi }));
    if (!adaylar.length) return false;
    const s = await aiFotoSec(c, h.manset, h.metin, await adayGorselleri(c, adaylar));
    if (!s) return false;
    kayit.enIyi = s;
    if (s.puan < FOTO_MIN_PUAN) return false;
    sonuc.url = await fotoKaydet(c, h.anahtar, s.aday);
    sonuc.kredi = s.aday.kisi ? `Pixabay · ${s.aday.kisi}` : "Pixabay";
    sonuc.yol = `gerçek foto ${s.puan}/10`; sonuc.tur = "gercek";
    return true;
  };
  const aiGorsel = async (): Promise<boolean> => {
    if (!c.aiModeller.length || c.kalan() < 35_000) return false;
    sonuc.url = await aiGorselUret(c, h.anahtar, h.manset, h.arama);
    sonuc.kredi = null; sonuc.yol = `AI görsel (${c.gorselModeli})`; sonuc.tur = "ai";
    return true;
  };

  const sira = Math.random() < AB_ORAN ? [gercekFoto, aiGorsel] : [aiGorsel, gercekFoto];
  for (const adim of sira) {
    try { if (await adim()) return sonuc; } catch (e) { c.hata(`Görsel: ${mesaj(e)}`); }
  }
  const yedek = kayit.enIyi;
  if (yedek && yedek.puan >= FOTO_YEDEK_PUAN && c.kalan() > 15_000) {
    try {
      sonuc.url = await fotoKaydet(c, h.anahtar, yedek.aday);
      sonuc.kredi = yedek.aday.kisi ? `Pixabay · ${yedek.aday.kisi}` : "Pixabay";
      sonuc.yol = `gerçek foto ${yedek.puan}/10 (yedek)`; sonuc.tur = "gercek";
    } catch (e) { c.hata(`Görsel: ${mesaj(e)}`); }
  }
  return sonuc;
}

// ---------- Teşhis: AI görsel modelleri neden çalışmıyor? ----------
async function gorselTeshis(c: Baglam) {
  const rapor: Record<string, unknown> = { surum: SURUM, denenen: [] as unknown[] };
  try {
    const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${ortam("OPENAI_API_KEY")}` }, signal: c.zaman(15_000) });
    const j = r.ok ? await r.json() : null;
    rapor.hesaptaki_gorsel_modelleri = r.ok
      ? (j?.data ?? []).map((m: any) => String(m?.id)).filter((id: string) => /image|dall-e/i.test(id)).sort()
      : `okunamadı ${r.status}: ${hataOzet(await r.text())}`;
  } catch (e) { rapor.hesaptaki_gorsel_modelleri = `okunamadı: ${mesaj(e)}`; }
  const prompt = gorselPromptu("Test", "city street at sunrise");
  for (const m of GORSEL_MODELLERI) {
    if (c.kalan() < 30_000) break;
    try {
      const g = await aiGorselBayt(c, m, prompt);
      (rapor.denenen as unknown[]).push({ model: m, sonuc: `ÇALIŞIYOR (${Math.round(g.bayt.length / 1024)} KB ${g.tur})` });
      break; // ilk çalışan yeter, fazladan ücret ödemeyelim
    } catch (e) {
      (rapor.denenen as unknown[]).push({ model: m, sonuc: mesaj(e) });
    }
  }
  return rapor;
}

// ---------- Ana akış ----------
function yanit(veri: unknown, durum = 200) {
  return new Response(JSON.stringify(veri, null, 2), { status: durum, headers: { "Content-Type": "application/json; charset=utf-8" } });
}

export async function isle(req: Request): Promise<Response> {
  const c = new Baglam(SURE_MS);
  const url = new URL(req.url);
  const beklenen = ortam("HATTI_ANAHTARI");
  const gelen = (req.headers.get("x-hatti-anahtari") || url.searchParams.get("anahtar") || "").trim();
  let yetkili = !!gelen && !!beklenen && esit(gelen, beklenen);
  if (!yetkili && gelen.length >= 16) {
    const cron = await cronAnahtari(c);
    yetkili = cron.length >= 16 && esit(gelen, cron);
  }
  if (!yetkili) {
    // Teşhis: şifreyi göstermez, sadece nerede takıldığını söyler
    return yanit({ hata: "yetkisiz", teshis: {
      secret_bulundu: !!beklenen, secret_uzunluk: beklenen.length,
      header_geldi: req.headers.has("x-hatti-anahtari"), gelen_uzunluk: gelen.length,
      turkce_harf_var: /[^\x20-\x7e]/.test(gelen + beklenen),
    } }, 401);
  }
  if (!ortam("OPENAI_API_KEY") || !SB_URL || !SB_KEY) {
    return yanit({ hata: "eksik ayar", openai: !!ortam("OPENAI_API_KEY"), supabase: !!SB_URL && !!SB_KEY }, 500);
  }
  if (url.searchParams.get("teshis") === "gorsel") return yanit(await gorselTeshis(c));

  const basla = Date.now();
  const deneme = url.searchParams.get("deneme") === "1";
  c.gorselAcik = url.searchParams.get("gorsel") !== "0";
  const limit = Math.min(TUR_BASINA_EN_FAZLA, Math.max(1, Math.round(Number(url.searchParams.get("sinir")) || TUR_BASINA_EN_FAZLA)));
  const rapor = {
    surum: SURUM, deneme, kaynak: 0, bulunan: 0, yeni: 0, grup: 0,
    yayinda: 0, beklemede: 0, fotolu: 0, gercek_foto: 0, ai_gorsel: 0, cok_kaynakli: 0,
    eklenen_kaynak: 0, elenen: 0, atlanan: 0, kota_dolu: 0, tekrar: 0, sure_sn: 0,
    gorsel_ai_durumu: "", hatalar: [] as string[], notlar: [] as string[], ornekler: [] as string[],
  };

  try {
    // 1) Kaynaklar ve RSS (paralel)
    const kaynaklar = await sbGet<{ id: number; ad: string; rss: string }[]>(c, "kaynaklar?aktif=eq.true&rss=not.is.null&select=id,ad,rss&order=id");
    rapor.kaynak = kaynaklar.length;
    const okunan = await Promise.all(kaynaklar.map(async (k) => {
      try { return (await rssOku(c, k.rss)).slice(0, RSS_BASINA); } catch (e) { c.hata(`${k.ad}: RSS okunamadı (${mesaj(e)})`); return [] as Haber[]; }
    }));
    const islenmis = await Promise.all(okunan.map((o) => islenmisLinkler(c, o.map((x) => x.link))));

    // 2) Yeni haberler: işlenmişleri ve aynı turda tekrar edenleri ele, kaynaklar arasında sırayla dağıt
    const linkGoruldu = new Set<string>();
    const baslikIndeks = new Map<string, Oge>();
    const kaynakKuyrugu: Oge[][] = kaynaklar.map(() => []);
    okunan.forEach((ogeler, i) => {
      for (const o of ogeler) {
        rapor.bulunan++;
        if (islenmis[i].has(o.link) || linkGoruldu.has(o.link)) continue;
        linkGoruldu.add(o.link);
        const nb = normalBaslik(o.baslik);
        const ayni = nb ? baslikIndeks.get(nb) : undefined;
        if (ayni) { ayni.ekLinkler.push(o.link); continue; } // aynı haber başka akışta: tek haber sayılır
        const oge: Oge = { ...o, kaynakId: kaynaklar[i].id, kaynakAd: kaynaklar[i].ad, ekLinkler: [] };
        if (nb) baslikIndeks.set(nb, oge);
        kaynakKuyrugu[i].push(oge);
      }
    });
    const yeniler: Oge[] = [];
    for (let sira = 0; sira < RSS_BASINA; sira++) for (const q of kaynakKuyrugu) if (q[sira]) yeniler.push(q[sira]);
    rapor.yeni = yeniler.length;

    if (deneme) {
      rapor.ornekler = yeniler.slice(0, 12).map((y) => `${y.kaynakAd}: ${y.baslik}`);
      return yanit(Object.assign(rapor, { hatalar: c.hatalar, sure_sn: Math.round((Date.now() - basla) / 1000) }));
    }
    if (!yeniler.length) { rapor.notlar.push("Yeni haber yok"); return yanit(Object.assign(rapor, { hatalar: c.hatalar })); }

    // 3) Bugünkü ajans kotaları
    const bugunku = await sbGet<{ ajans: string | null }[]>(c, `haberler?select=ajans&ajans=not.is.null&eklendi=gte.${encodeURIComponent(istanbulGunBasi())}&limit=5000`);
    const sayac: Record<string, number> = {};
    for (const b of bugunku) if (b.ajans) sayac[b.ajans] = (sayac[b.ajans] || 0) + 1;
    const kotaDolu = (a: string) => (sayac[a] || 0) >= (AJANSLAR[a]?.kota ?? 0);
    if (Object.keys(AJANSLAR).every(kotaDolu)) {
      rapor.notlar.push("Bugünkü tüm ajans kotaları dolu, yarın devam");
      return yanit(Object.assign(rapor, { hatalar: c.hatalar }));
    }

    // 4) Gruplama (son 24 saatte yayınlananlarla da karşılaştırılır)
    const gun = new Date(Date.now() - 864e5).toISOString();
    const son = await sbGet<SonHaber[]>(c, `haberler?select=id,manset,metin,kaynaklar_listesi&eklendi=gte.${encodeURIComponent(gun)}&order=eklendi.desc&limit=60`);
    const aday = yeniler.slice(0, GRUPLAMA_EN_FAZLA);
    const gruplar = await aiGrupla(c, aday, son);
    rapor.grup = gruplar.length;
    const tumLinkler = (g: Grup) => g.ogeler.flatMap((i) => [aday[i].link, ...aday[i].ekLinkler]);

    // 4a) Zaten yayınlanmış olaylar: sadece yeni kaynakları o habere ekle (AI'a gitmez)
    for (const g of gruplar.filter((x) => x.eski)) {
      try {
        const e = son.find((x) => x.id === g.eski);
        if (!e) continue;
        const birlesik: Kaynak[] = [...(e.kaynaklar_listesi ?? [])];
        for (const i of g.ogeler) if (!birlesik.some((b) => b.link === aday[i].link)) birlesik.push({ ad: aday[i].kaynakAd, link: aday[i].link });
        const r = await sbYaz(c, `haberler?id=eq.${e.id}`, { kaynaklar_listesi: birlesik }, "return=minimal", "PATCH");
        if (!r.ok) throw new Error(`kaynak eklenemedi ${r.status}`);
        await r.body?.cancel();
        e.kaynaklar_listesi = birlesik;
        await linkleriIsaretle(c, tumLinkler(g), e.id);
        rapor.eklenen_kaynak += g.ogeler.length;
      } catch (e) { c.hata(`Kaynak ekleme: ${mesaj(e)}`); }
    }

    // 4b) Kapsam dışı (ajansı "yok") ve kotası dolu ajansın haberleri: AI'a hiç gitmeden işaretlenir (para harcanmaz)
    const ele = gruplar.filter((g) => !g.eski && g.ajans && (g.ajans === "yok" || kotaDolu(g.ajans)));
    if (ele.length) {
      try {
        await linkleriIsaretle(c, ele.flatMap(tumLinkler), null);
        for (const g of ele) {
          if (g.ajans === "yok") rapor.elenen++;
          else rapor.kota_dolu++;
        }
      } catch (e) { c.hata(`Eleme kaydı: ${mesaj(e)}`); }
    }

    // 5) Kalanları yaz: önce çok kaynaklı olaylar
    const yazilacak = gruplar.filter((g) => !g.eski && !ele.includes(g)).sort((a, b) => b.ogeler.length - a.ogeler.length);
    let islenen = 0;
    for (const g of yazilacak) {
      if (islenen >= limit) break;
      if (c.kalan() < 40_000) { rapor.notlar.push("Süre doldu, kalan haberler bir sonraki çalışmada"); break; }
      islenen++;
      const grup = g.ogeler.map((i) => aday[i]);
      const linkler = tumLinkler(g);
      try {
        const a = await aiDuzenle(c, grup);
        const ajans = String(a.ajans ?? "yok").toLowerCase().trim();
        if (!AJANSLAR[ajans]) { await linkleriIsaretle(c, linkler, null); rapor.atlanan++; continue; }
        if (kotaDolu(ajans)) { await linkleriIsaretle(c, linkler, null); rapor.kota_dolu++; continue; }

        const guven = Math.round(Math.max(0, Math.min(100, Number(a.guven) || 0)));
        const manset = metinAl(a.manset, 80) || kisalt(grup[0].baslik, 80);
        const metin = metinAl(a.metin, 400);
        const uyarilar: string[] = (Array.isArray(a.uyarilar) ? a.uyarilar : []).map((x: unknown) => kisalt(String(x), 80)).filter(Boolean).slice(0, 5);
        if (grup.length === 1 && !uyarilar.includes("tek kaynak")) uyarilar.push("tek kaynak");
        if (a.siyaset === true) uyarilar.unshift("siyaset şüphesi");
        if (ajans === "meridyen" && grup.length < 2) uyarilar.push("tarafsızlık için tek kaynak, onay gerek");
        if (!metin) uyarilar.push("metin boş");
        const beklet = a.siyaset === true || guven < YAYIN_ICIN_MIN_GUVEN || (ajans === "meridyen" && grup.length < 2) || !metin;
        const durum = beklet ? "beklemede" : "yayinda";

        const arama = metinAl(a.gorsel_arama, 90);
        const anahtar = `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const gorsel = await gorselBul(c, { manset, metin, arama, anahtar });
        const tarihler = grup.map((h) => h.tarih).filter((t): t is string => !!t).sort();
        const satir = {
          kaynak_id: grup[0].kaynakId, kaynak_link: grup[0].link,
          kaynaklar_listesi: grup.map((h) => ({ ad: h.kaynakAd, link: h.link })),
          olay_zamani: tarihler[0] ?? null, manset, metin,
          aciklama: metinAl(a.aciklama, 900) || null,
          ajans, kategori: AJANSLAR[ajans].kategori,
          il: metinAl(a.il, 40) || null, ilce: metinAl(a.ilce, 40) || null,
          son_dakika: a.son_dakika === true && durum === "yayinda",
          durum, ai_guven: guven, uyarilar,
          ai_notu: `${AJANSLAR[ajans].ad} · ${MODEL} · ${grup.length} kaynak · Görsel: ${gorsel.yol}`,
          gorsel_arama: arama || null, gorsel_adaylar: gorsel.adaylar, gorsel_tarih: new Date().toISOString(),
          gorsel: gorsel.url, gorsel_kredi: gorsel.kredi, gorsel_turu: gorsel.url ? "temsili" : "yok",
        };
        const r = await sbYaz(c, "haberler", satir, "return=representation");
        if (r.status === 409) { await r.body?.cancel(); await linkleriIsaretle(c, linkler, null); rapor.tekrar++; continue; } // bu haber zaten kayıtlı
        if (!r.ok) throw new Error(`Haber kaydedilemedi ${r.status}: ${kisalt(await r.text(), 160)}`);
        const yeni = (await r.json())?.[0];
        sayac[ajans] = (sayac[ajans] || 0) + 1;
        await linkleriIsaretle(c, linkler, typeof yeni?.id === "number" ? yeni.id : null);
        if (typeof yeni?.id === "number") son.unshift({ id: yeni.id, manset, metin, kaynaklar_listesi: satir.kaynaklar_listesi });
        if (durum === "yayinda") rapor.yayinda++; else rapor.beklemede++;
        if (gorsel.url) rapor.fotolu++;
        if (gorsel.tur === "gercek") rapor.gercek_foto++;
        if (gorsel.tur === "ai") rapor.ai_gorsel++;
        if (grup.length > 1) rapor.cok_kaynakli++;
        if (rapor.ornekler.length < 10) rapor.ornekler.push(`${durum === "yayinda" ? "✓" : "⏸"} ${AJANSLAR[ajans].ad}: ${manset} · ${gorsel.yol}`);
      } catch (e) {
        c.hata(`${kisalt(grup[0].baslik, 40)}: ${mesaj(e)}`);
      }
    }
  } catch (e) {
    c.hata(mesaj(e));
  }
  rapor.gorsel_ai_durumu = c.aiKapali ? `kapalı: ${kisalt(c.aiKapali, 300)}` : c.gorselModeli ? `çalışıyor (${c.gorselModeli})` : "denenmedi";
  rapor.hatalar = c.hatalar;
  rapor.sure_sn = Math.round((Date.now() - basla) / 1000);
  return yanit(rapor);
}

Deno.serve(isle);
