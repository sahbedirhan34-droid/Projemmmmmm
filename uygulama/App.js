// Dispatch uygulaması: tasarımın kendisi (web/ klasörü) GitHub Pages'te yayınlanır, uygulama onu tam ekran açar.
// Gerçek haberler, CANLI bant ve piyasa sayfanın içinde Supabase'den gelir.
// Telefonun geri tuşu önce açık pencereyi kapatır; dış bağlantılar tarayıcıda açılır.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar, Platform, BackHandler, Linking, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const ADRES = 'https://sahbedirhan34-droid.github.io/Projemmmmmm/';
const KENDI = ADRES.replace(/\/+$/, '');

function Acilis() {
  return (
    <View style={s.acilis}>
      <View style={s.logo}><Text style={s.logoT}>d.</Text></View>
      <ActivityIndicator color="#fff" style={{ marginTop: 28 }} />
    </View>
  );
}

function Hata({ tekrar }) {
  return (
    <View style={s.hata}>
      <View style={[s.logo, { backgroundColor: '#0b0b0b' }]}><Text style={[s.logoT, { color: '#fff' }]}>d.</Text></View>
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

  const tekrar = () => { setHata(false); setHazir(false); setAnahtar((k) => k + 1); };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={s.ekran} edges={['top', 'bottom']}>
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
        {!hazir && !hata ? <View style={StyleSheet.absoluteFill}><Acilis /></View> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#ffffff' },
  web: { flex: 1, backgroundColor: '#ffffff' },
  acilis: { flex: 1, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' },
  logoT: { fontSize: 44, fontWeight: '900', color: '#000000' },
  hata: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#ffffff' },
  hataB: { fontSize: 26, fontWeight: '900', color: '#0b0b0b', marginTop: 22, letterSpacing: 0.5 },
  hataA: { fontSize: 15, color: '#6f6f6f', textAlign: 'center', marginTop: 8, lineHeight: 22 },
  btn: { marginTop: 20, backgroundColor: '#0b0b0b', paddingHorizontal: 24, height: 48, borderRadius: 24, justifyContent: 'center' },
  btnT: { color: '#ffffff', fontWeight: '800', fontSize: 15 },
});
