// Dispatch uygulaması: tasarımın kendisi (web/ klasörü) GitHub Pages'te yayınlanır, uygulama onu tam ekran açar.
// Gerçek haberler, CANLI bant ve piyasa sayfanın içinde Supabase'den gelir.
// Telefonun geri tuşu önce açık pencereyi kapatır; dış bağlantılar tarayıcıda açılır.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Image, Animated, Easing, Pressable, StyleSheet, StatusBar, Platform, BackHandler, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const ADRES = 'https://sahbedirhan34-droid.github.io/Projemmmmmm/';
const KENDI = ADRES.replace(/\/+$/, '');

// Açılış: mühür logosu büyüyerek gelir, arkasında ışık nabzı atar, üstünden parlama geçer
const LOGO = require('./assets/logo.png');
const MUHUR_G = require('./assets/muhur.png');   // arka planı şeffaf mühür
const BOY = 160;              // yerel açılış ekranındaki logoyla aynı boy, geçiş fark edilmesin
const MUHUR = BOY * 0.71;     // görseldeki beyaz mühürün çapı

function Acilis() {
  const gir = useRef(new Animated.Value(0)).current;
  const isik = useRef(new Animated.Value(0)).current;
  const parla = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(gir, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
    const nabiz = Animated.loop(Animated.sequence([
      Animated.timing(isik, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(isik, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    const gecis = Animated.loop(Animated.sequence([
      Animated.delay(350),
      Animated.timing(parla, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.timing(parla, { toValue: 0, duration: 0, useNativeDriver: true }),
      Animated.delay(700),
    ]));
    nabiz.start(); gecis.start();
    return () => { nabiz.stop(); gecis.stop(); };
  }, []);

  const olcek = gir.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const halka = isik.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] });
  const halkaS = isik.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.35, 0] });
  const kay = parla.interpolate({ inputRange: [0, 1], outputRange: [-MUHUR, MUHUR] });

  return (
    <View style={s.acilis}>
      <Animated.View style={[s.halka, { opacity: halkaS, transform: [{ scale: halka }] }]} />
      <Animated.View style={{ width: BOY, height: BOY, opacity: gir, transform: [{ scale: olcek }] }}>
        <Image source={MUHUR_G} style={{ position: 'absolute', left: (BOY - MUHUR) / 2, top: (BOY - MUHUR) / 2, width: MUHUR, height: MUHUR }} />
        <View style={s.parlamaKutu} pointerEvents="none">
          <Animated.View style={[s.parlama, { transform: [{ translateX: kay }, { rotate: '20deg' }] }]} />
        </View>
      </Animated.View>
    </View>
  );
}

function Hata({ tekrar }) {
  return (
    <View style={s.hata}>
      <Image source={LOGO} style={{ width: 110, height: 110, borderRadius: 24 }} />
      <Text style={s.hataB}>BAĞLANTI YOK</Text>
      <Text style={s.hataA}>İnternetin gelince Dispatch kendiliğinden açılır.</Text>
      <Pressable style={s.btn} onPress={tekrar}><Text style={s.btnT}>Tekrar dene</Text></Pressable>
    </View>
  );
}

export default function App() {
  const web = useRef(null);
  const acik = useRef(false);   // sayfada açık bir pencere var mı (geri tuşu için)
  const [hazir, setHazir] = useState(false);
  const [sure, setSure] = useState(false);   // açılış animasyonu en az bir tur görünsün
  useEffect(() => { const z = setTimeout(() => setSure(true), 1900); return () => clearTimeout(z); }, []);
  const [hata, setHata] = useState(false);
  const [anahtar, setAnahtar] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const abone = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!acik.current || !web.current) return false;   // açık pencere yoksa uygulamadan çık
      web.current.injectJavaScript('window.dispatchGeri&&window.dispatchGeri();true;');
      return true;
    });
    return () => abone.remove();
  }, []);

  const mesaj = useCallback((e) => {
    try { const v = JSON.parse(e.nativeEvent.data); if (typeof v.acik === 'boolean') acik.current = v.acik; } catch (_) {}
  }, []);

  // Dispatch dışındaki bağlantılar (kaynak siteler vb.) telefonun tarayıcısında açılsın
  const izin = useCallback((istek) => {
    const u = istek.url || '';
    if (u.startsWith(KENDI) || u.startsWith('about:') || u.startsWith('data:') || u.startsWith('blob:')) return true;
    if (istek.isTopFrame === false) return true;
    if (/^(https?|mailto|tel):/i.test(u)) Linking.openURL(u).catch(() => {});
    return false;
  }, []);

  const acilisAcik = (!hazir || !sure) && !hata;
  const tekrar = () => { setHata(false); setHazir(false); setAnahtar((k) => k + 1); };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={acilisAcik ? 'light-content' : 'dark-content'} backgroundColor={acilisAcik ? '#000000' : '#ffffff'} />
      <SafeAreaView style={[s.ekran, acilisAcik && { backgroundColor: '#000000' }]} edges={['top', 'bottom']}>
        {hata ? <Hata tekrar={tekrar} /> : (
          <WebView
            key={anahtar}
            ref={web}
            source={{ uri: ADRES }}
            style={s.web}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            cacheEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            setSupportMultipleWindows={false}
            textZoom={100}
            overScrollMode="never"
            bounces={false}
            applicationNameForUserAgent="DispatchApp/1.0"
            injectedJavaScriptBeforeContentLoaded="window.DISPATCH_APP=true;true;"
            onMessage={mesaj}
            onShouldStartLoadWithRequest={izin}
            onLoadEnd={() => setHazir(true)}
            onError={() => setHata(true)}
            onHttpError={(e) => { if (e.nativeEvent.statusCode >= 500) setHata(true); }}
            onRenderProcessGone={tekrar}
            onContentProcessDidTerminate={tekrar}
          />
        )}
        {acilisAcik ? <View style={StyleSheet.absoluteFill}><Acilis /></View> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#ffffff' },
  web: { flex: 1, backgroundColor: '#ffffff' },
  acilis: { flex: 1, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  halka: { position: 'absolute', width: MUHUR, height: MUHUR, borderRadius: MUHUR / 2, backgroundColor: '#ffffff' },
  parlamaKutu: { position: 'absolute', left: (BOY - MUHUR) / 2 + 4, top: (BOY - MUHUR) / 2 + 4, width: MUHUR - 8, height: MUHUR - 8, borderRadius: (MUHUR - 8) / 2, overflow: 'hidden' },
  parlama: { position: 'absolute', top: -MUHUR * 0.3, left: (MUHUR - 8) / 2 - 14, width: 28, height: MUHUR * 1.6, backgroundColor: 'rgba(255,255,255,0.6)' },
  hata: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#ffffff' },
  hataB: { fontSize: 26, fontWeight: '900', color: '#0b0b0b', marginTop: 22, letterSpacing: 0.5 },
  hataA: { fontSize: 15, color: '#6f6f6f', textAlign: 'center', marginTop: 8, lineHeight: 22 },
  btn: { marginTop: 20, backgroundColor: '#0b0b0b', paddingHorizontal: 24, height: 48, borderRadius: 24, justifyContent: 'center' },
  btnT: { color: '#ffffff', fontWeight: '800', fontSize: 15 },
});
