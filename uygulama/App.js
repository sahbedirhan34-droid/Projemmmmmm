import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, FlatList, RefreshControl, ActivityIndicator, StyleSheet, StatusBar, Pressable, Animated, Easing, Share, Linking, Platform, Image, Modal, ScrollView, AppState } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts, Anton_400Regular } from '@expo-google-fonts/anton';
import { Bitter_800ExtraBold } from '@expo-google-fonts/bitter';

// ---------- Ayarlar ----------
const SB_URL = 'https://iieombudzolvcqdwevur.supabase.co';
const SB_KEY = 'sb_publishable_tjzEtUXDcHNx-LKHtMNHtw_6TUiz9fm'; // herkese açık anahtar
const KAT = { gundem: 'Gündem', yerel: 'Yerel', ekonomi: 'Ekonomi', spor: 'Spor', dunya: 'Dünya', teknoloji: 'Teknoloji', saglik: 'Sağlık', hava: 'Hava', kultur: 'Kültür', trafik: 'Trafik' };
const AYLAR = ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN', 'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'];
const C = { k: '#0b0b0b', g: '#6f6f6f', l: '#ececec', l2: '#f4f4f4', ok: '#1d9bf0' };

async function sb(yol) {
  const r = await fetch(`${SB_URL}/rest/v1/${yol}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!r.ok) throw new Error('Sunucu ' + r.status);
  return r.json();
}
const haberleriGetir = () => sb('haberler?select=id,eklendi,manset,metin,aciklama,kategori,il,ilce,son_dakika,kaynak_link,gorsel,gorsel_kredi,ajans,kaynaklar(ad)&order=eklendi.desc&limit=50');

// ---------- Piyasa (döviz, altın, borsa, bitcoin) ----------
// Sunucu 30 saniyede bir "piyasa" tablosunu günceller; uygulama da 30 saniyede bir okur.
// Tablo boşsa ya da 15 dakikadır güncellenmediyse değerler doğrudan kaynaktan alınır.
const PIYASA_AD = { USD: 'Dolar', EUR: 'Euro', GBP: 'Sterlin', GRAM: 'Gram altın', CEYREK: 'Çeyrek altın', BIST100: 'BIST 100', BTC: 'Bitcoin' };
function bicim(n, ondalik) {
  const [tam, kes] = Math.abs(n).toFixed(ondalik).split('.');
  return (n < 0 ? '-' : '') + tam.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (kes ? ',' + kes : '');
}
function piyasaDeger(p, uzun) {
  if (p.kod === 'BTC') return uzun ? '$' + bicim(p.deger, 0) : '$' + bicim(p.deger / 1000, 1) + 'K';
  if (p.kod === 'GRAM' || p.kod === 'CEYREK' || p.kod === 'BIST100') return bicim(p.deger, uzun ? 2 : 0);
  return bicim(p.deger, uzun ? 4 : 2);
}
const piyasaYuzde = (d) => (d === null || d === undefined || isNaN(d) ? '' : (d > 0 ? '+' : '') + bicim(d, 2) + '%');
const yuzdeRenk = (d) => (d > 0 ? '#0a8f4f' : d < 0 ? '#d23b3b' : C.g);
const saat = (d) => [d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, '0')).join(':');

async function piyasaDogrudan() {
  const out = [];
  try {
    const t = await (await fetch('https://finans.truncgil.com/v4/today.json')).json();
    [['USD', 'USD'], ['EUR', 'EUR'], ['GBP', 'GBP'], ['GRAM', 'GRA'], ['CEYREK', 'CEYREKALTIN'], ['BIST100', 'XU100']].forEach(([kod, k]) => {
      const d = Number(t?.[k]?.Selling);
      if (d > 0) out.push({ kod, ad: PIYASA_AD[kod], deger: d, degisim: Number(t[k].Change) });
    });
  } catch (e) {}
  try {
    const b = await (await fetch('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT')).json();
    const d = Number(b?.lastPrice);
    if (d > 0) out.push({ kod: 'BTC', ad: PIYASA_AD.BTC, deger: d, degisim: Number(b.priceChangePercent) });
  } catch (e) {}
  return out;
}
async function piyasaGetir() {
  let tablo = [];
  try {
    tablo = (await sb('piyasa?select=kod,ad,deger,degisim,guncellendi&order=sira')).map((x) => ({ ...x, deger: Number(x.deger), degisim: x.degisim === null ? null : Number(x.degisim) }));
  } catch (e) {}
  const enYeni = Math.max(0, ...tablo.map((x) => new Date(x.guncellendi).getTime()));
  if (tablo.length && Date.now() - enYeni < 15 * 60000) return tablo;
  const dogrudan = await piyasaDogrudan();
  return dogrudan.length ? dogrudan : tablo;
}

function sure(t) {
  const dk = Math.max(0, Math.round((Date.now() - new Date(t)) / 60000));
  if (dk < 1) return 'şimdi';
  if (dk < 60) return dk + ' dk';
  if (dk < 1440) return Math.round(dk / 60) + ' sa';
  return Math.round(dk / 1440) + ' gün';
}
const buyuk = (s) => (s || '').toLocaleUpperCase('tr');
const duz = (s) => (s || '').replace(/==/g, '');

// ---------- Küçük parçalar ----------
function Vurgulu({ metin, style }) {
  const p = (metin || '').split(/==(.+?)==/g);
  return <Text style={style}>{p.map((x, i) => (i % 2 ? <Text key={i} style={s.mark}>{' ' + x + ' '}</Text> : x))}</Text>;
}

function Muhur({ boy = 22 }) {
  return (
    <View style={{ width: boy, height: boy, borderRadius: boy / 2, backgroundColor: C.k, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' }}>
      <MaterialCommunityIcons name="star-four-points" size={boy * 0.55} color="#fff" />
    </View>
  );
}

function PiyasaOge({ p, onPress }) {
  const onceki = useRef(p.deger);
  const parla = useRef(new Animated.Value(0)).current;
  const [yon, setYon] = useState(0);
  useEffect(() => {
    if (onceki.current === p.deger) return;
    setYon(p.deger > onceki.current ? 1 : -1);
    onceki.current = p.deger;
    parla.setValue(1);
    Animated.timing(parla, { toValue: 0, duration: 1400, useNativeDriver: false }).start();
  }, [p.deger]);
  const arka = parla.interpolate({ inputRange: [0, 1], outputRange: ['rgba(0,0,0,0)', yon > 0 ? 'rgba(10,143,79,0.20)' : 'rgba(210,59,59,0.20)'] });
  return (
    <Pressable onPress={onPress} accessibilityLabel={`${p.ad} ${piyasaDeger(p)} ${piyasaYuzde(p.degisim)}`}>
      <Animated.View style={[s.mkO, { backgroundColor: arka }]}>
        <Text style={s.mkA}>{p.ad}</Text>
        <Text style={s.mkD}>{piyasaDeger(p)}</Text>
        <Text style={[s.mkY, { color: yuzdeRenk(p.degisim) }]}>{piyasaYuzde(p.degisim)}</Text>
      </Animated.View>
    </Pressable>
  );
}

function Piyasa() {
  const [liste, setListe] = useState([]);
  const [zaman, setZaman] = useState(null);
  const [acik, setAcik] = useState(false);
  useEffect(() => {
    let bitti = false;
    const getir = async () => {
      if (AppState.currentState !== 'active') return;
      const l = await piyasaGetir().catch(() => []);
      if (!bitti && l.length) { setListe(l); setZaman(new Date()); }
    };
    getir();
    const t = setInterval(getir, 30000);
    const abone = AppState.addEventListener('change', (d) => { if (d === 'active') getir(); });
    return () => { bitti = true; clearInterval(t); abone.remove(); };
  }, []);
  if (!liste.length) return null;
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.mk} contentContainerStyle={s.mkI}>
        {liste.map((p) => <PiyasaOge key={p.kod} p={p} onPress={() => setAcik(true)} />)}
      </ScrollView>
      <Modal visible={acik} transparent animationType="slide" onRequestClose={() => setAcik(false)}>
        <Pressable style={s.perde} onPress={() => setAcik(false)}>
          <Pressable style={s.sayfa} onPress={() => {}}>
            <View style={s.tutamak} />
            <Text style={s.sayfaB}>PİYASALAR</Text>
            <Text style={s.sayfaA}>{zaman ? `Son güncelleme ${saat(zaman)} · 30 saniyede bir yenilenir` : ''}</Text>
            {liste.map((p) => (
              <View key={p.kod} style={s.mr}>
                <Text style={s.mrA}>{p.ad}</Text>
                <Text style={s.mrD}>{piyasaDeger(p, true)}</Text>
                <Text style={[s.mrY, { color: yuzdeRenk(p.degisim) }]}>{piyasaYuzde(p.degisim)}</Text>
              </View>
            ))}
            <Text style={s.not}>Bilgi amaçlıdır, yatırım tavsiyesi değildir.</Text>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function Baslik({ muhur }) {
  return (
    <View style={s.bas}>
      <View style={s.logo}><Text style={s.logoT}>d.</Text></View>
      <View pointerEvents="none" style={s.wmK}><Text style={s.wm}>dispatch.</Text></View>
      <View style={s.mhr}><Muhur /><Text style={s.mhrN}>{muhur}</Text></View>
    </View>
  );
}

function Tarih() {
  const d = new Date();
  return (
    <View style={s.hero}>
      <Text style={s.heroG}>{String(d.getDate()).padStart(2, '0')}</Text>
      <Text style={s.heroA}>{AYLAR[d.getMonth()]} · BUGÜN DISPATCH'TE</Text>
    </View>
  );
}

function Bant({ basliklar }) {
  const x = useRef(new Animated.Value(0)).current;
  const [gen, setGen] = useState(0);
  useEffect(() => {
    if (!gen) return;
    x.setValue(0);
    const a = Animated.loop(Animated.timing(x, { toValue: -gen, duration: gen * 28, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [gen]);
  if (!basliklar.length) return null;
  const metin = basliklar.join('   •   ') + '   •   ';
  return (
    <View style={s.tk}>
      <View style={s.tkL}><View style={s.tkN} /><Text style={s.tkLT}>CANLI</Text></View>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: x }] }}>
          <Text style={s.tkT} numberOfLines={1} onLayout={(e) => setGen(e.nativeEvent.layout.width)}>{metin}</Text>
          <Text style={s.tkT} numberOfLines={1}>{metin}</Text>
        </Animated.View>
      </View>
    </View>
  );
}

function Yuvarlak({ ad, aktif, onPress, etiket }) {
  return (
    <Pressable onPress={onPress} style={[s.yb, aktif && { backgroundColor: C.k }]} accessibilityLabel={etiket}>
      <Ionicons name={ad} size={20} color={aktif ? '#fff' : C.k} />
    </Pressable>
  );
}

function Kart({ h, muhurKazan }) {
  const [acik, setAcik] = useState(false);
  const [begen, setBegen] = useState(false);
  const [kayit, setKayit] = useState(false);
  const yer = [h.ilce, h.il].filter(Boolean).join(', ');
  const paylas = () => Share.share({ message: `${duz(h.manset)} — ${duz(h.metin)}\n\nDispatch'te oku` });
  return (
    <View style={s.kart}>
      {h.gorsel ? (
        <View style={s.fotoK}>
          <Image source={{ uri: h.gorsel }} style={s.foto} resizeMode="cover" />
          {h.gorsel_kredi ? <Text style={s.kredi}>{h.gorsel_kredi}</Text> : null}
        </View>
      ) : null}
      <View style={s.ust}>
        {h.son_dakika ? <Text style={s.sd}>SON DAKİKA</Text> : null}
        <Text style={s.meta}>{[buyuk(KAT[h.kategori] || h.kategori), yer, sure(h.eklendi)].filter(Boolean).join(' · ')}</Text>
      </View>
      <Text style={s.manset}>{buyuk(h.manset)}</Text>
      <Vurgulu metin={h.metin} style={s.metin} />
      {h.aciklama ? (
        <Pressable onPress={() => setAcik(!acik)}>
          <Text style={s.aciklama} numberOfLines={acik ? undefined : 2}>{h.aciklama}</Text>
          {!acik ? <Text style={s.devam}>devamı</Text> : null}
        </Pressable>
      ) : null}
      <View style={s.acts}>
        <Yuvarlak ad={begen ? 'heart' : 'heart-outline'} aktif={begen} etiket="Beğen" onPress={() => setBegen(!begen)} />
        <Yuvarlak ad={kayit ? 'bookmark' : 'bookmark-outline'} aktif={kayit} etiket="Kaydet" onPress={() => setKayit(!kayit)} />
        <Yuvarlak ad="share-social-outline" etiket="Paylaş" onPress={paylas} />
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => h.kaynak_link && Linking.openURL(h.kaynak_link)}>
          <Text style={s.kaynak}>{h.kaynaklar?.ad || 'Dispatch'}{h.kaynak_link ? ' ↗' : ''}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function AltBant({ sekme, setSekme }) {
  const S = [['home', 'Ana Sayfa'], ['location', 'Konum'], ['plus', ''], ['notifications', 'Bildirim'], ['person', 'Profil']];
  return (
    <View style={s.band}>
      {S.map(([ad, et]) =>
        ad === 'plus' ? (
          <Pressable key={ad} onPress={() => setSekme('paylas')} style={s.arti}><Ionicons name="add" size={28} color="#fff" /></Pressable>
        ) : (
          <Pressable key={ad} onPress={() => setSekme(ad)} style={[s.bb, sekme === ad && { backgroundColor: C.l2 }]}>
            <Ionicons name={sekme === ad ? ad : ad + '-outline'} size={22} color={sekme === ad ? C.k : C.g} />
          </Pressable>
        )
      )}
    </View>
  );
}

function Durum({ ikon, baslik, alt, dugme, onPress }) {
  return (
    <View style={s.orta}>
      <View style={s.durI}><Ionicons name={ikon} size={30} color={C.k} /></View>
      <Text style={s.durumB}>{baslik}</Text>
      {alt ? <Text style={s.bilgi}>{alt}</Text> : null}
      {dugme ? <Pressable style={s.btn} onPress={onPress}><Text style={s.btnT}>{dugme}</Text></Pressable> : null}
    </View>
  );
}

// ---------- Uygulama ----------
export default function App() {
  const [fontlar] = useFonts({ Anton_400Regular, Bitter_800ExtraBold });
  const [haberler, setHaberler] = useState(null);
  const [hata, setHata] = useState(null);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [sekme, setSekme] = useState('home');

  const yukle = useCallback(async (sessiz) => {
    try { const v = await haberleriGetir(); setHaberler(v); setHata(null); } catch (e) { if (!sessiz) setHata(e.message); }
  }, []);
  useEffect(() => { yukle(); }, [yukle]);
  // CANLI bant ve haberler: uygulama açıkken dakikada bir, uygulamaya dönünce hemen yenilenir
  useEffect(() => {
    const t = setInterval(() => { if (AppState.currentState === 'active') yukle(true); }, 60000);
    const abone = AppState.addEventListener('change', (d) => { if (d === 'active') yukle(true); });
    return () => { clearInterval(t); abone.remove(); };
  }, [yukle]);
  const yenile = async () => { setYenileniyor(true); await yukle(); setYenileniyor(false); };

  if (!fontlar) return <View style={[s.ekran, { backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }]}><View style={[s.logo, { width: 90, height: 90, borderRadius: 45, backgroundColor: '#fff' }]}><Text style={{ fontSize: 44, fontWeight: '900', color: '#000' }}>d.</Text></View></View>;

  let icerik;
  if (sekme !== 'home') {
    const bilgi = { location: ['map-outline', 'KONUM', 'Harita ve şehir sıralaması bir sonraki adımda geliyor.'], notifications: ['notifications-outline', 'BİLDİRİMLER', 'Şehrim ve Son dakika bildirimleri yakında.'], person: ['person-outline', 'PROFİL', 'Profil ve mühür geçmişi yakında.'], paylas: ['camera-outline', 'HABER PAYLAŞ', 'Paylaşım ikinci aşamada açılacak.'] }[sekme];
    icerik = <Durum ikon={bilgi[0]} baslik={bilgi[1]} alt={bilgi[2]} dugme="Ana sayfaya dön" onPress={() => setSekme('home')} />;
  } else if (haberler === null && !hata) {
    icerik = <View style={s.orta}><ActivityIndicator color={C.k} /><Text style={s.bilgi}>Haberler yükleniyor…</Text></View>;
  } else if (hata) {
    icerik = <Durum ikon="cloud-offline-outline" baslik="BAĞLANTI YOK" alt="İnternetin gelince haberler kendiliğinden yenilenir." dugme="Tekrar dene" onPress={yenile} />;
  } else {
    icerik = (
      <FlatList
        data={haberler}
        keyExtractor={(h) => String(h.id)}
        renderItem={({ item }) => <Kart h={item} />}
        ListHeaderComponent={<><Tarih /><Bant basliklar={haberler.slice(0, 8).map((h) => duz(h.manset))} /></>}
        ListEmptyComponent={<Durum ikon="location-outline" baslik="BUGÜN SESSİZ" alt="Henüz haber yok. Aşağı çekerek yenile." />}
        refreshControl={<RefreshControl refreshing={yenileniyor} onRefresh={yenile} tintColor={C.k} />}
        contentContainerStyle={{ paddingBottom: 120 }}
      />
    );
  }

  return (
    <View style={s.ekran}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <Baslik muhur={340} />
      {sekme === 'home' ? <Piyasa /> : null}
      <View style={{ flex: 1 }}>{icerik}</View>
      <AltBant sekme={sekme} setSekme={setSekme} />
    </View>
  );
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 44 },
  bas: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, borderBottomWidth: 1, borderColor: C.l, backgroundColor: '#fff' },
  logo: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.k, alignItems: 'center', justifyContent: 'center' },
  logoT: { color: '#fff', fontSize: 15, fontWeight: '900', fontFamily: 'Bitter_800ExtraBold' },
  wmK: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  wm: { fontSize: 22, fontFamily: 'Bitter_800ExtraBold', color: C.k },
  mhr: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.l2, borderRadius: 18, paddingVertical: 5, paddingLeft: 5, paddingRight: 11 },
  mhrN: { fontWeight: '800', fontSize: 14, color: C.k },
  hero: { margin: 14, marginBottom: 0, height: 150, borderRadius: 20, backgroundColor: C.k, padding: 18, justifyContent: 'flex-end' },
  heroG: { fontFamily: 'Anton_400Regular', fontSize: 66, lineHeight: 72, color: '#fff' },
  heroA: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  tk: { flexDirection: 'row', alignItems: 'center', height: 30, marginHorizontal: 14, marginTop: 12, marginBottom: 4, backgroundColor: C.k, borderRadius: 9, overflow: 'hidden', paddingLeft: 4 },
  tkL: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderRadius: 6, paddingHorizontal: 7, height: 22, marginRight: 8 },
  tkN: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.k },
  tkLT: { fontSize: 10, fontWeight: '900', color: C.k },
  tkT: { color: '#fff', fontSize: 13, fontWeight: '700' },
  kart: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 14, borderBottomWidth: 8, borderColor: C.l2 },
  fotoK: { marginBottom: 12, borderRadius: 14, overflow: 'hidden', backgroundColor: C.l2 },
  foto: { width: '100%', aspectRatio: 16 / 9 },
  kredi: { position: 'absolute', right: 8, bottom: 6, fontSize: 10, color: '#fff', backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  mk: { flexGrow: 0, borderBottomWidth: 1, borderColor: C.l, backgroundColor: '#fff' },
  mkI: { paddingHorizontal: 8, paddingVertical: 6, gap: 2 },
  mkO: { flexDirection: 'row', alignItems: 'baseline', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  mkA: { fontSize: 12, fontWeight: '700', color: C.g },
  mkD: { fontSize: 13.5, fontWeight: '900', color: C.k, fontVariant: ['tabular-nums'] },
  mkY: { fontSize: 11.5, fontWeight: '800' },
  perde: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sayfa: { backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, paddingBottom: 34 },
  tutamak: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.l, marginBottom: 12 },
  sayfaB: { fontFamily: 'Anton_400Regular', fontSize: 26, color: C.k },
  sayfaA: { fontSize: 12.5, color: C.g, marginTop: 2, marginBottom: 8 },
  mr: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderColor: C.l2 },
  mrA: { flex: 1, fontSize: 15, fontWeight: '700', color: C.k },
  mrD: { fontSize: 15, fontWeight: '900', color: C.k, marginRight: 12, fontVariant: ['tabular-nums'] },
  mrY: { width: 70, textAlign: 'right', fontSize: 13, fontWeight: '800' },
  not: { fontSize: 11.5, color: C.g, marginTop: 12 },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  sd: { backgroundColor: C.k, color: '#fff', fontSize: 10, fontWeight: '900', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 5, letterSpacing: 0.6, overflow: 'hidden' },
  meta: { fontSize: 12, color: C.g, fontWeight: '700' },
  manset: { fontFamily: 'Anton_400Regular', fontSize: 34, lineHeight: 40, color: C.k, marginTop: 8 },
  metin: { fontSize: 16.5, lineHeight: 26, color: '#111', marginTop: 8 },
  mark: { backgroundColor: C.k, color: '#fff', fontWeight: '700' },
  aciklama: { fontSize: 14.5, lineHeight: 22, color: '#555', marginTop: 10 },
  devam: { fontSize: 13.5, fontWeight: '800', color: C.k, marginTop: 2 },
  acts: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  yb: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.l2, alignItems: 'center', justifyContent: 'center' },
  kaynak: { fontSize: 12, color: '#8a8a8a', fontWeight: '600' },
  band: { position: 'absolute', left: 14, right: 14, bottom: 18, height: 62, borderRadius: 31, backgroundColor: '#fff', borderWidth: 1, borderColor: C.l, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 6, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  bb: { width: 48, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  arti: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.k, alignItems: 'center', justifyContent: 'center' },
  orta: { alignItems: 'center', justifyContent: 'center', padding: 36, marginTop: 40 },
  durI: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.l2, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  durumB: { fontFamily: 'Anton_400Regular', fontSize: 28, color: C.k, textAlign: 'center' },
  bilgi: { fontSize: 14.5, color: C.g, marginTop: 8, textAlign: 'center', lineHeight: 21 },
  btn: { marginTop: 18, backgroundColor: C.k, paddingHorizontal: 22, height: 46, borderRadius: 23, justifyContent: 'center' },
  btnT: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
