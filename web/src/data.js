const U={
 denizkaya:{u:'denizkaya',n:'Deniz Kaya',il:'İzmir',ilc:'Karşıyaka',mh:1,p:1414,f:2140,ps:38,acc:94},
 'mert.aydin':{u:'mert.aydin',n:'Mert Aydın',il:'İstanbul',ilc:'Kadıköy',mh:0,p:980,f:312,ps:21,acc:91},
 elifsahin:{u:'elifsahin',n:'Elif Şahin',il:'Adana',ilc:'Seyhan',mh:1,p:1803,f:3020,ps:44,acc:93},
 'can.yilmaz':{u:'can.yilmaz',n:'Can Yılmaz',il:'Ankara',ilc:'Çankaya',mh:1,p:1650,f:2780,ps:41,acc:95}
};
for(const o of Object.values(U))o.c=o.n.split(' ').map(w=>w[0]).join('');
const SRC={
 akce:{k:'akce',n:'Akçe Haber',c:'A',f:'51,7B',d:'Cüzdan: akaryakıt, döviz, altın, kira, maaş, faiz'},
 pusula:{k:'pusula',n:'Pusula Haber',c:'P',f:'38,4B',d:'Günlük hayat: tatiller, sınav takvimi, ulaşım, yeni kurallar'},
 rasat:{k:'rasat',n:'Rasat Haber',c:'R',f:'29,9B',d:'Hava tahmini ve mevsim haberleri'},
 orion:{k:'orion',n:'Orion Haber',c:'O',f:'84,2B',d:'Bilim: uzay, keşifler, sağlık araştırmaları'},
 polaris:{k:'polaris',n:'Polaris Haber',c:'P',f:'46,1B',d:'Teknoloji: telefonlar, uygulamalar, yapay zekâ'},
 meridyen:{k:'meridyen',n:'Meridyen Haber',c:'M',f:'61,3B',d:'Dünya siyaseti: tarafsız ve kaynaklı haberler'}
};
/* Aynı olaydaki paylaşımlar (prototip: ilk haber için 3 örnek, toplam sayı 37 gibi gösterilir) */
const EVS={0:{tag:'#KarşıyakaSuBaskını',n:37,items:[
 {u:'denizkaya',ago:'6 dk',imgs:['p0','p0b']},
 {u:'selin.arslan',ago:'9 dk',imgs:['p0b','p0'],pos:'30% 50%',h:'Balkondan böyle görünüyor',t:"İkinci kattan çektim. Aşağıda insanlar eşyalarını taşıyor, belediye kamyonu suyun içinden geçmeye çalışıyor.\n\nSahil tarafına hiç inmeyin, su diz boyunu geçti."},
 {u:'emre.kocak',ago:'14 dk',imgs:['p0','p0b'],pos:'70% 50%',h:'Arabalar yarıya kadar suda',t:"Sokağın başında park eden arabalar yarıya kadar suyun içinde kaldı. Ekipler şimdi suyu tahliye etmeye başladı.\n\nKarşıyaka iskelesi tarafı açık, oradan dolaşabilirsiniz."}
]}};
const P=[
 {id:0,k:'city',u:'denizkaya',ilc:'Karşıyaka',il:'İzmir',km:'1,2 km',ago:'6 dk',cat:'Sel',lab:'TÜRKİYE',img:'p0',ev:0,v:78,n:46,near:1,
  h:'Sabaha göle uyandılar',
  c:"Karşıyaka'da sabah 06.40'ta su borusu patladı, sahil yolu ==iki yönde kapandı==.",
  t:"Sabah yürüyüşündeydim, saat altıyı kırk geçiyordu. Önce kaldırımın kenarından su sızdığını gördüm; birkaç dakika içinde bütün sahil yolu göle döndü. Banklar yarıya kadar suyun içinde kaldı.\n\nBelediye ekipleri yarım saat içinde geldi, yolu iki yönden kapattılar. Çevredeki birkaç dükkâna su girdi, esnaf kapıların önüne kum torbası diziyor.\n\nBölgeden geçecekseniz arka sokakları kullanın; sahil tarafı en az öğlene kadar kapalı kalacak gibi görünüyor.",
  cap:"Karşıyaka sahilinde sabah saatlerinde su borusu patladı. Sahil yolu iki yönde trafiğe kapandı, ekipler bölgede çalışıyor. Geçecekler için arka sokaklar daha rahat.",x:'#Karşıyaka #SuBaskını',
  hist:[['3 gün önce',"Karşıyaka'da bazı sokaklarda su basıncının düştüğü şikâyetleri başladı."],['Dün 22.10','Belediye, sahil hattındaki ana boruda bakım yapılacağını duyurdu.'],['Bugün 06.40','Ana boru patladı; su kısa sürede sahil yoluna taştı.'],['Bugün 08.15','Sahil yolu iki yönde kapatıldı, onarım başladı.']]},
 {id:1,k:'src',s:'orion',reg:'Dünya',ago:'12 dk',cat:'Dünya',lab:'DÜNYA',img:'p1',srcN:14,hot:1,
  h:'198 ülke aynı masada',
  c:'İklim zirvesinin son gününde ==uzlaşma çıktı==. İmzalar ==bu akşam== atılacak.',
  t:"Kısacası şöyle: iki haftadır süren zirvede ülkeler en çok para konusunda anlaşamıyordu. Gelişmekte olan ülkeler, iklim felaketlerinin faturasını tek başına ödemek istemiyordu.\n\nSon gün masaya gelen yeni taslakla bu ülkeler için ortak bir fon kurulmasında uzlaşıldı. Fonun ne kadar büyük olacağı ve kimin ne kadar ödeyeceği önümüzdeki aylarda netleşecek.\n\nYani bu akşam atılacak imzalar bir başlangıç; asıl zor kısım rakamlar konuşulunca başlayacak.",
  cap:'İklim zirvesinin son gününde ülkeler ortak metinde uzlaştı. Gelişmekte olan ülkeler için yeni bir fon kurulacak.',x:'#İklimZirvesi',
  hist:[['2 hafta önce','Zirve, 198 ülkenin katılımıyla başladı.'],['Geçen hafta','Fon konusunda ülkeler anlaşamadı, görüşmeler uzadı.'],['Dün gece','Yeni taslak metin masaya geldi.'],['Bugün','Ortak metinde uzlaşıldı; imzalar bu akşam atılacak.']]},
 {id:2,k:'city',u:'mert.aydin',ilc:'Kadıköy',il:'İstanbul',ago:'18 dk',cat:'Yangın',lab:'TÜRKİYE',img:'p2',ev:1,v:91,n:132,
  h:"Moda'da çatıdan yükselen duman",
  c:'Bir binanın çatı katında yangın çıktı, itfaiye sokağı kapattı. ==Yaralı yok.==',
  t:"Balkondaydım; karşı sokaktaki binanın çatısından önce ince bir duman çıktı, sonra birden kapkara oldu. Beş dakika içinde itfaiye sireni duyuldu.\n\nSokak tamamen kapatıldı, yan binalardaki insanlar dışarı çıkarıldı. Komşulardan duyduğum kadarıyla çatı katı boştu.\n\nŞu an duman azaldı, ekipler soğutma yapıyor.",
  cap:"Moda'da bir binanın çatı katında yangın çıktı. İtfaiye kısa sürede geldi, sokak kapatıldı, yaralı yok.",x:'#Kadıköy #Yangın',
  hist:[['Bugün 07.55',"Moda'da bir binanın çatı katından duman yükseldiği bildirildi."],['08.05','İtfaiye bölgeye ulaştı, sokak trafiğe kapatıldı.'],['08.40','Yangın kontrol altına alındı. Yaralı yok.']]},
 {id:3,k:'src',s:'akce',reg:'Ekonomi',ago:'25 dk',cat:'Ekonomi',lab:'TÜRKİYE',img:'p3',srcN:11,hot:1,
  h:'Depoyu yarına bırakın',
  c:'Benzine ==bu gece yarısı indirim== geliyor. Motorin için karar bekleniyor.',
  t:"Özetle: son iki haftada petrol fiyatları geriledi ve bu düşüş artık pompaya yansıyor. Benzindeki indirim gece yarısından itibaren geçerli olacak.\n\nMotorin tarafında henüz net bir karar yok; daha küçük bir indirim konuşuluyor.\n\nYani bugün deponuz yarıysa, doldurmak için yarın sabahı beklemek mantıklı görünüyor.",
  cap:'Benzine bu gece yarısından itibaren indirim geliyor. Motorin için de daha küçük bir indirim bekleniyor.',x:'#Akaryakıt',
  hist:[['Kasım sonu','Petrol fiyatlarında düşüş başladı.'],['Dün','Benzinde indirim beklentisi konuşulmaya başlandı.'],['Bugün','İndirimin gece yarısı pompaya yansıyacağı açıklandı.']]},
 {id:4,k:'city',u:'elifsahin',ilc:'Seyhan',il:'Adana',ago:'40 dk',cat:'Kaza',lab:'TÜRKİYE',img:'p4',ev:2,v:64,n:21,
  h:'Köprüde 40 dakika',
  c:"Seyhan'daki köprüde iki araç çarpıştı; ==trafik tek şeride düştü==.",
  t:"İşten dönüyordum, köprünün ortasında iki araç çarpışmış. Polis ve ambulans geldi; görünüşe göre ağır yaralı yok.\n\nTrafik tek şeride düştü, kuyruk köprü girişine kadar uzanıyor. Ben köprüyü 40 dakikada geçebildim.\n\nAkşam saatlerinde bu taraftan geçecekseniz alternatif yolları kullanın.",
  cap:"Seyhan'daki köprüde iki araç çarpıştı. Trafik tek şeride düştü, kuyruk köprü girişine kadar uzanıyor.",x:'#Seyhan #Trafik',
  hist:[['Bugün 17.40','Köprüde iki araç çarpıştı.'],['17.55','Trafik tek şeride düştü, kuyruk köprü girişine uzandı.'],['18.20','Araçlar kaldırılıyor, trafik yavaş yavaş açılıyor.']]},
 {id:5,k:'src',s:'orion',reg:'Bilim',ago:'1 sa',cat:'Bilim',lab:'DÜNYA',img:'p5',srcN:9,
  h:"Mars'a bilet kesildi",
  c:'İnsanlı ilk Mars görevi için ==tarih açıklandı==. Mürettebat ==dört kişiden== oluşacak.',
  t:"Basitçe anlatmak gerekirse: yıllardır konuşulan insanlı Mars görevi artık bir takvime bağlandı. Ajans, roket ve kapsül testlerinin tamamlandığını söylüyor.\n\nMürettebat dört kişiden oluşacak; yolculuk tek yönde yaklaşık yedi ay sürecek. Ekibin kimlerden oluşacağı önümüzdeki yıl açıklanacak.\n\nYani bu artık bir hayal değil, bir plan; ama arada hâlâ çok test var.",
  cap:'Uzay ajansı insanlı ilk Mars görevinin tarihini açıkladı. Mürettebat dört kişiden oluşacak.',x:'#Mars',
  hist:[['Geçen yıl','Ajans, insanlı Mars programını duyurdu.'],['Bu yaz','Roket motorlarının testleri tamamlandı.'],['Bugün','İlk insanlı görevin tarihi açıklandı.']]},
 {id:6,k:'city',vid:'kar',u:'can.yilmaz',ilc:'Kızılay',il:'Ankara',ago:'1 sa',cat:'Hava',lab:'TÜRKİYE',img:'p6',ev:3,v:97,n:288,
  h:'Beklenen an geldi',
  c:"Kızılay'a ==mevsimin ilk karı== düştü. Yağışın ==gece boyunca== sürmesi bekleniyor.",
  t:"Akşamüstü Kızılay'dan geçerken yağmur bir anda kara döndü. On dakika içinde ağaçlar ve banklar beyaza büründü, insanlar durup fotoğraf çekmeye başladı.\n\nŞimdilik yollarda birikme yok ama kaldırımlar kaygan. Gece boyunca yağması bekleniyor; sabah araçla çıkacaksanız erken çıkın.",
  cap:"Kızılay'a mevsimin ilk karı düştü. Yollar şimdilik açık ama kaldırımlar kaygan.",x:'#Ankara #Kar',
  hist:[['Dün','Meteoroloji Ankara için kar uyarısı yaptı.'],['Bugün 15.10',"Kızılay'da kar yağışı başladı."],['Bugün 16.30','Yağışın gece boyunca sürmesi bekleniyor; sürücüler uyarıldı.']]}
];
const EV=[
 {il:'İzmir',l:'Karşıyaka',x:95.5,y:266.4,ago:1,t:'06.40',p:0},
 {il:'İstanbul',l:'Kadıköy',x:191.5,y:103.6,ago:2,t:'07.55',p:2},
 {il:'Adana',l:'Seyhan',x:506,y:360.3,ago:3,t:'17.40',p:4},
 {il:'Ankara',l:'Kızılay',x:382.5,y:172.4,ago:1,t:'15.10',p:6},
 {il:'Kocaeli',l:'İzmit',x:237,y:117.7,ago:3,t:'20.17',h:'Depodaki duman korkuttu',s:'Sanayi bölgesindeki depo yangını söndürüldü.',v:89},
 {il:'Mersin',l:'Mezitli',x:466.5,y:376.4,ago:5,t:'18.03',h:'Dalgalar yolu yuttu',s:'Fırtına sahil yolunu suyla doldurdu.',v:84},
 {il:'Kayseri',l:'Erciyes',x:512.5,y:261.9,ago:9,t:'14.25',h:'Erciyes bir gecede beyaz',s:'Kayak merkezine yoğun kar yağdı.',v:93},
 {il:'Sakarya',l:'Adapazarı',x:260,y:117.1,ago:21,t:'01.51',h:'İki mahalle karanlıkta',s:'Merkezde iki mahalle saatlerce elektriksiz kaldı.',v:88},
 {il:'Bursa',l:'Uludağ',x:196.5,y:160.8,ago:30,t:'17.28',h:'Zirve beyaza büründü',s:"Uludağ'a sezonun ilk karı yağdı.",v:95},
 {il:'Trabzon',l:'Maçka',x:720.5,y:114.5,ago:38,t:'09.22',h:'Köy yolu toprak altında',s:'Heyelan nedeniyle köy yolu kapandı.',v:88},
 {il:'Antalya',l:'Konyaaltı',x:271.5,y:368.7,ago:55,t:'16.03',h:'Denizden yükselen hortum',s:'Denizde oluşan hortum kıyıdan görüntülendi.',v:83},
 {il:'Çanakkale',l:'Merkez',x:60.5,y:157.6,ago:62,t:'09.04',h:'Feribotlar limanda kaldı',s:'Fırtına nedeniyle seferler iptal edildi.',v:90},
 {il:'Erzurum',l:'Palandöken',x:803.5,y:173.7,ago:80,t:'15.28',h:'Eksi 18 derece',s:'Şehir haftanın en soğuk sabahını yaşadı.',v:96},
 {il:'Konya',l:'Selçuklu',x:364,y:304.3,ago:88,t:'07.22',h:'50 metreyi göremediler',s:'Yoğun sis nedeniyle görüş mesafesi 50 metreye düştü.',v:85},
 {il:'Muğla',l:'Bodrum',x:111.5,y:358.4,ago:104,t:'15.10',h:'Tekne koyda kaldı',s:'Gezi teknesi koyda karaya oturdu, yaralı yok.',v:79},
 {il:'Gaziantep',l:'Şahinbey',x:609,y:356.4,ago:128,t:'14.52',h:'Tarihi çarşıda alev',s:'Tarihi çarşıda bir dükkânda yangın çıktı.',v:87},
 {il:'Van',l:'Tuşba',x:909,y:263.8,ago:137,t:'06.29',h:'Göl kıyısı dondu',s:'Van Gölü kıyısında buzlanma görüldü.',v:72},
 {il:'Eskişehir',l:'Odunpazarı',x:266,y:182.1,ago:150,t:'17.38',h:'Porsuk taşmanın eşiğinde',s:'Yağış sonrası Porsuk Çayı yükseldi.',v:76}
];
const TICK=["Antalya'da sağanak sonrası Konyaaltı sahilinde dalga boyu 3 metreye ulaştı, plaj girişleri kapatıldı","Trabzon'da heyelan nedeniyle kapanan köy yolu 14 saat süren çalışmanın ardından yeniden ulaşıma açıldı","Bursa'da Uludağ yoluna kar lastiği zorunluluğu getirildi, zincirsiz araçlar kontrol noktasından geri çevriliyor","Konya'da sabah saatlerinde etkili olan yoğun sis nedeniyle bazı uçak seferleri öğleden sonraya ertelendi","Gaziantep'te tarihi çarşıdaki yangının ardından esnaf dükkânlarını yeniden açmaya başladı","Van Gölü kıyısında başlayan buzlanma nedeniyle sahil yürüyüş yolu geçici olarak kapatıldı","Mersin'de fırtına sonrası balıkçı tekneleri limana döndü, sabah seferleri yarına ertelendi","Kayseri'de Erciyes Kayak Merkezi yoğun kar yağışı sayesinde sezonu bu yıl bir hafta erken açıyor","İzmir'de Kordon boyunca yapılan yeni bisiklet yolu hafta sonundan itibaren kullanıma açılıyor","Yeni nesil hava durumu uydusu yörüngeye yerleştirildi, ilk görüntülerin önümüzdeki ay gelmesi bekleniyor"];
const GF={img:'gz',vid:'gz',date:'7 Aralık',title:'Kameraya bakan gözler',loc:'Gazze, Filistin',
 story:'Bir sokağın köşesinde yan yana duran çocuklar, objektife merakla bakıyor. Günün karesi, haberlerin arkasındaki insanları hatırlatıyor.',
 why:'Tek bir bakış, rakamların ve başlıkların anlatamadığını anlatıyor.',
 src:'Pexels · temsilî görüntü'};
const GFA=[['4 Aralık','p2',"Moda'da zor sabah",'Kadıköy, İstanbul'],['3 Aralık','p0','Sahil göle döndü','Karşıyaka, İzmir'],['2 Aralık','p4','Köprüde akşam','Seyhan, Adana'],['1 Aralık','p3','Pompada kuyruk','İstanbul'],['30 Kasım','p1','Aynı masada','Zirve salonu'],['29 Kasım','p6','İlk kar','Kızılay, Ankara']];
const POLL={q:'İlk kar yağdığında ilk ne yaparsın?',o:['Dışarı çıkıp fotoğraf çekerim','Evden çıkmam','Yolları ve trafiği kontrol ederim','Kardan adam yaparım'],v:[412,288,356,228]};
const ATLAS=[['İstanbul',15754053],['Ankara',5910320],['İzmir',4504185],['Bursa',3263011],['Antalya',2777677]];
const GD={
 gun:{t:"Türkiye'de bugün ne oldu?",d:'5 Aralık 2026 Cumartesi',it:[0,2,3,6,1]},
 hafta:{t:'Bu hafta ne oldu?',d:'29 Kasım – 5 Aralık',it:[0,4,5,1,6]},
 ay:{t:'Aralık ayında neler oldu?',d:'1–5 Aralık',it:[5,3,1,6]}
};
const CATS=['Kaza','Yangın','Hava','Trafik','Su / Elektrik','Sel','Deprem','Yol çalışması','Hayvan','Diğer'];
const FN=['Ayşe','Mehmet','Zeynep','Ali','Fatma','Emre','Selin','Burak','Merve','Oğuz','Ece','Kerem','Derya','Hakan','Gizem','Onur','İrem','Serkan','Buse','Tolga','Elif','Baran','Ceren','Kaan','Melis','Umut','Sena','Arda','Nehir','Yiğit'];
const LN=['Demir','Çelik','Arslan','Koç','Kurt','Öztürk','Doğan','Aksoy','Polat','Erdem','Güneş','Yıldız','Tekin','Bulut','Kaya','Şen','Acar','Uçar','Ekinci','Taş'];

/* Dünyadaki ajans haberleri (prototip örnekleri) */
const AJR={akce:'#e0a72e',pusula:'#2e9e6a',rasat:'#3b8cf0',orion:'#9b6cff',polaris:'#18c8d4',meridyen:'#ff5a3c'};
const AJN={akce:'Akçe Haber',pusula:'Pusula Haber',rasat:'Rasat Haber',orion:'Orion Haber',polaris:'Polaris Haber',meridyen:'Meridyen Haber'};
const WEV=[
 {a:'orion',lat:28.45,lon:-80.6,yer:'Florida, ABD',h:'Ay görevi için son prova tamam',s:'Dört kişilik ekip, fırlatma öncesi son genel provayı başarıyla bitirdi.',ago:'2 sa'},
 {a:'orion',lat:35.68,lon:139.7,yer:'Tokyo, Japonya',h:'Bir dakikada dolan pil',s:'Japon araştırmacılar, telefonu bir dakikada dolduran yeni bir pil tasarımı duyurdu.',ago:'5 sa'},
 {a:'polaris',lat:37.33,lon:-122.03,yer:'Kaliforniya, ABD',h:'Yeni nesil telefon tanıtıldı',s:'Yapay zekâ özellikleriyle öne çıkan yeni model önümüzdeki ay satışa çıkıyor.',ago:'1 sa'},
 {a:'polaris',lat:37.57,lon:126.98,yer:'Seul, Güney Kore',h:'Yapay zekâ çipinde yeni dönem',s:'Yeni çip, aynı işi yarı enerjiyle yapıyor.',ago:'7 sa'},
 {a:'akce',lat:51.51,lon:-0.13,yer:'Londra, Birleşik Krallık',h:'Brent petrol 3 ayın zirvesinde',s:'Petrol fiyatındaki artış, akaryakıta yeni zam beklentisini güçlendirdi.',ago:'40 dk'},
 {a:'akce',lat:40.71,lon:-74.0,yer:'New York, ABD',h:'Borsa güne yükselişle başladı',s:'Teknoloji hisseleri endeksi yukarı taşıdı.',ago:'3 sa'},
 {a:'meridyen',lat:50.85,lon:4.35,yer:'Brüksel, Belçika',h:'Avrupa zirvesinde enerji anlaşması',s:'Üye ülkeler ortak enerji alımında uzlaştı.',ago:'2 sa'},
 {a:'meridyen',lat:-15.79,lon:-47.88,yer:'Brasília, Brezilya',h:'Seçimde ikinci tura kalındı',s:'Resmî sonuçlara göre iki aday ikinci tura kaldı.',ago:'6 sa'},
 {a:'meridyen',lat:-35.28,lon:149.13,yer:'Canberra, Avustralya',h:'Yeni iklim yasası meclisten geçti',s:'Yasa, 2035 hedeflerini yeniden belirliyor.',ago:'9 sa'},
 {a:'rasat',lat:64.15,lon:-21.94,yer:'Reykjavik, İzlanda',h:'Kuzey ışıkları bu gece çok parlak',s:'Güneş fırtınası nedeniyle ışıklar güneye kadar görülebilecek.',ago:'4 sa'}
];
