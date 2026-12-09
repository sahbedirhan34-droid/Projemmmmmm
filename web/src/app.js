{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hl=s=>esc(s).replace(/==(.+?)==/g,'<mark>$1</mark>');
const plain=s=>String(s).replace(/==/g,'');
const paras=s=>s.split('\n\n').map(x=>`<p style="margin-bottom:12px">${esc(x)}</p>`).join('');
const fmt=n=>n.toLocaleString('tr-TR');
const IMG={};const im=k=>IMG[k]||('media/'+k+'.jpg');
let LS=null;try{LS=window.localStorage;LS.getItem('dsp')}catch(e){LS=null}
const lget=k=>{try{return LS?LS.getItem(k):null}catch(e){return null}},lset=(k,v)=>{try{if(LS)LS.setItem(k,v)}catch(e){}};

const IC={
 like:'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.1" stroke-linejoin="round"><path d="M7 10v10H4V10z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2.3l-1.4 7a2 2 0 0 1-2 1.7H7"/></svg>',
 save:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4-6 4z"/></svg>',
 share:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="17.5" cy="5.5" r="2.8"/><circle cx="6.5" cy="12" r="2.8"/><circle cx="17.5" cy="18.5" r="2.8"/><path d="M9 10.6l6-3.6M9 13.4l6 3.6"/></svg>',
 ear:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.8"/></svg>',
 earS:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.8"/></svg>',
 clock:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 more:'<svg width="20" height="20" viewBox="0 0 24 24" fill="#000"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
 chk:'<svg class="vc" width="16" height="16" viewBox="0 0 24 24" role="img" aria-label="Onaylı muhabir"><path d="M23.3,12.0L23.2,12.4L23.0,12.7L22.6,13.0L22.2,13.3L21.7,13.5L21.3,13.8L21.0,14.0L20.8,14.3L20.8,14.5L20.9,14.9L21.0,15.3L21.3,15.7L21.6,16.1L21.8,16.6L21.9,17.0L21.9,17.4L21.7,17.7L21.4,18.0L21.0,18.1L20.5,18.2L20.0,18.2L19.5,18.2L19.0,18.2L18.7,18.3L18.4,18.4L18.3,18.7L18.2,19.0L18.2,19.5L18.2,20.0L18.2,20.5L18.1,21.0L18.0,21.4L17.7,21.7L17.4,21.9L17.0,21.9L16.6,21.8L16.1,21.6L15.7,21.3L15.3,21.0L14.9,20.9L14.5,20.8L14.3,20.8L14.0,21.0L13.8,21.3L13.5,21.7L13.3,22.2L13.0,22.6L12.7,23.0L12.4,23.2L12.0,23.3L11.6,23.2L11.3,23.0L11.0,22.6L10.7,22.2L10.5,21.7L10.2,21.3L10.0,21.0L9.7,20.8L9.5,20.8L9.1,20.9L8.7,21.0L8.3,21.3L7.9,21.6L7.4,21.8L7.0,21.9L6.6,21.9L6.3,21.7L6.0,21.4L5.9,21.0L5.8,20.5L5.8,20.0L5.8,19.5L5.8,19.0L5.7,18.7L5.6,18.4L5.3,18.3L5.0,18.2L4.5,18.2L4.0,18.2L3.5,18.2L3.0,18.1L2.6,18.0L2.3,17.7L2.1,17.4L2.1,17.0L2.2,16.6L2.4,16.1L2.7,15.7L3.0,15.3L3.1,14.9L3.2,14.5L3.2,14.3L3.0,14.0L2.7,13.8L2.3,13.5L1.8,13.3L1.4,13.0L1.0,12.7L0.8,12.4L0.7,12.0L0.8,11.6L1.0,11.3L1.4,11.0L1.8,10.7L2.3,10.5L2.7,10.2L3.0,10.0L3.2,9.7L3.2,9.5L3.1,9.1L3.0,8.7L2.7,8.3L2.4,7.9L2.2,7.4L2.1,7.0L2.1,6.6L2.3,6.3L2.6,6.0L3.0,5.9L3.5,5.8L4.0,5.8L4.5,5.8L5.0,5.8L5.3,5.7L5.6,5.6L5.7,5.3L5.8,5.0L5.8,4.5L5.8,4.0L5.8,3.5L5.9,3.0L6.0,2.6L6.3,2.3L6.6,2.1L7.0,2.1L7.4,2.2L7.9,2.4L8.3,2.7L8.7,3.0L9.1,3.1L9.5,3.2L9.7,3.2L10.0,3.0L10.2,2.7L10.5,2.3L10.7,1.8L11.0,1.4L11.3,1.0L11.6,0.8L12.0,0.7L12.4,0.8L12.7,1.0L13.0,1.4L13.3,1.8L13.5,2.3L13.8,2.7L14.0,3.0L14.3,3.2L14.5,3.2L14.9,3.1L15.3,3.0L15.7,2.7L16.1,2.4L16.6,2.2L17.0,2.1L17.4,2.1L17.7,2.3L18.0,2.6L18.1,3.0L18.2,3.5L18.2,4.0L18.2,4.5L18.2,5.0L18.3,5.3L18.4,5.6L18.7,5.7L19.0,5.8L19.5,5.8L20.0,5.8L20.5,5.8L21.0,5.9L21.4,6.0L21.7,6.3L21.9,6.6L21.9,7.0L21.8,7.4L21.6,7.9L21.3,8.3L21.0,8.7L20.9,9.1L20.8,9.5L20.8,9.7L21.0,10.0L21.3,10.2L21.7,10.5L22.2,10.7L22.6,11.0L23.0,11.3L23.2,11.6L23.3,12.0Z" fill="#1d9bf0"/><path d="M7.3 12.4l3.1 3.1L16.8 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 mic:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
 micB:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="#000"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
 pinW:'<svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M12 22s-8-7-8-13a8 8 0 0 1 16 0c0 6-8 13-8 13z"/><circle cx="12" cy="9" r="3" fill="#000"/></svg>',
 pinS:'<svg width="13" height="13" viewBox="0 0 24 24" fill="#6f6f6f"><path d="M12 22s-8-7-8-13a8 8 0 0 1 16 0c0 6-8 13-8 13z"/><circle cx="12" cy="9" r="3" fill="#fff"/></svg>',
 plus:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 xw:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 play:'<svg width="22" height="22" viewBox="0 0 24 24" fill="#000"><path d="M7 4.5v15l13-7.5z"/></svg>',
 pause:'<svg width="22" height="22" viewBox="0 0 24 24" fill="#000"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
 rew:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/></svg>',
 vol:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="#fff"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
 mute:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="#fff"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>',
 volS:'<svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M4 9.5h4l5-4v13l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
 zoom:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
 arrow:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 lock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 gear:'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"><path d="M22.2,12.0L22.2,12.3L22.0,12.6L21.8,12.9L21.5,13.2L21.1,13.4L20.7,13.7L20.3,13.9L19.9,14.0L19.6,14.2L19.3,14.4L19.1,14.5L18.9,14.7L18.8,14.9L18.8,15.2L18.8,15.5L18.9,15.8L19.1,16.2L19.2,16.6L19.4,17.0L19.5,17.4L19.5,17.9L19.6,18.3L19.5,18.6L19.4,19.0L19.2,19.2L19.0,19.4L18.6,19.5L18.3,19.6L17.9,19.5L17.4,19.5L17.0,19.4L16.6,19.2L16.2,19.1L15.8,18.9L15.5,18.8L15.2,18.8L14.9,18.8L14.7,18.9L14.5,19.1L14.4,19.3L14.2,19.6L14.0,19.9L13.9,20.3L13.7,20.7L13.4,21.1L13.2,21.5L12.9,21.8L12.6,22.0L12.3,22.2L12.0,22.2L11.7,22.2L11.4,22.0L11.1,21.8L10.8,21.5L10.6,21.1L10.3,20.7L10.1,20.3L10.0,19.9L9.8,19.6L9.6,19.3L9.5,19.1L9.3,18.9L9.1,18.8L8.8,18.8L8.5,18.8L8.2,18.9L7.8,19.1L7.4,19.2L7.0,19.4L6.6,19.5L6.1,19.5L5.7,19.6L5.4,19.5L5.0,19.4L4.8,19.2L4.6,19.0L4.5,18.6L4.4,18.3L4.5,17.9L4.5,17.4L4.6,17.0L4.8,16.6L4.9,16.2L5.1,15.8L5.2,15.5L5.2,15.2L5.2,14.9L5.1,14.7L4.9,14.5L4.7,14.4L4.4,14.2L4.1,14.0L3.7,13.9L3.3,13.7L2.9,13.4L2.5,13.2L2.2,12.9L2.0,12.6L1.8,12.3L1.8,12.0L1.8,11.7L2.0,11.4L2.2,11.1L2.5,10.8L2.9,10.6L3.3,10.3L3.7,10.1L4.1,10.0L4.4,9.8L4.7,9.6L4.9,9.5L5.1,9.3L5.2,9.1L5.2,8.8L5.2,8.5L5.1,8.2L4.9,7.8L4.8,7.4L4.6,7.0L4.5,6.6L4.5,6.1L4.4,5.7L4.5,5.4L4.6,5.0L4.8,4.8L5.0,4.6L5.4,4.5L5.7,4.4L6.1,4.5L6.6,4.5L7.0,4.6L7.4,4.8L7.8,4.9L8.2,5.1L8.5,5.2L8.8,5.2L9.1,5.2L9.3,5.1L9.5,4.9L9.6,4.7L9.8,4.4L10.0,4.1L10.1,3.7L10.3,3.3L10.6,2.9L10.8,2.5L11.1,2.2L11.4,2.0L11.7,1.8L12.0,1.8L12.3,1.8L12.6,2.0L12.9,2.2L13.2,2.5L13.4,2.9L13.7,3.3L13.9,3.7L14.0,4.1L14.2,4.4L14.4,4.7L14.5,4.9L14.7,5.1L14.9,5.2L15.2,5.2L15.5,5.2L15.8,5.1L16.2,4.9L16.6,4.8L17.0,4.6L17.4,4.5L17.9,4.5L18.3,4.4L18.6,4.5L19.0,4.6L19.2,4.8L19.4,5.0L19.5,5.4L19.6,5.7L19.5,6.1L19.5,6.6L19.4,7.0L19.2,7.4L19.1,7.8L18.9,8.2L18.8,8.5L18.8,8.8L18.8,9.1L18.9,9.3L19.1,9.5L19.3,9.6L19.6,9.8L19.9,10.0L20.3,10.1L20.7,10.3L21.1,10.6L21.5,10.8L21.8,11.1L22.0,11.4L22.2,11.7L22.2,12.0Z"/><circle cx="12" cy="12" r="3.3"/></svg>',
 flag:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.3" stroke-linejoin="round"><path d="M5 21V4h11l-2 4 2 4H5"/></svg>',
 hide:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round"><path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.5.8-1.6 2.3-3.2 3.6M6.3 7.7C4.4 9 3.1 10.8 2.5 12c1 1.5 4.5 6 9.5 6 1.5 0 2.9-.4 4.1-1"/></svg>',
 link:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 coin:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.6-.8-1.5-1.2-2.6-1.2-1.6 0-2.7.9-2.7 2s1 1.6 2.8 2c1.8.4 2.8 1 2.8 2.2S13.6 16 12 16c-1.2 0-2.2-.5-2.8-1.3M12 6.5V8M12 16v1.5"/></svg>'
};
const PIN='<svg width="26" height="32" viewBox="0 0 34 42"><path d="M17 41C17 41 2 26 2 16a15 15 0 0 1 30 0c0 10-15 25-15 25z" fill="#000" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16" r="6" fill="#fff"/></svg>';

/* durum */
const ME={u:'bedirhan',n:'Bedirhan',il:'İzmir',ilc:'Karşıyaka',p:340,f:62,ps:12,acc:88,c:'B',img:null,me:1};
let REG=true;
const LOC={il:'İzmir',ilc:'Karşıyaka',on:lget('dsp_loc')==='1'};
const FOL=new Set(['S:orion','U:denizkaya','U:can.yilmaz','S:akce']);
const SEENST=new Set();
let noClick=false;
const app=$('#app'),band=$('#band');

/* toast */
const toastE=$('#toast');let tt=0;
function say(m,ms=1700){toastE.textContent=m;toastE.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastE.classList.remove('on'),ms)}

/* ses (cihazın ücretsiz sesi) */
const TTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;let VOICE=null;
function pickVoice(){if(!TTS)return;try{const vs=speechSynthesis.getVoices().filter(v=>/^tr/i.test(v.lang));VOICE=vs.find(v=>/tolga|erkek|male|cem\b|ahmet|emre/i.test(v.name))||vs[0]||null}catch(e){}}
if(TTS){pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch(e){}}
function speak(text,onend){if(!TTS){if(onend)setTimeout(onend,0);return}let done=false;const f=()=>{if(done)return;done=true;if(onend)onend()};
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='tr-TR';if(VOICE)u.voice=VOICE;u.rate=1;u.pitch=VOICE&&/tolga|erkek|male/i.test(VOICE.name)?1:.82;u.onend=f;u.onerror=f;speechSynthesis.speak(u)}catch(e){f()}}
function stopSpeak(){if(TTS)try{speechSynthesis.cancel()}catch(e){}}

/* hesaplar */
function acc(key){const [t,k]=key.split(':');
 if(t==='S'){const s=SRC[k];return{key,src:1,n:s.n,short:s.n,c:s.c,k:s.k,f:s.f,d:s.d,mh:0,posts:P.filter(p=>p.s===k).map(p=>p.id)}}
 const u=k===ME.u&&REG?ME:U[k];if(!u)return null;return{key,u,n:u.mh?u.n:u.u,short:u.u,c:u.c,mh:u.mh,img:u.img,posts:P.filter(p=>p.u===k).map(p=>p.id)}}
function avHTML(a,cls='av'){return a.src?`<span class="${cls} src aj"><img src="media/aj_${a.k}.jpg" alt=""></span>`:`<span class="${cls}">${a.img?`<img src="${a.img}" alt="">`:esc(a.c||'?')}</span>`}

/* gönderi */
function author(p){
 if(p.k==='src'){const s=SRC[p.s];return{key:'S:'+s.k,name:esc(s.n),av:`<span class="av src aj"><img src="media/aj_${s.k}.jpg" alt=""></span>`,sub:`${p.reg} · ${p.srcN} kaynak · ${p.ago}`,chk:''}}
 const u=U[p.u];const lk=`<span class="lk" data-loc="${p.ev}">${esc(p.ilc)}${u.mh?'':', '+esc(p.il)}</span>`;
 return{key:'U:'+u.u,name:u.mh?esc(u.n):esc(u.u),av:`<span class="av">${esc(u.c)}</span>`,sub:`${u.mh?esc(u.il)+' Muhabiri · ':''}${lk}${p.km?`<span class="km"> · ${p.km}</span>`:''} · ${p.ago}`,chk:u.mh?IC.chk:''}}
const AIB='';
function slides(p){const a=[],city=p.k==='city';
 const ov=`<div class="shd"></div><div class="ovl"><h3 class="mh">${esc(p.h)}</h3><p class="ct">${hl(p.c)}</p><span class="kh">Detay için kaydır →</span></div>`;
 if(p.vid)a.push(`<div class="sl" data-fs="${p.id}"><video src="media/${p.vid}.mp4" poster="media/${p.vid}.jpg" muted loop playsinline preload="none"></video>${ov}<span class="bdg">${IC.volS.replace('#fff','#000').replace('stroke="#fff"','stroke="#000"')}Canlı video</span></div>`);
 else{a.push(`<div class="sl" data-fs="${p.id}"><img src="${im(p.img)}" alt="${esc(plain(p.h))}" loading="lazy" decoding="async">${ov}${city?'<span class="bdg"><i></i>Canlı çekim</span>':AIB}</div>`);
  if(!p.canli)a.push(`<div class="sl" data-fs="${p.id}"><img src="${im(p.img+'b')}" alt="" loading="lazy" decoding="async">${city?'<span class="bdg"><i></i>Canlı çekim</span>':AIB}</div>`)}
 a.push(`<div class="sl blk" data-fs="${p.id}"><div class="bk"><small>${city?'PAYLAŞANIN YORUMU':'AÇIKLAMA'}</small><div class="bt">${paras(p.t)}</div><span class="by">${city?`— @${p.u}, olay yerinden`:`— Dispatch, ${p.srcN} kaynaktan derledi`}</span></div></div>`);
 return a}
function verHTML(p){return `<div class="ver"><div class="vr"><span>Gerçeklik <b class="vv">%${p.v}</b></span><span class="vn">${p.n} yakındaki kişi puanladı</span></div><div class="bar"><div class="vb2" style="width:${p.v}%"></div></div>
 ${p.near&&!p.voted?`<div class="vote"><button class="p" data-vote="${p.id}" data-y="1">Gördüm, doğru</button><button data-vote="${p.id}" data-y="0">Yanlış</button></div>`:''}</div>`}
function capHTML(p){const nm=p.k==='src'?SRC[p.s].n:p.u,w=p.cap.split(' '),sh=w.length>10;
 return `<p class="cap"><b data-acc="${p.k==='src'?'S:'+p.s:'U:'+p.u}">${esc(nm)}</b> <span class="cx">${esc(sh?w.slice(0,10).join(' ')+'…':p.cap)}</span>${sh?` <button class="more" data-capx="${p.id}">devamı</button>`:''} <span class="h">${esc(p.x)}</span></p>`}
function postHTML(p,pre='p'){const A=author(p),sl=slides(p),city=p.k==='city';
 return `<article class="post" id="${pre}${p.id}" data-post="${p.id}">
 <div class="ph"><button data-acc="${A.key}" aria-label="Profil">${A.av}</button><div class="who" data-acc="${A.key}"><b>${A.name}${A.chk}</b><span>${A.sub}</span></div><span class="tg${city?' f':''}">${city?'İDDİA':'AJANS'}</span><button class="mo" data-more="${p.id}" aria-label="Seçenekler">${IC.more}</button></div>
 <div class="media${p.vid?' tall':''}${p.k==='src'?' ai':''}"><div class="trk">${sl.join('')}</div><span class="cnt">1/${sl.length}</span></div>
 <div class="dots">${sl.map((_,j)=>`<i${j?'':' class="on"'}></i>`).join('')}</div>
 <div class="acts"><button class="tx" data-hist="${p.id}">${IC.clock}Geçmiş</button><span class="sp"></span><button class="sv2" data-save="1" aria-label="Kaydet">${IC.save}</button><button data-t="Bağlantı kopyalandı" aria-label="Paylaş">${IC.share}</button></div>
 ${city?verHTML(p):''}
</article>`}

/* Dispatch Originals */
const OHD=(t,x='')=>`<div class="ph"><span class="av org"><img src="media/logo.png" alt=""></span><div class="who"><b>dispatch. <em>Originals</em></b><span>${t}</span></div>${x}</div>`;
function gfHTML(){return `<article class="post" id="o-gf">${OHD('Günün Karesi · '+GF.date,'<button class="lnk" data-arch="1">Arşiv</button>')}<div class="oc"><div class="gfm" data-gf="1">${GF.vid?`<video class="gfv" src="media/${GF.vid}.mp4" poster="media/${GF.img}.jpg" muted loop playsinline autoplay preload="metadata"></video><span class="gfc">● Canlı kare</span>${LOCP(GF.loc)}`:`<img src="media/${GF.img}.jpg" alt="${esc(GF.title)}" loading="lazy">`}<span class="zm">${IC.zoom}</span></div><div class="gfi"><h3>${esc(GF.title)}</h3><div class="gl">${IC.pinS}${esc(GF.loc)}</div><p>${esc(GF.story)}</p><div class="why"><b>Neden seçildi?</b>${esc(GF.why)}</div><small>Kaynak: ${esc(GF.src)}</small></div></div></article>`}
let pollVoted=-1;
function pollHTML(){const tot=POLL.v.reduce((a,b)=>a+b,0)+(pollVoted>=0?1:0);
 return `<article class="post" id="o-poll">${OHD('Günün Anketi')}<div class="poll"><h3>${esc(POLL.q)}</h3><div class="pq">${POLL.o.map((o,i)=>{const v=POLL.v[i]+(pollVoted===i?1:0),pc=Math.round(v/tot*100);return `<button class="pqo${pollVoted===i?' me':''}" data-poll="${i}"${pollVoted>=0?' disabled':''}><i style="width:${pollVoted>=0?pc:0}%"></i><span>${esc(o)}</span>${pollVoted>=0?`<b>%${pc}</b>`:''}</button>`}).join('')}</div><small>${pollVoted>=0?fmt(tot)+' oy · yarın yeni soru':'Oy ver, sonuçları gör'}</small></div></article>`}
function tarihHTML(){return `<article class="post" id="o-tarih">${OHD('Bugün Tarihte')}<div class="oc btd"><div class="dd">5 Aralık</div><div class="yr">1934</div><p>Türk kadınlarına milletvekili seçme ve seçilme hakkı tanındı. Kadınlar ilk kez 8 Şubat 1935 seçimlerinde sandığa gitti ve 18 kadın milletvekili Meclis'e girdi.</p></div></article>`}
function learnHTML(){return `<article class="post" id="o-learn">${OHD('Bir Dakikada Öğren')}<div class="oc lrn"><h3>Su baskınında ilk 3 adım</h3><ol><li><b>1</b><span>Elektrik şalterini ve doğalgaz vanasını kapat.</span></li><li><b>2</b><span>Su basmış alt geçitlere, bodrumlara ve akan suya girme; araçla geçmeye çalışma.</span></li><li><b>3</b><span>Yüksek bir yere çık, acil durumda 112'yi ara.</span></li></ol><small>AFAD'ın sel ve su baskını önerilerinden derlendi.</small></div></article>`}
function atlasHTML(){return `<article class="post" id="o-atlas">${OHD('Atlas · Türkiye haritası')}<div class="oc atl2"><button class="amap" data-amap="1"><img src="media/atlas1.png" alt="Türkiye'de il il cami sayısı haritası" loading="lazy"><span class="zm">${IC.zoom}</span></button><h3>Hangi ilde kaç cami var?</h3><p>Kastamonu'da İzmir'den fazla cami var. En çok İstanbul'da (3.643), en az Tunceli'de (88).</p><small>Kaynak: Diyanet İşleri Başkanlığı, 2026</small></div></article>`}
function promoHTML(){return `<div class="post"><button class="prm" data-share="1"><span class="mc">${IC.micB}</span><span><b>Gördüğünü paylaş, muhabir ol</b><p>Doğru çıkan her haber mühür kazandırır. Şartları tamamlayan başvurur, onaylanan mavi onay alır.</p></span></button></div>`}
function adHTML(n,c,l,big,sub,cta,btn){return `<article class="post"><div class="ph"><span class="av">${c}</span><div class="who"><b>${n}</b><span>${l}</span></div><span class="tg">REKLAM</span></div><div class="adim"><span class="lab">Sponsorlu</span><div class="cup"></div><div class="big">${big}</div><div class="sub">${sub}</div></div><div class="adc"><div><b>${cta}</b><small>${sub}</small></div><button data-t="Reklamverenin sayfası açılıyor">${btn}</button></div></article>`}

/* akış */
const feedE=$('#feed');
const LOCP=l=>`<span class="lp"><span class="lpi"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 22s7-6.6 7-12.2A7 7 0 0 0 5 9.8C5 15.4 12 22 12 22z" fill="#fff"/><circle cx="12" cy="9.6" r="2.6" fill="#000"/></svg></span>${esc(l)}</span>`;
function drawHero(){$('#hero').innerHTML=`${GF.vid?`<video class="gfv" src="media/${GF.vid}.mp4" poster="media/${GF.img}.jpg" muted loop playsinline autoplay></video>`:`<img src="media/${GF.img}.jpg" alt="Günün karesi">`}${LOCP(GF.loc)}<span class="dg"><b>${GF.date.split(' ')[0].padStart(2,'0')}</b><span>${GF.date.split(' ')[1].toLocaleUpperCase('tr')} · GÜNÜN KARESİ</span></span>`;const v=$('#hero video');if(v)v.play().catch(()=>{})}
let ORDER=['p0','p1','p2','p3','poll','p4','promo','p5','tarih','p6','learn','atlas'];
function drawFeed(){const B={gf:gfHTML,poll:pollHTML,tarih:tarihHTML,learn:learnHTML,atlas:atlasHTML,promo:promoHTML,
 ad0:()=>adHTML('Köşe Kahve','KK','Sponsorlu · 1,2 km uzakta','SICAK KAHVE<br>%20 İNDİRİM','Bu hafta tüm şubelerde','İndirimi kullan','Yol tarifi'),
 ad1:()=>adHTML('Yıldız Market','YM','Sponsorlu · Online sipariş','30 DAKİKADA<br>KAPINDA','İlk siparişe ücretsiz teslimat','Sipariş ver','İncele')};
 const order=ORDER;
 feedE.innerHTML=order.map(k=>k[0]==='p'&&k!=='poll'&&k!=='promo'?postHTML(P[+k.slice(1)]):B[k]()).join('<div class="sep"></div>');
 $$('.post[data-post]',feedE).forEach(bindPost)}

/* kaydırma: sayfalar */
function upd(trk){const m=trk.parentElement,k=trk._k||0,n=trk.children.length;const c=$('.cnt',m);if(c)c.textContent=(k+1)+'/'+n;
 const d=m.nextElementSibling;if(d&&d.classList.contains('dots'))$$('i',d).forEach((x,j)=>x.classList.toggle('on',j===k));
 const v=$('video',m);if(v){if(k===0&&m.closest('.post')._vis)v.play().catch(()=>{});else v.pause()}}
function slGo(trk,k,an=true){const n=trk.children.length;k=Math.max(0,Math.min(n-1,k));trk._k=k;trk.classList.toggle('an',an);trk.style.transform=`translateX(${-k*100}%)`;upd(trk)}
function bindTrack(trk){const n=trk.children.length;trk._k=0;if(n<2)return;let x0=0,y0=0,dx=0,t0=0,on=false,lock=0;
 trk.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;on=true;lock=0;x0=e.clientX;y0=e.clientY;dx=0;t0=performance.now();trk.classList.remove('an')});
 trk.addEventListener('pointermove',e=>{if(!on)return;const ddx=e.clientX-x0,ddy=e.clientY-y0;
  if(!lock){if(Math.abs(ddx)>7&&Math.abs(ddx)>Math.abs(ddy)){lock=1;try{trk.setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(ddy)>7){lock=2;on=false;return}else return}
  dx=ddx;const k=trk._k,ed=(k===0&&dx>0)||(k===n-1&&dx<0)?.3:1;trk.style.transform=`translateX(calc(${-k*100}% + ${dx*ed}px))`});
 const end=()=>{if(!on)return;on=false;if(lock!==1)return;noClick=true;setTimeout(()=>noClick=false,60);const W=trk.clientWidth,v=Math.abs(dx)/(performance.now()-t0);slGo(trk,trk._k+((Math.abs(dx)>W*.12||v>.3)?(dx<0?1:-1):0))};
 trk.addEventListener('pointerup',end);trk.addEventListener('pointercancel',end)}
const io=new IntersectionObserver(es=>{for(const e of es){const el=e.target,trk=$('.trk',el),v=$('video',el);el._vis=e.isIntersecting&&e.intersectionRatio>=.5&&!!el.closest('.view.on,.ov.on');
 if(!e.isIntersecting&&trk&&trk._k)slGo(trk,0,false);
 if(v){if(el._vis&&(!trk||!trk._k)){v.preload='auto';v.play().catch(()=>{})}else v.pause()}}},{threshold:[0,.5,1]});
function bindPost(el){const t=$('.trk',el);if(t)bindTrack(t);io.observe(el)}
function recheckVideos(){$$('.post[data-post]').forEach(el=>{const v=$('video',el);if(!v)return;const r=el.getBoundingClientRect(),vis=!!el.closest('.view.on,.ov.on')&&r.top<innerHeight*.7&&r.bottom>innerHeight*.3;el._vis=vis;const trk=$('.trk',el);if(vis&&(!trk||!trk._k))v.play().catch(()=>{});else v.pause()})}

/* çift dokunuş beğeni */
let tapT0=0,tapI='',tapTm=0,fsT0=0,fsTm=0;
/* tam ekranda çift dokunuş: haberi beğen */
function fsLike(e){const r=fsSc.getBoundingClientRect(),h=document.createElement('div');h.className='blike';h.style.left=(e.clientX-r.left)+'px';h.style.top=(e.clientY-r.top)+'px';h.style.setProperty('--r',(Math.random()*24-12)+'deg');
 h.innerHTML='<svg viewBox="0 0 24 24" width="96" height="96" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"><path d="M7 10v10H4V10z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2.3l-1.4 7a2 2 0 0 1-2 1.7H7"/></svg>';fsSc.appendChild(h);setTimeout(()=>h.remove(),900);
 if(fsPost!==null){const post=$(`.post[data-post="${fsPost}"]`);if(post){const u=$('[data-th=u]',post),d=$('[data-th=d]',post);d.classList.remove('on','pop');u.classList.add('on')}}}
function bigLike(post,e){const m=$('.media',post),r=m.getBoundingClientRect(),h=document.createElement('div');h.className='blike';h.style.left=(e.clientX-r.left)+'px';h.style.top=(e.clientY-r.top)+'px';h.style.setProperty('--r',(Math.random()*24-12)+'deg');
 h.innerHTML='<svg viewBox="0 0 24 24" width="96" height="96" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"><path d="M7 10v10H4V10z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2.3l-1.4 7a2 2 0 0 1-2 1.7H7"/></svg>';m.appendChild(h);setTimeout(()=>h.remove(),900);
 const u=$('[data-th=u]',post),d=$('[data-th=d]',post);d.classList.remove('on','pop');u.classList.remove('pop');u.classList.add('on');void u.offsetWidth;u.classList.add('pop')}

/* üst ve alt barlar */
function showBars(){$$('.hd,.kh2').forEach(h=>h.classList.remove('hid'));band.classList.remove('hid')}
function bindHide(view,hdr){let lastY=0,up=0;view.addEventListener('scroll',()=>{const y=view.scrollTop,dy=y-lastY;if(Math.abs(dy)<4)return;lastY=y;
 if(y<60){up=0;showBars();return}
 if(dy>0){up=0;if(hdr)hdr.classList.add('hid')}else{up-=dy;if(up>24)showBars()}},{passive:true})}

/* sekmeler */
const VIEWS={home:$('#v-home'),kesfet:$('#v-kesfet'),sehir:$('#v-sehir'),bildirim:$('#v-bildirim'),prof:$('#v-prof')};let CUR='home';
function kshow(){const f=document.getElementById('glf');if(!f)return;const go=()=>{try{f.contentWindow.__kreset();f.style.opacity=1;return true}catch(e){return false}};f.style.opacity=0;requestAnimationFrame(()=>{if(!go()){const t=setInterval(()=>{if(go())clearInterval(t)},80)}})}
function tab(v){if(v==='sehir'&&CUR!=='sehir')setTimeout(kshow,0);if(CUR==='sehir'&&v!=='sehir'&&GLB){GLB.stop();GLB.reset();VIEWS.sehir.scrollTop=0}if(v==='sehir'&&GLB&&CUR!=='sehir'){GLB.reset();GLB.start()}if(v==='bildirim')$('[data-tab="bildirim"]')?.classList.remove('dot');if(v===CUR){VIEWS[v].scrollTo({top:0,behavior:'smooth'});showBars();return}
 VIEWS[CUR].classList.remove('on');CUR=v;VIEWS[v].classList.add('on');$$('#band [data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===v));showBars();
 if(v==='kesfet')drawGrid();if(v==='sehir')initSehir();if(v==='prof')drawMe();if(v==='bildirim')drawBil();setTimeout(recheckVideos,60)}
function jumpTo(id){const el=document.getElementById('p'+id);if(!el)return;closeOverlays();if(CUR!=='home')tab('home');VIEWS.home.scrollTop=el.offsetTop-64;showBars()}
function closeOverlays(){$$('.ov.on').forEach(o=>o.classList.remove('on'));setTimeout(recheckVideos,60)}

/* hikâyeler */
function drawStories(){let h=`<button class="sto" data-share="1" aria-label="Haber paylaş"><span class="ring me"><i>${IC.plus}</i></span><span class="l">Sen</span></button>
 <button class="sto" data-gd="gun"><span class="ring gd${SEENST.has('gd')?' seen':''}"><i><img src="media/logo.png" alt=""></i><span class="au">${IC.earS}</span></span><span class="l">Gündem</span></button>`;
 const s=$('#stories');if(s)s.innerHTML=h}

/* kayan haber */
const tkt=$('#tkt'),tkv=$('#tkv');tkt.innerHTML=(TICK.map(s=>`<span>${esc(s)}</span><em>•</em>`).join('')).repeat(2);
const TKD=window.devicePixelRatio||1;let tkX=0,tkW=0,tkDrag=false,tkLast=0,tkPx=0,tkOn=true;
function tkLoop(t){const dt=tkLast?Math.min(64,t-tkLast):0;tkLast=t;if(tkOn&&CUR==='home'){if(!tkW)tkW=tkt.scrollWidth/2;if(!tkDrag)tkX-=55*dt/1000;if(tkW){while(tkX<=-tkW)tkX+=tkW;while(tkX>0)tkX-=tkW}tkt.style.transform=`translate3d(${(Math.round(tkX*TKD)/TKD)}px,0,0)`}requestAnimationFrame(tkLoop)}
requestAnimationFrame(tkLoop);
new IntersectionObserver(es=>{tkOn=es[0].isIntersecting}).observe($('#tk'));
tkv.addEventListener('pointerdown',e=>{tkDrag=true;tkPx=e.clientX;tkv.classList.add('drag');try{tkv.setPointerCapture(e.pointerId)}catch(_){}});
tkv.addEventListener('pointermove',e=>{if(!tkDrag)return;tkX+=e.clientX-tkPx;tkPx=e.clientX});
const tkUp=()=>{tkDrag=false;tkv.classList.remove('drag')};tkv.addEventListener('pointerup',tkUp);tkv.addEventListener('pointercancel',tkUp);

/* konum */
function drawLoc(){document.body.classList.toggle('locon',LOC.on);$('#loccard').innerHTML=lget('dsp_loc')!==null?'':`<div class="lc"><span class="ic">${IC.pinW}</span><div><b>Yakınındaki olayları önce göster</b><p>Dispatch konumunu kullanarak çevrende olanları akışın en üstüne koyar. Yakınında haber yoksa en çok konuşulanları gösterir.</p><div class="bt"><button class="k" data-locok="1">Konumu aç</button><button data-locno="1">Şimdi değil</button></div></div></div>`}

/* tam ekran */
const fsE=$('#fs'),fsSc=$('#fs-sc');let fsN=0,fsK=0,fsTr=null,fsPost=null;
function fsGo(k,an=true){fsK=Math.max(0,Math.min(fsN-1,k));fsTr.classList.toggle('an',an);fsTr.style.transform=`translateX(${-fsK*100}%)`;$('#fs-c').textContent=fsN>1?(fsK+1)+' / '+fsN:'';$$('video',fsTr).forEach((v,j)=>{const s=v.closest('.fs-sl');if([...fsTr.children].indexOf(s)===fsK)v.play().catch(()=>{});else v.pause()})}
function openFsItems(items,k,top,bottom,post){fsPost=post;fsN=items.length;fsSc.innerHTML=`<div class="fs-tr">${items.map(h=>`<div class="fs-sl">${h}</div>`).join('')}</div>`;fsTr=fsSc.firstChild;$('#fs-b').innerHTML=bottom||'';fsE.classList.remove('uioff');fsE.classList.add('on');fsGo(k,false);$$('.post video').forEach(v=>v.pause())}
let EVQ=null;
function openEv(pid,i,dir){const E=EVS[pid],x=E.items[i],p=P[pid];EVQ={pid,i};const pos=x.pos?` style="object-position:${x.pos}"`:'';
 const it=x.imgs.map(m=>`<img src="media/${m}.jpg" alt=""${pos}>`);it.push(`<div class="bk"><small>PAYLAŞANIN YORUMU</small><div class="bt">${paras(x.t||p.t)}</div></div>`);
 const left=E.n-1-i;
 openFsItems(it,0,'',`<small>@${esc(x.u)} · ${esc(x.ago)} · ${esc(p.ilc+', '+p.il)}</small><b>${esc(x.h||p.h)}</b>${left>0?`<span class="evh"><i>↑</i> Yukarı kaydır · ${left} paylaşım daha</span>`:''}`,pid);
 let c=$('#evc');if(!c){c=document.createElement('span');c.id='evc';fsE.appendChild(c)}c.innerHTML=`<b>${i+1}</b><span>/ ${E.n}</span><small>${esc(E.tag)}</small>`;
 if(dir){fsSc.classList.remove('evup','evdn');void fsSc.offsetWidth;fsSc.classList.add(dir>0?'evup':'evdn')}}
function openFs(pid,k){if(EVS[pid]){openEv(pid,0,0);if(k)fsGo(k,false);return}const p=P[pid],city=p.k==='city';const it=[];
 if(p.vid)it.push(`<video src="media/${p.vid}.mp4" poster="media/${p.vid}.jpg" muted loop playsinline autoplay preload="auto"></video>`);else{it.push(`<img src="${im(p.img)}" alt="">`);if(!p.canli)it.push(`<img src="${im(p.img+'b')}" alt="">`)}
 it.push(`<div class="bk"><small>${city?'PAYLAŞANIN YORUMU':'AÇIKLAMA'}</small><div class="bt">${paras(p.t)}</div></div>`);
 openFsItems(it,k,'',`<small>${city?esc(p.ilc+', '+p.il):esc(p.reg)}</small><b>${esc(p.h)}</b>`,pid)}
function closeFs(){EVQ=null;$('#evc')?.remove();fsSc.classList.remove('evup','evdn');$$('video',fsSc).forEach(v=>v.pause());if(fsPost!==null){$$(`.post[data-post="${fsPost}"] .trk`).forEach(t=>slGo(t,fsK,false))}fsE.classList.remove('on');fsSc.innerHTML='';fsPost=null;setTimeout(recheckVideos,50)}
{let sx=0,sy=0,dx=0,dy=0,drag=false,t0=0;
 fsSc.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX;sy=e.clientY;dx=dy=0;t0=performance.now();try{fsSc.setPointerCapture(e.pointerId)}catch(_){}if(fsTr)fsTr.classList.remove('an')});
 fsSc.addEventListener('pointermove',e=>{if(!drag||!fsTr)return;dx=e.clientX-sx;dy=e.clientY-sy;if(Math.abs(dx)>Math.abs(dy)){const ed=(fsK===0&&dx>0)||(fsK===fsN-1&&dx<0)?.35:1;fsTr.style.transform=`translateX(calc(${-fsK*100}% + ${dx*ed}px))`}else if(dy>0||EVQ){fsTr.style.transform=`translateX(${-fsK*100}%) translateY(${dy*.6}px)`}});
 fsSc.addEventListener('pointerup',e=>{if(!drag)return;drag=false;const W=fsSc.clientWidth,v=Math.abs(dx)/(performance.now()-t0);
  if(Math.abs(dx)<8&&Math.abs(dy)<8){fsGo(fsK);const now=Date.now();
   if(now-fsT0<320){clearTimeout(fsTm);fsT0=0;fsLike(e);return}
   fsT0=now;clearTimeout(fsTm);fsTm=setTimeout(()=>fsE.classList.toggle('uioff'),300);return}
  if(EVQ&&dy<-90&&Math.abs(dx)<80){const E=EVS[EVQ.pid];if(EVQ.i<E.items.length-1)openEv(EVQ.pid,EVQ.i+1,1);else{fsGo(fsK);say('Prototipte 3 örnek var; gerçekte '+(E.n-E.items.length)+' paylaşım daha gelir',2200)}return}
  if(EVQ&&dy>110&&Math.abs(dx)<70&&EVQ.i>0){openEv(EVQ.pid,EVQ.i-1,-1);return}
  if(dy>110&&Math.abs(dx)<70){closeFs();return}
  if(Math.abs(dx)>Math.abs(dy)&&(Math.abs(dx)>W*.12||v>.3))fsGo(fsK+(dx<0?1:-1));else fsGo(fsK)});
 fsSc.addEventListener('pointercancel',()=>{drag=false;if(fsTr)fsGo(fsK)})}

/* iki parmakla yakınlaştırma */
{let pz=null,bg=null,src=null,s0=0,m0=null;
 const mid=t=>({x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2}),dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 app.addEventListener('touchstart',e=>{if(e.touches.length!==2||pz)return;const m=e.target.closest('.post .media');if(!m)return;e.preventDefault();src=m;const r=m.getBoundingClientRect(),a=app.getBoundingClientRect();
  pz=m.cloneNode(true);pz.classList.add('pz');Object.assign(pz.style,{left:(r.left-a.left)+'px',top:(r.top-a.top)+'px',width:r.width+'px',height:r.height+'px',margin:0});
  s0=dist(e.touches);m0=mid(e.touches);pz.style.transformOrigin=(m0.x-r.left)+'px '+(m0.y-r.top)+'px';bg=document.createElement('div');bg.className='pzbg';app.append(bg,pz);requestAnimationFrame(()=>bg.classList.add('on'));m.style.visibility='hidden';noClick=true},{passive:false});
 app.addEventListener('touchmove',e=>{if(!pz)return;e.preventDefault();if(e.touches.length<2)return;const m=mid(e.touches),sc=Math.max(1,Math.min(4,dist(e.touches)/s0));pz.style.transform=`translate(${m.x-m0.x}px,${m.y-m0.y}px) scale(${sc})`},{passive:false});
 const end=e=>{if(!pz||e.touches.length>=2)return;const p=pz,b=bg,s=src;pz=null;p.style.transition='transform .25s cubic-bezier(.2,.9,.3,1)';p.style.transform='none';b.classList.remove('on');setTimeout(()=>{p.remove();b.remove();s.style.visibility=''},260);setTimeout(()=>noClick=false,350)};
 app.addEventListener('touchend',end);app.addEventListener('touchcancel',end)}

/* alt sayfa (sheet) */
const sheetE=$('#sheet'),dimE=$('#dim');let sheetOnClose=null;
function openSheet(html,onClose){sheetE.innerHTML='<div class="gr"></div>'+html;sheetE.scrollTop=0;dimE.classList.add('on');sheetE.classList.add('on');sheetOnClose=onClose||null}
function closeSheet(){dimE.classList.remove('on');sheetE.classList.remove('on');const f=sheetOnClose;sheetOnClose=null;if(f)f()}
dimE.addEventListener('click',closeSheet);

/* haberin geçmişi */
function histSheet(pid){const p=P[pid],a=p.hist;openSheet(`<h3>Haberin Geçmişi</h3><p class="sub">${esc(p.h)} · olayın başından bugüne</p><div class="tl">${a.map((x,i)=>`<div class="tli${i===a.length-1?' now':''}"><b>${esc(x[0])}${i===a.length-1?'<span class="nw">SON GELİŞME</span>':''}</b><p>${esc(x[1])}</p></div>`).join('')}</div><p class="srcs">Bu dosya aynı olayla ilgili yeni haberler geldikçe kendiliğinden güncellenir. ${p.k==='src'?p.srcN+' kaynak karşılaştırıldı.':'Okur paylaşımları ve resmî açıklamalar birleştirildi.'}</p>`)}

/* sesli dinleme */
let listenBtn=null;
function listen(b,pid){if(listenBtn===b){stopSpeak();resetListen();return}resetListen();const p=P[pid];listenBtn=b;b.classList.add('on');$('span',b).textContent='Durdur';
 if(!TTS){say('Bu cihazda sesli okuma yok');resetListen();return}
 speak(`${plain(p.h)}. ${plain(p.c)} ${p.t.replace(/\n+/g,' ')}`,()=>{if(listenBtn===b)resetListen()})}
function resetListen(){if(listenBtn){listenBtn.classList.remove('on');$('span',listenBtn).textContent='Dinle'}listenBtn=null}

/* menü, şikâyet, kurallar */
function moreSheet(pid){const p=P[pid];openSheet(`<h3>${esc(p.h)}</h3><p class="sub">Bu gönderi için</p><div style="margin-top:8px"><button class="op" data-report="${pid}">${IC.flag}Şikâyet et</button><button class="op" data-hideacc="${p.k==='src'?'S:'+p.s:'U:'+p.u}">${IC.hide}Bu hesabı daha az göster</button><button class="op" data-t="Bağlantı kopyalandı">${IC.link}Bağlantıyı kopyala</button></div>`)}
function reportSheet(){openSheet(`<h3>Neden şikâyet ediyorsun?</h3><p class="sub">Şikâyetler önce yapay zekâ ile taranır, son kararı ekibimiz verir.</p><div style="margin-top:8px">${['Yanlış veya uydurma bilgi','Nefret söylemi','Taciz veya hakaret','Kişisel bilgi paylaşılmış','Spam veya reklam','Siyasi içerik'].map(r=>`<button class="op" data-rep2="1">${r}</button>`).join('')}</div>`)}
const RULES=['Nefret söylemi, ayrımcılık ve hakaret yok.','Taciz, tehdit ve zorbalık yok.','Başkasının yüzü, plakası, adresi gibi kişisel bilgileri paylaşma.','Gördüğünü anlat; uydurma ve yanıltıcı içerik yok.','Ağır yaralı veya şiddet görüntüsü paylaşma.','Siyasi gönderileri şimdilik yalnızca onaylı muhabirler paylaşabilir.'];
function rulesSheet(){openSheet(`<h3>Topluluk kuralları</h3><p class="sub">Kurallara uymayan gönderiler yayınlanmaz; tekrarında hesap kapanır.</p><div class="tl" style="padding-left:0">${RULES.map((r,i)=>`<p style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--l);font-size:14.5px"><b style="width:20px">${i+1}</b>${r}</p>`).join('')}</div><button class="bb" data-close-sheet="1">Anladım</button>`)}

/* bağış */
let donAmt=25,donTo=null;
function donSheet(key){donTo=key;const a=acc(key);openSheet(`<h3>${esc(a.n)} muhabirine destek ol</h3><p class="sub">Desteğin doğrudan muhabire gider. Mühür ve sıralamayı etkilemez.</p><div class="amt">${[10,25,50,100].map(v=>`<button data-amt="${v}" class="${v===donAmt?'on':''}">${v} ₺</button>`).join('')}</div><button class="bb" data-donate="1">${donAmt} ₺ destek ol</button><p class="sub" style="text-align:center;margin-top:10px">Ödeme ekranı prototipte çalışmaz.</p>`)}

/* sesli gündem ve hikâyeler */
const svE=$('#sv');const SV={mode:'',set:'gun',key:'',sc:[],i:0,paused:false,muted:false,tok:0,tm:0,tm2:0,raf:0,start:0};
function svScene(pid){const p=P[pid];const lab=p.k==='city'&&p.il===LOC.il?'ŞEHRİM':p.lab;return{type:'it',pid,dur:Math.max(5200,1400+(plain(p.h).length+plain(p.c).length)*64),say:`${plain(p.h)}. ${plain(p.c)}`,
 html:`<div class="scn"><img class="bg" src="${im(p.img)}" alt=""><div class="g"></div><div class="txt"><span class="chip">${lab}</span><h2>${esc(p.h)}</h2><p>${hl(p.c)}</p><button class="go" data-svgo="${pid}">Habere git ${IC.arrow}</button></div></div>`}}
function svBuild(){const s=[];
 if(SV.mode==='gd'){const g=GD[SV.set];const w=g.t.split(' ');
  s.push({type:'intro',dur:4300,say:`Dispatch Sesli Gündem. ${g.t}`,html:`<div class="scn intro"><div class="ic2"><div class="lg"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="62" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-90 66 66)"/></svg><img src="media/logo.png" alt="dispatch."></div><h1>${w.map((x,i)=>`<span style="animation-delay:${(1.05+i*.13).toFixed(2)}s">${esc(x)}</span>`).join(' ')}</h1><div class="dt2">${esc(g.d)}</div></div></div>`});
  g.it.forEach(id=>s.push(svScene(id)));
  s.push({type:'outro',dur:3200,say:'Gündem bu kadar. Yarın görüşmek üzere.',html:`<div class="scn outro"><div><img src="media/logo.png" alt=""><h2>Gündem bu kadar</h2><p>${esc(g.d)} · ${g.it.length} haber</p><div class="ob2"><button data-svre="1">Baştan dinle</button><button data-svx="1">Kapat</button></div></div></div>`})}
 else acc(SV.key).posts.forEach(id=>s.push(svScene(id)));
 SV.sc=s;const a=SV.mode==='gd'?null:acc(SV.key);
 svE.innerHTML=`<div class="bars">${s.map(()=>'<i><b></b></i>').join('')}</div>
 <div class="top">${SV.mode==='gd'?`<span class="av org"><img src="media/logo.png" alt=""></span><div class="nm">Sesli Gündem<span>${TTS?'Cihazının sesiyle okunur':'Bu cihazda ses yok, yazılı izle'}</span></div>`:`${avHTML(a)}<div class="nm">${esc(a.n)}<span>Son paylaşımlar</span></div>`}<button data-svx="1" aria-label="Kapat">${IC.xw}</button></div>
 ${SV.mode==='gd'?`<div class="seg">${[['gun','Bugün'],['hafta','Bu hafta'],['ay','Bu ay']].map(([k,t])=>`<button data-svset="${k}" class="${k===SV.set?'on':''}">${t}</button>`).join('')}</div>`:''}
 ${s.map(x=>x.html).join('')}
 <button class="tz l" data-svp="-1" aria-label="Önceki"></button><button class="tz c" data-svpp="1" aria-label="Durdur"></button><button class="tz r" data-svp="1" aria-label="Sonraki"></button>
 <div class="ctl"><button data-svre="1" aria-label="Baştan">${IC.rew}</button><button class="pp" data-svpp="1" aria-label="Durdur" id="svpp">${IC.pause}</button>${SV.mode==='gd'?`<button data-svm="1" aria-label="Ses" id="svm">${SV.muted?IC.mute:IC.vol}</button>`:''}</div>`}
function svOpen(mode,arg){SV.mode=mode;if(mode==='gd'){SV.set=arg||'gun';SEENST.add('gd')}else{SV.key=arg;SEENST.add(arg)}SV.paused=false;$$('.post video').forEach(v=>v.pause());svBuild();svE.classList.add('on');svShow(0)}
function svClose(){SV.tok++;clearTimeout(SV.tm);clearTimeout(SV.tm2);cancelAnimationFrame(SV.raf);stopSpeak();svE.classList.remove('on');svE.innerHTML='';drawStories();setTimeout(recheckVideos,60)}
function svShow(i){if(i<0)i=0;if(i>=SV.sc.length){if(SV.mode==='gd')i=SV.sc.length-1;else{svClose();return}}
 SV.i=i;const tok=++SV.tok;clearTimeout(SV.tm);clearTimeout(SV.tm2);cancelAnimationFrame(SV.raf);stopSpeak();
 $$('.scn',svE).forEach((s,j)=>{s.classList.remove('on');if(j===i){void s.offsetWidth;s.classList.add('on')}});
 $$('.bars b',svE).forEach((b,j)=>b.style.width=j<i?'100%':'0%');
 const sc=SV.sc[i];const pp=$('#svpp');if(pp)pp.innerHTML=SV.paused?IC.play:IC.pause;
 if(SV.paused)return;
 SV.start=performance.now();const bar=$$('.bars b',svE)[i];
 const tick=()=>{if(tok!==SV.tok)return;const f=Math.min(1,(performance.now()-SV.start)/sc.dur);bar.style.width=(f*100)+'%';if(f<1)SV.raf=requestAnimationFrame(tick)};SV.raf=requestAnimationFrame(tick);
 const next=()=>{if(tok!==SV.tok||SV.paused)return;if(sc.type==='outro'){bar.style.width='100%';return}svShow(i+1)};
 if(SV.mode==='gd'&&!SV.muted&&TTS){SV.tm=setTimeout(()=>{if(tok!==SV.tok)return;const t0=performance.now();
   speak(sc.say,()=>{if(tok!==SV.tok)return;const el=performance.now()-t0;clearTimeout(SV.tm2);SV.tm2=setTimeout(next,el<700?Math.max(300,sc.dur-el):500)});
   SV.tm2=setTimeout(next,sc.dur*2+3000)},sc.type==='intro'?900:250)}
 else SV.tm=setTimeout(next,sc.dur)}

/* keşfet */
const gridE=$('#grid');let KF='all',KQ='';
function tiles(){const t=[];
 P.forEach(p=>t.push({k:'p',id:p.id,img:p.img+'t',h:p.h,city:p.k==='city'?p.il:p.reg,near:p.il===LOC.il,vid:!!p.vid,txt:(p.h+' '+plain(p.c)+' '+(p.il||'')+' '+(p.u||SRC[p.s]?.n||'')).toLocaleLowerCase('tr')}));
 t.splice(2,0,{k:'gf',img:GF.img+'t',h:'Günün Karesi',city:'Originals',org:1,vid:!!GF.vid,txt:('günün karesi fotoğrafı '+GF.title).toLocaleLowerCase('tr')});
 EV.forEach((e,i)=>{if(e.p===undefined)t.push({k:'e',id:i,h:e.h,city:e.l+', '+e.il,near:e.il===LOC.il,txt:(e.h+' '+e.s+' '+e.il+' '+e.l).toLocaleLowerCase('tr')})});
 t.splice(6,0,{k:'atlas',h:"Türkiye'nin en kalabalık 5 ili",city:'Originals · Atlas',org:1,txt:'atlas nüfus il'});
 t.splice(11,0,{k:'tarih',h:'5 Aralık 1934: seçme ve seçilme hakkı',city:'Originals · Bugün Tarihte',org:1,txt:'bugün tarihte 1934 kadın'});
 t.splice(15,0,{k:'learn',h:'Su baskınında ilk 3 adım',city:'Originals · Bir Dakikada Öğren',org:1,txt:'su baskını sel öğren'});
 return t}
function drawGrid(){const q=KQ.trim().toLocaleLowerCase('tr');let t=tiles().filter(x=>(KF==='all'||(KF==='near'&&x.near)||(KF==='vid'&&x.vid)||(KF==='org'&&x.org))&&(!q||x.txt.includes(q)));
 gridE.innerHTML=t.length?t.map(x=>{const tall=x.vid||x.k==='gf';const data=`data-tile="${x.k}" data-id="${x.id??''}"`;
  if(!x.img)return `<div class="ti tx${tall?' tall':''}" ${data}><small>${esc(x.city)}</small><span class="tt">${esc(x.h)}</span></div>`;
  return `<div class="ti${tall?' tall':''}" ${data}><img src="${im(x.img)}" alt="" loading="lazy" decoding="async"><span class="tt">${esc(x.h)}</span>${x.vid?`<span class="vi">${IC.play.replace('#000','#fff').replace('width="22" height="22"','width="16" height="16"')}</span>`:''}</div>`}).join(''):'';
 if(!t.length)gridE.innerHTML='<p class="kempty" style="grid-column:1/-1">Sonuç yok. Başka bir kelime dene.</p>'}
$('#kq').addEventListener('input',e=>{KQ=e.target.value;drawGrid()});
function openTile(t){const k=t.dataset.tile,id=+t.dataset.id;
 if(k==='p')openPost(id);else if(k==='gf')openGF();else if(k==='e')evSheet(id);else openCard(k)}
{let hold=false,hT=0,hx=0,hy=0,cur=null,moved=false,lastTouch=0,mdown=false;
 const at=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('#grid .ti'):null};
 const setCur=t=>{if(cur===t)return;if(cur)cur.classList.remove('up');cur=t;if(t){t.classList.add('up');try{if(hold&&navigator.vibrate)navigator.vibrate(5)}catch(_){}}};
 const fin=()=>{const c=cur;hold=false;gridE.classList.remove('hold');if(c){setTimeout(()=>{c.classList.remove('up');if(cur===c)cur=null;openTile(c)},110)}};
 gridE.addEventListener('touchstart',e=>{lastTouch=Date.now();if(e.touches.length>1)return;const t=e.touches[0];hx=t.clientX;hy=t.clientY;moved=false;const ti=at(hx,hy);if(!ti)return;setCur(ti);clearTimeout(hT);hT=setTimeout(()=>{if(!moved){hold=true;gridE.classList.add('hold');try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}},170)},{passive:true});
 gridE.addEventListener('touchmove',e=>{const t=e.touches[0];if(hold){e.preventDefault();setCur(at(t.clientX,t.clientY));return}if(Math.abs(t.clientX-hx)+Math.abs(t.clientY-hy)>8){moved=true;clearTimeout(hT);setCur(null)}},{passive:false});
 gridE.addEventListener('touchend',e=>{lastTouch=Date.now();clearTimeout(hT);if(cur&&(hold||!moved)){e.preventDefault();fin()}else{hold=false;gridE.classList.remove('hold');setCur(null)}},{passive:false});
 gridE.addEventListener('touchcancel',()=>{clearTimeout(hT);hold=false;gridE.classList.remove('hold');setCur(null)});
 gridE.addEventListener('mousedown',e=>{if(Date.now()-lastTouch<800||e.button)return;const ti=e.target.closest('.ti');if(!ti)return;e.preventDefault();mdown=true;hold=true;gridE.classList.add('hold');setCur(ti)});
 window.addEventListener('mousemove',e=>{if(mdown)setCur(at(e.clientX,e.clientY))});
 window.addEventListener('mouseup',()=>{if(!mdown)return;mdown=false;if(cur)fin();else{hold=false;gridE.classList.remove('hold')}})}
function openPost(id){const ov=$('#ov-post');ov.innerHTML=`<div class="pt"><button data-close="ov-post" aria-label="Geri">${IC.back}</button><b>Haber</b><span style="width:42px"></span></div>${postHTML(P[id],'q')}<div class="pad"></div>`;ov.scrollTop=0;ov.classList.add('on');bindPost($('.post',ov));setTimeout(recheckVideos,320)}
function openCard(k){const ov=$('#ov-card');const H={atlas:atlasHTML,tarih:tarihHTML,learn:learnHTML,gf:gfHTML};ov.innerHTML=`<div class="pt"><button data-close="ov-card" aria-label="Geri">${IC.back}</button><b>Dispatch Originals</b><span style="width:42px"></span></div>${H[k]()}<div class="pad"></div>`;ov.scrollTop=0;ov.classList.add('on')}
function evSheet(i){const e=EV[i];openSheet(`<span class="tg f" style="display:inline-block">İDDİA</span><h3 style="font-family:Anton,Impact,sans-serif;font-weight:400;font-size:28px;line-height:1.16;text-transform:uppercase;margin-top:10px">${esc(e.h)}</h3><p class="sub" style="font-size:15px;color:#222">${esc(e.s)}</p><p class="sub">${esc(e.l+', '+e.il)} · ${e.ago<24?e.ago+' saat önce':Math.round(e.ago/24)+' gün önce'} · Gerçeklik %${e.v}</p>${e.ago<=24?`<button class="bb" data-evmap="${i}">Haritada gör</button>`:'<p class="sub" style="margin-top:14px">Harita son 24 saati gösterir; bu olay arşivde.</p>'}`)}
function openGF(){openFsItems([GF.vid?`<video class="gfv" src="media/${GF.vid}.mp4" poster="media/${GF.img}.jpg" muted loop playsinline autoplay preload="auto"></video>`:`<img src="media/${GF.img}.jpg" alt="Günün karesi">`],0,'',`<small>Günün Karesi · ${esc(GF.date)} · ${esc(GF.src)}</small><b>${esc(GF.title)}</b>`,null)}
function archSheet(){openSheet(`<h3>Günün Kareleri arşivi</h3><p class="sub">Her gün seçilen fotoğraf ve canlı kareler burada saklanır.</p><div class="pg" style="margin-top:14px;border-radius:14px;overflow:hidden">${GFA.map((a,i)=>`<div class="ti" data-arc="${i}"><img src="media/${a[1]}t.jpg" alt="" loading="lazy"><span class="tt">${esc(a[0])}<br>${esc(a[2])}</span></div>`).join('')}</div>`)}

/* şehirler */
let sInit=false,K=1,K0=1,TX=0,TY=0,sel=-1;const mw=$('#mapw'),stg=$('#stage');
const vis24=e=>e.ago<=24;
function initSehir(){if(sInit)return;sInit=true;window.KURE_PTS=WEV.map(e=>({lon:e.lon,lat:e.lat}));window.KURE_REP=EV.filter(vis24).map(e=>{const [lon,lat]=px2ll(e.x,e.y);return{lon,lat}});window.KURE_MODE='h';stg.innerHTML=`<svg viewBox="0 0 1000 515"><path class="il" d="${MAP.il}"/><path class="tr" d="${MAP.tr}"/></svg><div id="pins"></div>`;
 $('#mcnt').innerHTML=`${IC.pinS} Tüm dünya · son 24 saatte ${WEV.length} haber`;drawPins();mreset();drawLb();}
function drawPins(){$('#pins').innerHTML=EV.map((e,i)=>vis24(e)?`<div class="pin${i===sel?' sel':''}" data-pin="${i}" style="transform:translate(${e.x}px,${e.y}px) scale(${(1/K).toFixed(4)})"><div>${PIN}</div></div>`:'').join('')}
function mapply(){const cw=mw.clientWidth,ch=mw.clientHeight,w=1000*K,h=515*K,m=40;
 TX=w+2*m<cw?(cw-w)/2:Math.min(m,Math.max(cw-w-m,TX));TY=h+2*m<ch?(ch-h)/2:Math.min(m,Math.max(ch-h-m,TY));
 stg.style.transform=`translate(${TX}px,${TY}px) scale(${K})`;stg.style.setProperty('--iv',(1/K).toFixed(4));$$('.pin',stg).forEach(p=>{const e=EV[+p.dataset.pin];p.style.transform=`translate(${e.x}px,${e.y}px) scale(${(1/K).toFixed(4)})`})}
function mzoom(f,cx,cy){const nk=Math.max(K0,Math.min(8,K*f));TX=cx-(cx-TX)*nk/K;TY=cy-(cy-TY)*nk/K;K=nk;mapply()}
function mreset(){const cw=mw.clientWidth,ch=mw.clientHeight;K0=Math.min(cw/1000,ch/515)*.98;K=K0;TX=(cw-1000*K)/2;TY=(ch-515*K)/2;mapply()}
function pinCard(i){sel=i;drawPins();mapply();const e=EV[i],p=e.p!==undefined?P[e.p]:null,u=p&&p.u?U[p.u]:null;
 $('#pc').innerHTML=`<div class="pc"><div class="ph"><span class="av">${u?esc(u.c):'?'}</span><div class="who"><b>${u?(u.mh?esc(u.n)+IC.chk:esc(u.u)):'Okur paylaşımı'}</b><span>${esc(e.l+', '+e.il)} · bugün ${e.t}</span></div><span class="tg f">İDDİA</span></div><h4>${esc(p?p.h:e.h)}</h4><p>${p?hl(p.c):esc(e.s)}</p><div class="ver" style="margin:10px 0 0"><div class="vr"><span>Gerçeklik <b>%${p?p.v:e.v}</b></span><span>Yakındakiler puanladı</span></div><div class="bar"><div style="width:${p?p.v:e.v}%"></div></div></div><button class="gb" data-pgo="${i}">${p?'Habere git':'Haberi aç'}</button></div>`}
function focusPin(i){if(CUR!=='sehir')tab('sehir');initSehir();const e=EV[i],cw=mw.clientWidth,ch=mw.clientHeight;K=Math.max(K0*2.4,K);TX=cw/2-e.x*K;TY=ch/2-e.y*K;mapply();pinCard(i);VIEWS.sehir.scrollTo({top:0,behavior:'smooth'})}
{let pts=new Map(),moved=0,pd=0,pk=1,sx=0,sy=0;
 const tdist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 mw.addEventListener('touchstart',e=>{if(e.target.closest('.zb'))return;moved=0;if(e.touches.length===2){e.preventDefault();pd=tdist(e.touches);pk=K}else{sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:false});
 mw.addEventListener('touchmove',e=>{if(e.target.closest('.zb'))return;const r=mw.getBoundingClientRect();
  if(e.touches.length===2){e.preventDefault();moved=99;const d=tdist(e.touches),cx=(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,cy=(e.touches[0].clientY+e.touches[1].clientY)/2-r.top;mzoom(pk*d/pd/K,cx,cy);return}
  if(K>K0*1.04){e.preventDefault();const t=e.touches[0];TX+=t.clientX-sx;TY+=t.clientY-sy;moved+=Math.abs(t.clientX-sx)+Math.abs(t.clientY-sy);sx=t.clientX;sy=t.clientY;mapply()}else moved+=9},{passive:false});
 let mtap=0;mw.addEventListener('touchend',e=>{if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;return}
  if(moved<8&&!e.target.closest('.pin,.zb')){const now=Date.now(),r=mw.getBoundingClientRect(),t=e.changedTouches[0];if(now-mtap<300){mtap=0;stg.style.transition='transform .3s ease';mzoom(K>K0*4?K0/K:2,t.clientX-r.left,t.clientY-r.top);setTimeout(()=>stg.style.transition='',320)}else mtap=now}});
 let md=false,mx=0,my=0,mm=0;
 mw.addEventListener('mousedown',e=>{if(e.target.closest('.zb'))return;md=true;mx=e.clientX;my=e.clientY;mm=0});
 window.addEventListener('mousemove',e=>{if(!md)return;TX+=e.clientX-mx;TY+=e.clientY-my;mm+=Math.abs(e.clientX-mx)+Math.abs(e.clientY-my);mx=e.clientX;my=e.clientY;mapply()});
 window.addEventListener('mouseup',()=>{md=false});
 mw.addEventListener('click',e=>{if(moved>10||mm>6){moved=0;mm=0;return}const t=e.target.closest('[data-pin]');if(t)pinCard(+t.dataset.pin)});
 mw.addEventListener('wheel',e=>{e.preventDefault();const r=mw.getBoundingClientRect();mzoom(e.deltaY<0?1.15:.87,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 new ResizeObserver(()=>{if(sInit)mapply()}).observe(mw)}

/* sıralama */
function board(city){const seedS=[...city].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);let h=seedS;const r=()=>((h=(h*1103515245+12345)>>>0)%1000)/1000;
 const top=Object.values(U).find(u=>u.il===city&&u.mh);const base=top?top.p:1300+Math.round(r()*400);const used=new Set();const out=[];
 for(let k=1;k<=99;k++){let o;if(k===1&&top)o={n:top.n,u:top.u,c:top.c,mh:1};else{let n;do{n=FN[Math.floor(r()*FN.length)]+' '+LN[Math.floor(r()*LN.length)]}while(used.has(n));used.add(n);
   const tr=n.toLocaleLowerCase('tr').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u');o={n,u:tr.replace(' ',['.','_',''][k%3])+(k%4===0?k:''),c:n.split(' ').map(w=>w[0]).join('')}}
  o.p=Math.round(base*Math.pow(k,-.54));out.push(o)}
 if(REG&&city===ME.il){out[13]={n:ME.n,u:ME.u,c:ME.c,p:ME.p,me:1}}return out}
function drawLb(){const L=board(LOC.il),pd=(o,k)=>`<div class="pd p${k}"><span class="a">${esc(o.c)}</span><b>${o.mh?esc(o.n):'@'+esc(o.u)}</b><small>${fmt(o.p)} mühür</small><div class="stp">${k}</div></div>`;
 $('#lbx').innerHTML=`<h2>${esc(LOC.il)} sıralaması</h2><p class="lbp">Kış sezonu · bitince 1. olan şehrin muhabiri olur</p><div class="pod">${pd(L[1],2)}${pd(L[0],1)}${pd(L[2],3)}</div>
 <div class="lst">${L.slice(3).map((o,j)=>`<div class="lr${o.me?' me':''}"><span class="rk">${j+4}</span><span class="ra">${esc(o.c)}</span><span class="rn"><b>${o.me?'Sen':'@'+esc(o.u)}</b>${o.me?`<span>@${esc(o.u)}</span>`:''}</span><span class="rp">${fmt(o.p)}<small>mühür</small></span></div>`).join('')}</div>
 <p class="lend">İlk 99 kişi gösterilir. Mühür, doğru çıkan haberlerle kazanılır.</p>`}

/* bildirimler */
const MHI='<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2c.6 5.3 3.4 8.4 10 10-6.6 1.6-9.4 4.7-10 10-.6-5.3-3.4-8.4-10-10 6.6-1.6 9.4-4.7 10-10z" fill="#000"/></svg>';
const BIL=[['Bugün','08.30','Şehrim · İzmir','Bugün 14° / 9°, öğleden sonra sağanak. Karşıyaka sahil yolu kapalı.',0],['Bugün','08.15','@denizkaya yeni haber paylaştı','Sabaha göle uyandılar',0],['Bugün','07.40','Gerçeklik oyların','Oy verdiğin haber %91 doğru bulundu.',null],['Dün','19.00','Türkiye ve dünya','Benzine gece yarısı indirim · İklim zirvesinde uzlaşma · Mars görevi',3],['Dün','12.10','Haberin onaylandı','"Sahilde su yükseliyor" yayında. +10 mühür kazandın.',null],['Pazar','09.00','Bu hafta','7 günde 12 önemli olay oldu.',null]];
function drawBil(){let h='<div class="pt"><b>Bildirimler</b></div>',d='';for(const x of BIL){if(x[0]!==d){d=x[0];h+=`<div class="sec" style="margin-top:20px">${d}</div>`}h+=`<button class="bl" ${x[4]!==null?`data-bgo="${x[4]}"`:''}><span class="bi">${x[5]==='mh'?MHI:IC.clock}</span><span class="bt2"><b>${esc(x[2])}</b><span>${esc(x[3])}</span></span><small>${x[1]}</small></button>`}VIEWS.bildirim.innerHTML=h+'<p class="note">Günde en fazla 2 bildirim: sabah şehrin, akşam Türkiye ve dünya.</p><div class="pad"></div>'}
/* profil */
function stats(o){return `<div class="igs"><div><b>${o.ps}</b><span>Paylaşım</span></div><div><b>${typeof o.f==='number'?fmt(o.f):o.f}</b><span>Takipçi</span></div><div><b>${o.src?'—':fmt(o.p)}</b><span>Mühür</span></div></div>`}
function gridOf(ids){const t=ids.map(i=>`<div class="ti" data-tile="p" data-id="${i}" style="aspect-ratio:4/5"><img src="${im(P[i].img+'t')}" alt="" loading="lazy"><span class="tt">${esc(P[i].h)}</span></div>`);const g=['#2b2b2b','#4a4a4a','#777','#999','#3a3a3a','#5d5d5d','#888','#222'];for(let k=t.length;k<6;k++)t.push(`<div class="ti" style="background:${g[k%g.length]};aspect-ratio:4/5;cursor:default"></div>`);return `<div class="pg">${t.join('')}</div>`}
function openUser(key){const a=acc(key);if(!a)return;if(a.u&&a.u.me){tab('prof');return}const ov=$('#ov-user'),fol=FOL.has(key);
 let h=`<div class="pt"><button data-close="ov-user" aria-label="Geri">${IC.back}</button><b>${a.src?esc(a.n):'@'+esc(a.short)}</b><span style="width:42px"></span></div><div class="ig"><div class="igr">${a.src?`<span class="iga src aj"><img src="media/aj_${a.k}.jpg" alt=""></span>`:avHTML(a,'iga')}${stats(a.src?{src:1,ps:a.posts.length*37,f:a.f}:a.u)}</div>`;
 if(a.src)h+=`<div class="ign">${esc(a.n)}</div><div class="igl">${esc(a.d)}</div><span class="mhb o">dispatch. ajansı</span>`;
 else if(a.mh)h+=`<div class="ign">${esc(a.u.n)}${IC.chk}</div><div class="igl">${esc(a.u.ilc+', '+a.u.il)} · %${a.u.acc} doğru</div><span class="mhb">${IC.chk}Güvenilir muhabir · ${esc(a.u.il)}</span>`;
 else h+=`<div class="ign">@${esc(a.u.u)}</div><div class="igl">${esc(a.u.ilc+', '+a.u.il)} · %${a.u.acc} doğru</div><span class="mhb o">Okur · adı gizli</span>`;
 h+=`<div class="igb"><button class="${fol?'':'k'}" data-fol="${key}">${fol?'Takip ediliyor':'Takip et'}</button>${a.mh?`<button data-don="${key}">Destek ol</button>`:''}<button data-t="Profil bağlantısı kopyalandı">Paylaş</button></div></div><div class="sec">Paylaşımlar</div>${gridOf(a.posts)}<div class="pad"></div>`;
 ov.innerHTML=h;ov.scrollTop=0;ov.classList.add('on')}
function bandMe(){const mn=$('#mhrn');if(mn)mn.textContent=fmt(ME.p);$('#bandme').innerHTML=REG?(ME.img?`<img src="${ME.img}" alt="">`:esc(ME.c)):'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'}
const RUL=`<div class="rul"><div><span>Haberin onaylanıp yayınlandı</span><b>+10</b></div><div><span>Her "Gördüm, doğru" oyu</span><b>+1</b></div><div><span>Her "Yanlış" oyu</span><b>−1</b></div><div><span>Gerçeklik %40'ın altına düşüp kaldırıldı</span><b>−30</b></div><div><span>Günde en fazla</span><b>3 haber</b></div></div><p class="note" style="margin-top:10px">Doğru oylarından bir haber en fazla 50 mühür kazanır. Beğeniler mühür kazandırmaz.</p>`;
function drawMe(){const v=VIEWS.prof;
 if(!REG){v.innerHTML=`<div class="pt"><b>Profil</b></div><div class="guest"><span class="iga">${IC.micB}</span><h2>Gördüğünü paylaş,<br>muhabir ol</h2><p>Hesabını telefon numaranla açarsın. Herkes seni kullanıcı adınla görür; adın yalnızca muhabir olursan görünür.</p><button data-signup="1">Hesap aç</button></div><div class="sec">Mühür nasıl kazanılır</div>${RUL}<div class="pad"></div>`;return}
 const need=[['Mühür',ME.p,500,ME.p+' / 500'],['Takipçi',ME.f,100,ME.f+' / 100'],['Doğruluk',ME.acc,80,'%'+ME.acc+' (en az %80)']],ok=need.every(x=>x[1]>=x[2]);
 v.innerHTML=`<div class="pt"><b>@${esc(ME.u)}</b><button data-set="1" aria-label="Ayarlar">${IC.gear}</button></div>
 <div class="ig"><div class="igr">${avHTML(ME,'iga')}${stats(ME)}</div><div class="ign">@${esc(ME.u)}</div><div class="igl">${esc(ME.ilc+', '+ME.il)} · ${esc(ME.il)}'de ${board(ME.il).findIndex(x=>x.me)+1}. sırada</div><div class="igh">Adın gizli; muhabir olunca görünür.</div><span class="mhb o">Okur</span>
 <div class="igb"><button data-edit="1">Profili düzenle</button><button data-t="Profil bağlantısı kopyalandı">Profili paylaş</button></div></div>
 <div class="apl"><h3>${IC.mic}Muhabirlik başvurusu</h3><p>Şartları tamamlayınca başvurunu editörlere gönderirsin. Onaylanırsan adın ve mavi onay işaretin görünür.</p>${need.map(x=>`<div class="r"><span>${x[0]}</span><span>${x[3]}${x[1]>=x[2]?' ✓':''}</span></div><div class="bar"><div style="width:${Math.min(100,x[1]/x[2]*100)}%"></div></div>`).join('')}<button class="go" data-apply="1"${ok?'':' disabled'}>${ok?'Başvur':'Şartlar tamamlanınca açılır'}</button></div>
 <div class="sec">Paylaşımlarım</div>
 <div class="mi"><div class="th2" style="background-image:url(media/p0t.jpg)"></div><div class="mt"><b>Sahilde su yükseliyor</b><span>Dün · %86 doğru · +38 mühür</span></div><span class="sts y">Yayında</span></div>
 <div class="mi"><div class="th2" style="background:#2a2a2a"></div><div class="mt"><b>Bornova'da yollar kilitlendi</b><span>12 dk önce · Trafik</span></div><span class="sts w">Onayda</span></div>
 <div class="mi"><div class="th2" style="background:#999"></div><div class="mt"><b>Reddedildi</b><span>5 gün önce · konum doğrulanamadı</span></div><span class="sts n">Yayınlanmadı</span></div>
 <div class="sec">Mühür nasıl kazanılır</div>${RUL}
 <div class="pplus"><h4>dispatch+</h4><p>Reklamsız akış, mahallene anlık olay bildirimi ve haritada 7 gün. Mühür ve sıralamayı etkilemez.</p><button data-t="Abonelik ekranı açılıyor">Aylık 59 TL ile dene</button></div>
 <p class="note">Telefon numaran hiçbir zaman gösterilmez.</p><div class="pad"></div>`}

/* kayıt */
const onb=$('#onb');let onbDone=null;
const oph=$('#oph'),ocd=$('#ocd'),onm=$('#onm'),ous=$('#ous'),oil=$('#oil'),oilc=$('#oilc');
const ILS=[...new Set([LOC.il,...EV.map(e=>e.il)])].sort((a,b)=>a.localeCompare(b,'tr'));
oil.value='';oilc.value='';
function onbStep(n){$$('.ob',onb).forEach((x,k)=>x.classList.toggle('on',k===n));const f=$('.ob.on input',onb);if(f)setTimeout(()=>{try{f.focus({preventScroll:true})}catch(_){}},300)}
function openOnb(cb){onbDone=cb||null;onbStep(0);onb.classList.add('on')}
let obT;function obTimer(){const r=$('#obrs');let s=60;r.disabled=true;clearInterval(obT);const f=()=>{r.textContent=s>0?`Kodu tekrar gönder · 0:${String(s).padStart(2,'0')}`:'Kodu tekrar gönder';if(s<=0){r.disabled=false;clearInterval(obT)}s--};f();obT=setInterval(f,1000)}
const trl=t=>t.toLocaleLowerCase('tr').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u');
const BADS=['amk','amina','sik','orospu','yarrak','pezevenk','ibne','kahpe','gerizekal','surtuk','yavsak','serefsiz'],BADW=['aq','oc','got','mal','pic','salak','aptal','dangalak'];
const RES=['admin','dispatch','muhabir','resmi','editor','moderator','destek','support','official','yonetim'];
const FAKE=['test','deneme','asd','asdf','qwe','qwerty','xxx','abc','yok','bilmem','anonim','adsiz','user','kullanici','isim','soyisim','ad','soyad'];
const bad=t=>{const n=trl(t).replace(/[^a-z0-9]/g,' ');return BADS.some(w=>n.replace(/\s/g,'').includes(w))||n.split(/\s+/).some(w=>BADW.includes(w))};
function unErr(u){if(!u)return'';if(u.length<3)return'En az 3 karakter';if(/^\d+$/.test(u))return'Sadece rakam olamaz';if(/^[._]|[._]$/.test(u))return'Nokta ile başlayıp bitemez';if(/[._]{2}/.test(u))return'Art arda nokta olamaz';if(/(.)\1{3}/.test(u))return'Aynı harf 4 kez tekrar edemez';if(bad(u.replace(/[._]/g,' ')))return'Uygunsuz kelime içeriyor';if(RES.some(r=>u.includes(r)))return u.includes('muhabir')?'"muhabir" sadece mavi tikliler için':'Resmî hesap gibi görünemez';if(U[u])return'Bu kullanıcı adı alınmış';return''}
function nmErr(v){v=v.trim();if(!v)return'';if(/[^a-zçğıöşüâîûA-ZÇĞİÖŞÜÂÎÛ\s'-]/.test(v))return'Sadece harf kullan';const t=v.split(/\s+/);if(t.length<2)return'Adını ve soyadını yaz';if(t.some(w=>w.replace(/['-]/g,'').length<2))return'Her isim en az 2 harf';if(/(.)\1{2}/i.test(v)||t.some(w=>FAKE.includes(trl(w))))return'Gerçek adını yaz';if(bad(v))return'Uygunsuz kelime içeriyor';return''}
function obChk(){$('#ob1').disabled=oph.value.replace(/\D/g,'').length!==10;$('#ob2').disabled=ocd.value.replace(/\D/g,'').length!==6;
 const u=ous.value=trl(ous.value).replace(/[^a-z0-9._]/g,'').slice(0,20),ue=unErr(u),uok=u&&!ue;const m=$('#ousm');m.textContent=!u?'':ue||'✓ Kullanılabilir';m.className=uok?'ok':u?'':'mu';
 const ne=nmErr(onm.value),nok=onm.value.trim()&&!ne,mm=$('#onmm');mm.textContent=ne||(nok?'✓ Gizli':'Gizli');mm.className=ne?'':nok?'ok':'mu';
 $('#ob3').disabled=!(uok&&nok&&oilc.value);obSug(ue,nok)}
function obSug(ue,nok){const box=$('#obsg');if(!ue&&ous.value||!nok&&!ous.value){box.innerHTML='';return}
 const t=onm.value.trim().split(/\s+/).map(w=>trl(w).replace(/[^a-z]/g,'')).filter(Boolean);let base=t.length>=2?t:trl(ous.value).replace(/[^a-z]/g,' ').split(/\s+/).filter(w=>w.length>1&&!RES.some(r=>w.includes(r))&&!bad(w));
 if(!base.length){box.innerHTML='';return}const [f,l]=[base[0],base[base.length-1]],pl='35',ilc=trl(oilc.value||'').replace(/[^a-z]/g,'');
 const c=[...new Set([f+'.'+l,f+l,l+'.'+f,f+'.'+l+pl,f+'_'+l[0],ilc?f+'.'+ilc:f+'.'+l+'.tr',f+l+new Date().getFullYear()%100])].filter(x=>x!==f&&x.length>=3&&x.length<=20&&!unErr(x)).slice(0,4);
 box.innerHTML=c.length?'<span>Öneriler:</span>'+c.map(x=>`<button data-sug="${x}">@${x}</button>`).join(''):''}
onm.addEventListener('blur',()=>{onm.value=onm.value.trim().replace(/\s+/g,' ').split(' ').map(w=>w?w[0].toLocaleUpperCase('tr')+w.slice(1).toLocaleLowerCase('tr'):'').join(' ');obChk()});
[oph,ocd,onm,ous].forEach(x=>x.addEventListener('input',obChk));
function otpDraw(){const v=ocd.value.replace(/\D/g,'').slice(0,6);ocd.value=v;$$('.otp span').forEach((sp,k)=>{sp.textContent=v[k]||'';sp.className=k<v.length?'f':k===v.length&&document.activeElement===ocd?'c':''});$('.otp').classList.toggle('ok',v.length===6)}
['input','focus','blur'].forEach(e=>ocd.addEventListener(e,otpDraw));
oph.addEventListener('input',()=>{const d=oph.value.replace(/\D/g,'').slice(0,10);oph.value=d.replace(/^(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2}).*/,(m,a,b,c,e)=>[a,b,c,e].filter(Boolean).join(' '));obChk()});
onm.addEventListener('input',()=>{if(!ous.dataset.t){ous.value=trl(onm.value.trim()).replace(/\s+/g,'.');obChk()}});ous.addEventListener('keydown',()=>ous.dataset.t=1);
function finishOnb(){ME.n=onm.value.trim().replace(/\s+/g,' ');ME.u=ous.value;ME.il=oil.value;ME.ilc=oilc.value.trim();ME.c=ME.n.split(' ').map(w=>w[0]).join('').slice(0,2).toLocaleUpperCase('tr');REG=true;
 onb.classList.remove('on');bandMe();say('Hoş geldin @'+ME.u);if(sInit)drawLb();const cb=onbDone;onbDone=null;if(cb)setTimeout(cb,280);else if(CUR==='prof')drawMe()}

/* paylaşım akışı */
const camE=$('#cam'),vfE=$('#vf'),edE=$('#ed'),pvwE=$('#pvw');const SH={mode:'photo',shots:[],cat:'',rules:false,ai:false,rec:0};
function startShare(){if(!REG){openOnb(()=>chooseSheet());return}chooseSheet()}
function chooseSheet(){openSheet(`<h3>Haber paylaş</h3><p class="sub">Gördüğünü çek; iki kanıt fotoğrafı ya da bir video. Önce editöre gider.</p><div style="margin-top:10px"><button class="op" data-cam="photo"><span class="av src" style="width:40px;height:40px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8.5 7l1.8-3h3.4l1.8 3"/><circle cx="12" cy="13.5" r="3.5"/></svg></span>Fotoğraf çek<span style="margin-left:auto;color:var(--g);font-size:13px;font-weight:600">2 kanıt</span></button><button class="op" data-cam="video"><span class="av src" style="width:40px;height:40px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 10l6-3v10l-6-3z"/></svg></span>Video çek<span style="margin-left:auto;color:var(--g);font-size:13px;font-weight:600">Canlı</span></button><button class="op" data-gal="1"><span class="av" style="width:40px;height:40px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg></span>Galeriden seç<span style="margin-left:auto;color:var(--g);font-size:13px;font-weight:600">Son 24 saat</span></button></div><p class="sub" style="display:flex;gap:8px;align-items:center;margin-top:12px">${IC.lock}Siyasi gönderiler şimdilik yalnızca onaylı muhabirlere açık.</p>`)}
function openCam(mode){closeSheet();SH.mode=mode;SH.shots=[];camE.classList.toggle('vid',mode==='video');camE.classList.remove('recording');
 vfE.innerHTML=(mode==='video'?'<video src="media/kar.mp4" poster="media/kar.jpg" muted loop playsinline autoplay></video>':'<img src="media/p0.jpg" alt="">')+'<div class="gl"></div><div class="fl" id="fl"></div><span class="cloc">'+esc(ME.ilc+', '+ME.il)+' · konum açık</span>';
 const v=$('video',vfE);if(v)v.play().catch(()=>{});$('#ctb').classList.remove('on');$('#clab').textContent=mode==='video'?'Video':'Foto';$('#cstep').textContent=mode==='video'?'Video kaydet':'Kanıt 1 / 2';camE.classList.add('on')}
function shoot(){const fl=$('#fl');if(SH.mode==='video'){if(camE.classList.contains('recording'))return;camE.classList.add('recording');let s=0;$('#rec').textContent='● 00:00';SH.rec=setInterval(()=>{s++;$('#rec').textContent='● 00:0'+s;if(s>=3){clearInterval(SH.rec);camE.classList.remove('recording');SH.shots=['kar'];camE.classList.remove('on');$$('video',vfE).forEach(v=>v.pause());openEd()}},700);return}
 fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');const k=SH.shots.length?'p0b':'p0';SH.shots.push(k);const tb=$('#ctb');tb.style.backgroundImage=`url(media/${k}t.jpg)`;tb.classList.add('on');
 const img=$('img',vfE);if(SH.shots.length===1){$('#cstep').textContent='Kanıt 2 / 2 · başka açıdan';if(img)img.src='media/p0b.jpg'}else{setTimeout(()=>{camE.classList.remove('on');openEd()},380)}}
const GAL=[['p0','12 dk'],['p0b','12 dk'],['p2','40 dk'],['p2b','41 dk'],['p4','5 sa'],['p6','2 gün',1],['p3','6 gün',1]];let galSel=[];
function galSheet(){galSel=[];openSheet(galHTML())}
function galHTML(){return `<h3>Son çekilenler</h3><p class="sub">Son 24 saatte çekilen iki fotoğraf seç. Eski fotoğraflar paylaşılamaz.</p><div class="pg" style="margin-top:14px;border-radius:14px;overflow:hidden">${GAL.map((g,i)=>`<div class="ti" data-galp="${i}" style="${g[2]?'opacity:.35;cursor:not-allowed':''}${galSel.includes(i)?';box-shadow:inset 0 0 0 4px #000':''}"><img src="media/${g[0]}t.jpg" alt=""><span class="tt">${galSel.includes(i)?'✓ ':''}${g[1]}</span></div>`).join('')}</div><button class="bb" data-galok="1"${galSel.length===2?'':' disabled'}>Devam (${galSel.length}/2)</button>`}
function openEd(){SH.cat='';SH.rules=false;SH.ai=false;const vid=SH.mode==='video';
 const s=[];s.push(`<div class="pvs">${vid?'<video src="media/kar.mp4" poster="media/kar.jpg" muted loop playsinline autoplay></video>':`<img src="media/${SH.shots[0]}.jpg" alt="">`}<div class="shd" style="background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.55) 60%,rgba(0,0,0,.88))"></div><span class="bdg"><i></i>${vid?'Canlı video':'Canlı çekim'}</span><span class="aib" id="aib">✦ AI düzenledi</span><div class="ovl"><textarea class="mhi" id="e-mh" rows="2" placeholder="Kısa, merak uyandıran bir manşet yaz"></textarea><textarea class="cti" id="e-ct" rows="3" maxlength="160" placeholder="Ne oldu? Bir iki cümleyle yaz…"></textarea><div class="wc" id="e-wc"><span>Manşet: 0 / 6 kelime</span><span>0 / 160</span></div></div></div>`);
 if(!vid)s.push(`<div class="pvs"><img src="media/${SH.shots[1]}.jpg" alt=""><span class="bdg"><i></i>Kanıt 2</span></div>`);
 s.push(`<div class="pvs blk2"><small>SENİN YORUMUN</small><textarea id="e-th" maxlength="1200" placeholder="Gördüğünü kendi cümlelerinle anlat. Nerede, ne zaman, ne oldu?"></textarea><div class="wc" id="e-tc">0 / 1200</div></div>`);
 pvwE.innerHTML=s.join('');$('#pvd').innerHTML=s.map((_,j)=>`<i${j?'':' class="on"'}></i>`).join('');
 $('#cts').innerHTML=CATS.map(c=>`<button data-cat="${c}">${c}</button>`).join('')+`<button class="lk" data-polit="1">${IC.lock}Siyaset</button>`;
 $('#edloc').innerHTML=`${esc(ME.ilc+', '+ME.il)}<span>Sadece bulunduğun yerden paylaşabilirsin</span>`;$('#rch').classList.remove('on');$('#tip').classList.remove('on');
 ['e-mh','e-ct','e-th'].forEach(id=>$('#'+id).addEventListener('input',edChk));pvwE.scrollLeft=0;edE.classList.add('on');edChk()}
pvwE.addEventListener('scroll',()=>{const f=pvwE.firstElementChild;if(!f)return;const k=Math.round(pvwE.scrollLeft/(f.offsetWidth+10));$$('#pvd i').forEach((x,j)=>x.classList.toggle('on',j===k))},{passive:true});
function words(s){return s.trim().split(/\s+/).filter(Boolean)}
function edChk(){const mh=$('#e-mh'),ct=$('#e-ct'),th=$('#e-th');let w=words(mh.value);if(w.length>6){mh.value=w.slice(0,6).join(' ');w=w.slice(0,6)}
 $('#e-wc').innerHTML=`<span>Manşet: ${w.length} / 6 kelime</span><span>${ct.value.length} / 160</span>`;$('#e-tc').textContent=th.value.length+' / 1200';
 const miss=[];if(w.length<2)miss.push('manşet');if(ct.value.trim().length<10)miss.push('kısa açıklama');if(th.value.trim().length<20)miss.push('yorumun');if(!SH.cat)miss.push('kategori');if(!SH.rules)miss.push('kurallar');
 $('#need').textContent=miss.length?'Eksik: '+miss.join(' · '):'Hazır. Son hâline bak ve gönder.';$('#send').disabled=!!miss.length}
function closeEd(){edE.classList.remove('on');$$('video',edE).forEach(v=>v.pause());pvwE.innerHTML=''}
/* AI ile düzelt */
const CATK=[['Yangın',/yang[ıi]n|duman|alev|itfaiye/],['Sel',/sel\b|su bask|su bas|taştı|göle|boru/],['Kaza',/kaza|çarp|devril/],['Trafik',/trafik|kuyruk|kilit|tıkan/],['Hava',/\bkar\b|kar yağ|yağmur|fırtına|dolu\b|rüzgar|rüzgâr|sis\b/],['Su / Elektrik',/elektrik|kesinti|susuz/],['Deprem',/deprem|sallan/],['Yol çalışması',/kazı|asfalt|yol çalış/],['Hayvan',/köpek|kedi|hayvan|kuş/]];
function locSuf(w){const s=w.toLocaleLowerCase('tr'),last=s[s.length-1],vs=[...s].reverse().find(c=>'aeıioöuü'.includes(c))||'a';return w+"'"+('fstkçşhp'.includes(last)?'t':'d')+('aıou'.includes(vs)?'a':'e')}
function aiMh(cat,txt){const d=locSuf(ME.ilc),i=ME.ilc;
 const T={'Sel':`${i} sokakları suya gömüldü`,'Yangın':`${d} gökyüzünü duman kapladı`,'Kaza':`${d} trafik bir anda durdu`,'Trafik':`${d} yollar kilitlendi`,'Hava':`${d} hava bir anda değişti`,'Su / Elektrik':/elektrik/.test(txt)?`${i} karanlıkta kaldı`:`${i} susuz kaldı`,'Deprem':`${d} korkutan sallantı`,'Yol çalışması':`${d} bu yola dikkat`,'Hayvan':`${d} beklenmedik misafir`,'Diğer':`${d} herkes bunu konuşuyor`};return T[cat]||T['Diğer']}
function fixText(s){s=s.replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1').trim();s=s.replace(/(^|[.!?]\s+)([a-zçğıöşü])/g,(m,a,b)=>a+b.toLocaleUpperCase('tr'));if(s&&!/[.!?]$/.test(s))s+='.';return s}
let aiWhen='';
function aiStart(){const th=$('#e-th').value.trim();if(th.length<10){say('Önce son sayfaya ne gördüğünü kendi cümlelerinle yaz',2400);pvwE.scrollTo({left:pvwE.scrollWidth,behavior:'smooth'});return}
 aiWhen='';openSheet(`<h3>✦ AI metnini düzenliyor</h3><p class="sub">Anlatımını Dispatch formatına sokuyor, manşet ve kategori öneriyor.</p><div class="shim" style="width:92%"></div><div class="shim" style="width:76%"></div><div class="shim" style="width:84%"></div>`);
 setTimeout(()=>{if(!sheetE.classList.contains('on'))return;if(!/\d|sabah|akşam|öğle|gece|az önce|şimdi|dakika|saat|bugün|dün/i.test(th))aiAsk();else aiResult()},1200)}
function aiAsk(){openSheet(`<h3>Bir şey eksik</h3><p class="sub">Okuyucular ilk bunu soracak: olay ne zaman oldu?</p><div class="aq">${['Az önce','1 saat içinde','Bu sabah','Dün akşam'].map(x=>`<button data-aiw="${x}">${x}</button>`).join('')}</div>`)}
function aiResult(){const th=$('#e-th').value,low=th.toLocaleLowerCase('tr');const cat=SH.cat||(CATK.find(([,r])=>r.test(low))||['Diğer'])[0];
 const fx=fixText(th);let first=(fx.match(/^[^.!?]*[.!?]?/)||[fx])[0]||fx;if(first.length>120)first=first.slice(0,120).replace(/\s+\S*$/,'')+'…';
 let ct=aiWhen?`==${aiWhen}== ${first.charAt(0).toLocaleLowerCase('tr')+first.slice(1)}`:first.replace(/^(\S+\s+\S+)/,'==$1==');
 SH.sug={mh:aiMh(cat,low),ct,cat,th:fx};
 openSheet(`<h3>✦ Önerim hazır</h3><p class="sub">Beğenmezsen değiştirebilirsin; son karar senin.</p><div class="sug"><small>MANŞET</small><div class="m">${esc(SH.sug.mh)}</div></div><div class="sug"><small>KISA AÇIKLAMA</small><div class="c">${hl(ct)}</div></div><div class="sug"><small>KATEGORİ</small><div class="c"><b>${esc(cat)}</b></div></div><div class="sug"><small>YORUMUN (yazım düzeltildi)</small><div class="c">${esc(fx.length>160?fx.slice(0,160)+'…':fx)}</div></div><button class="bb" data-aiok="1">Uygula</button><button class="bb l" data-close-sheet="1" style="margin-top:8px">Vazgeç</button>`)}
function aiApply(){const s=SH.sug;$('#e-mh').value=s.mh;$('#e-ct').value=plain(s.ct);$('#e-th').value=s.th;SH.cat=s.cat;SH.ai=true;$$('#cts [data-cat]').forEach(b=>b.classList.toggle('on',b.dataset.cat===s.cat));$('#aib').classList.add('on');closeSheet();pvwE.scrollTo({left:0,behavior:'smooth'});edChk();say('AI önerisi uygulandı')}

/* tıklamalar */
document.addEventListener('click',e=>{const T=e.target;
 const lc=T.closest('[data-loc]');if(lc){if(noClick)return;e.stopPropagation();focusPin(+lc.dataset.loc);return}
 const ac=T.closest('[data-acc]');if(ac&&!noClick){openUser(ac.dataset.acc);return}
 const evo=T.closest('[data-evo]');if(evo){openFs(+evo.dataset.evo,0);return}
 const fsb=T.closest('.post [data-fs]');if(fsb){if(noClick)return;const post=fsb.closest('.post'),id=fsb.dataset.fs,now=Date.now();
  if(now-tapT0<320&&tapI===post.id){clearTimeout(tapTm);tapT0=0;bigLike(post,e);return}
  tapT0=now;tapI=post.id;clearTimeout(tapTm);const trk=$('.trk',post);tapTm=setTimeout(()=>openFs(+id,trk?trk._k||0:0),300);return}
 const gc=T.closest('[data-gfcard]');if(gc){openGF();return}
 const am=T.closest('[data-amap]');if(am){openFsItems([`<img src="media/atlas1.png" alt="">`],0,'',`<small>Dispatch Originals · Atlas</small><b>Hangi ilde kaç cami var?</b>`,null);return}
 const gf=T.closest('[data-gf]');if(gf){openGF();return}
 const arc=T.closest('[data-arc]');if(arc){const a=GFA[+arc.dataset.arc];closeSheet();openFsItems([`<img src="media/${a[1]}.jpg" alt="">`],0,'',`<small>Günün Karesi · ${esc(a[0])} · ${esc(a[3])}</small><b>${esc(a[2])}</b>`,null);return}
 const pt=T.closest('.pg [data-tile],#ov-user [data-tile]');if(pt&&pt.dataset.id!==''){openPost(+pt.dataset.id);return}
 const gp=T.closest('[data-galp]');if(gp){const i=+gp.dataset.galp;if(GAL[i][2]){say('24 saatten eski fotoğraflar paylaşılamaz');return}galSel=galSel.includes(i)?galSel.filter(x=>x!==i):galSel.concat(i).slice(-2);sheetE.innerHTML='<div class="gr"></div>'+galHTML();return}
 const rr=T.closest('[data-rread]');if(rr){e.stopPropagation();rulesSheet();return}
 const b=T.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){closeOverlays();tab(d.tab);return}
 if(d.bgo!==undefined){jumpTo(+d.bgo);return}
 if(d.share){closeOverlays();startShare();return}
 if(d.gosearch){tab('kesfet');setTimeout(()=>$('#kq').focus(),80);return}
 if(d.gd){svOpen('gd',d.gd);return}
 if(d.sto){svOpen('acc',d.sto);return}
 if(d.svx){svClose();return}
 if(d.svp){svShow(SV.i+(+d.svp));return}
 if(d.svpp){SV.paused=!SV.paused;if(SV.paused){SV.tok++;clearTimeout(SV.tm);clearTimeout(SV.tm2);cancelAnimationFrame(SV.raf);stopSpeak();$('#svpp').innerHTML=IC.play}else svShow(SV.i);return}
 if(d.svre){SV.paused=false;svShow(0);return}
 if(d.svm){SV.muted=!SV.muted;$('#svm').innerHTML=SV.muted?IC.mute:IC.vol;svShow(SV.i);return}
 if(d.svset){SV.set=d.svset;SV.paused=false;svBuild();svShow(0);return}
 if(d.svgo){const id=+d.svgo;svClose();jumpTo(id);return}
 if(d.mhist){openMh();return}
 if(d.prev){previewState(d.prev);return}
 if(d.stgo){const k=d.stgo;if(k=='prof'){startShare();return}if(k=='off')offBar(false);showSkel(drawFeed,700);return}
 if(d.offx){offBar(false);showSkel(drawFeed,700);return}
 if(d.set){openSet();return}
 if(d.sw){SET[d.sw]=SET[d.sw]?0:1;b.classList.toggle('on',!!SET[d.sw]);return}
 if(d.fsz!==undefined){SET.yazi=+d.fsz;$$('[data-fsz]').forEach(x=>x.classList.toggle('on',x===b));document.documentElement.style.fontSize=['14px','','17px'][SET.yazi];say('Yazı boyutu: '+b.textContent);return}
 if(d.delacc){say('Hesap silme talebin alındı. 30 gün içinde geri dönebilirsin.',2600);return}
 if(d.close){$('#'+d.close).classList.remove('on');setTimeout(recheckVideos,60);return}
 if(d.closeSheet){closeSheet();return}
 if(d.fsx){closeFs();return}
 if(d.locok){LOC.on=true;lset('dsp_loc','1');drawLoc();say('Konumun açıldı: '+LOC.ilc+', '+LOC.il);return}
 if(d.locno){lset('dsp_loc','0');drawLoc();say('Genel gündem gösteriliyor');return}
 if(d.th){const row=b.parentElement,on=b.classList.contains('on');$$('.th',row).forEach(x=>x.classList.remove('on','pop'));if(!on){b.classList.add('on');void b.offsetWidth;b.classList.add('pop');say(d.th==='u'?'Paylaşana iletildi':'Geri bildirimin alındı')}return}
 if(d.save){b.classList.toggle('on');say(b.classList.contains('on')?'Kaydedildi':'Kayıttan çıkarıldı');return}
 if(d.listen){listen(b,+d.listen);return}
 if(d.hist){histSheet(+d.hist);return}
 if(d.more){moreSheet(+d.more);return}
 if(d.report){reportSheet();return}
 if(d.rep2){closeSheet();say('Şikâyetin alındı, ekibimiz inceleyecek',2200);return}
 if(d.hideacc){closeSheet();say('Bu hesabı daha az göreceksin');return}
 if(d.capx){const cap=b.closest('.cap');$('.cx',cap).textContent=P[+d.capx].cap;b.remove();return}
 if(d.vote){const p=P[+d.vote],yes=d.y==='1',post=b.closest('.post');p.v=Math.round((p.v*p.n+(yes?100:0))/(p.n+1));p.n++;p.voted=1;
  $$(`.post[data-post="${p.id}"]`).forEach(po=>{$('.vv',po).textContent='%'+p.v;$('.vn',po).textContent=p.n+' yakındaki kişi puanladı';$('.vb2',po).style.width=p.v+'%';const vr=$('.vote',po);if(vr){vr.style.height=vr.offsetHeight+'px';void vr.offsetHeight;vr.classList.add('gone');setTimeout(()=>vr.remove(),260)}});say('Oyun kaydedildi');return}
 if(d.poll!==undefined){pollVoted=+d.poll;const el=$('#o-poll');el.outerHTML=pollHTML();requestAnimationFrame(()=>{const n=$('#o-poll');if(!n)return;$$('.pqo i',n).forEach(i=>{const w=i.style.width;i.style.width='0';requestAnimationFrame(()=>requestAnimationFrame(()=>i.style.width=w))})});return}
 if(d.arch){archSheet();return}
 if(d.kf){KF=d.kf;$$('#kc button').forEach(x=>x.classList.toggle('on',x===b));drawGrid();return}
 if(d.evmap){closeSheet();focusPin(+d.evmap);return}
 if(d.z!==undefined){const z=+d.z;if(!z)mreset();else mzoom(z,mw.clientWidth/2,mw.clientHeight/2);return}
 if(d.pgo!==undefined){const e2=EV[+d.pgo];if(e2.p!==undefined)jumpTo(e2.p);else say('Haber açılıyor');return}
 if(d.fol){const k=d.fol;if(FOL.has(k)){FOL.delete(k);b.textContent='Takip et';b.classList.add('k')}else{FOL.add(k);b.textContent='Takip ediliyor';b.classList.remove('k');say('Takip edildi')}drawStories();return}
 if(d.don){donSheet(d.don);return}
 if(d.amt){donAmt=+d.amt;donSheet(donTo);return}
 if(d.donate){closeSheet();say('Teşekkürler! '+donAmt+' ₺ destek gönderildi (örnek)',2200);return}
 if(d.signup){openOnb(()=>{tab('prof');drawMe()});return}
 if(d.edit){openOnb(()=>drawMe());onbStep(2);return}
 if(d.apply){say('Başvurun editörlere gönderildi');return}
 if(d.obx){onb.classList.remove('on');onbDone=null;return}
 if(d.obb!==undefined){onbStep(+d.obb);return}
 if(d.obn){const n=+d.obn;if(n===2){say('Kod gönderildi');$('#obph').innerHTML='0'+esc(oph.value)+' numarasına gönderdik. <button data-obb="1">Değiştir</button>';ocd.value='';otpDraw();obTimer()}if(n===4)$('#obhn').textContent=ous.value;if(n<5)onbStep(n);else finishOnb();return}
 if(d.sug){ous.value=d.sug;ous.dataset.t=1;obChk();return}
 if(d.oloc){permAsk(ok=>{if(!ok){say('Konum izni olmadan haber paylaşılamaz');return}b.disabled=true;b.textContent='Bulunuyor…';setTimeout(()=>{oil.value='İzmir';oilc.value='Karşıyaka';$('#olocv').textContent='Karşıyaka, İzmir';b.textContent='✓ Bulundu';b.classList.add('ok');$('#oloc').classList.add('ok');$('#olocm').textContent='✓ Konumundan';$('#olocm').className='ok';LOC.on=true;drawLoc();obChk()},700)});return}
 if(d.obsw){b.classList.toggle('on');if(b.classList.contains('on'))say('Bildirimler açıldı');return}
 if(d.obrs){say('Kod tekrar gönderildi');obTimer();return}
 if(d.obav){const sp=$('#obavi');sp.dataset.ic=sp.dataset.ic||sp.innerHTML;const on=b.classList.toggle('on');sp.innerHTML=on?`<img src="media/p0t.jpg" alt="">`:sp.dataset.ic;say(on?'Fotoğraf eklendi':'Fotoğraf kaldırıldı');return}
 if(d.perm){b.textContent='✓ Açık';b.classList.add('ok');b.disabled=true;if(d.perm==='konum'){LOC.on=true;drawLoc()}return}
 if(d.cam){openCam(d.cam);return}
 if(d.gal){galSheet();return}
 if(d.galok){SH.mode='photo';SH.shots=galSel.map(i=>GAL[i][0]);closeSheet();openEd();return}
 if(d.camx){camE.classList.remove('on');clearInterval(SH.rec);$$('video',vfE).forEach(v=>v.pause());return}
 if(d.shot){shoot();return}
 if(d.edx){closeEd();return}
 if(d.cat){SH.cat=d.cat;$$('#cts [data-cat]').forEach(x=>x.classList.toggle('on',x===b));edChk();return}
 if(d.polit){say('Siyasi gönderileri şimdilik yalnızca onaylı muhabirler paylaşabilir',2600);return}
 if(d.rules){SH.rules=!SH.rules;b.classList.toggle('on',SH.rules);edChk();return}
 if(d.tip){$('#tip').classList.toggle('on');return}
 if(d.ai){aiStart();return}
 if(d.aiw){aiWhen=d.aiw;aiResult();return}
 if(d.aiok){aiApply();return}
 if(b.id==='send'){openSheet(`<h3>Son hâli bu, onaylıyor musun?</h3><p class="sub">Gönderin önce yapay zekâ ve editör kontrolünden geçer, sonra yayınlanır. Haberin ${SH.mode==='video'?'video ve yorumundan':'iki kanıt fotoğrafı ve yorumundan'} oluşur.</p><button class="bb" data-sendok="1">Onayla ve gönder</button><button class="bb l" data-close-sheet="1" style="margin-top:8px">Düzenlemeye dön</button>`);return}
 if(d.sendok){closeSheet();closeEd();$('#done').classList.add('on');return}
 if(d.donex){$('#done').classList.remove('on');say('Editör onayından sonra yayınlanacak',2000);setTimeout(()=>{say('Editör haberini onayladı, yayında!',1800);setTimeout(()=>stampMh(10,'Haberin onaylandı, yayında'),900)},3500);return}
 if(d.t)say(d.t);
});

/* başlangıç */

/* ---------- Ayarlar ---------- */
const SET={mses:1,manim:1,sehrim:1,sonda:1,oy:1,muhur:1,gece:1,konum:1,yakin:5,adgos:1,yaklasik:1,oto:1,az:0,bulanik:1,yazi:1};
function setHTML(){
 const tg=(k,t,s)=>`<div class="st-r"><div><b>${t}</b><span>${s}</span></div><button class="sw ${SET[k]?'on':''}" data-sw="${k}" aria-label="${t}"><i></i></button></div>`;
 const ln=(t,s,a)=>`<button class="st-r st-l" ${a||'data-t="'+t+'"'}><div><b>${t}</b>${s?`<span>${s}</span>`:''}</div><em>›</em></button>`;
 const g=(h,x)=>`<div class="st-h">${h}</div><div class="st-g">${x}</div>`;
 return `<div class="pt"><button data-close="ov-set" aria-label="Geri">${IC.back}</button><b>Ayarlar</b><span style="width:42px"></span></div>
 ${g('HESAP',ln('Kullanıcı adı','@'+esc(ME.u||'kullanici'))+ln('Telefon numarası','+90 5•• ••• •• 42')+ln('Profil fotoğrafı'))}
 ${g('BİLDİRİMLER',
  tg('sehrim','Yakınımdaki haberler','Açıksa: çevrende yeni bir haber çıkınca telefonuna bildirim gelir.')+
  tg('sonda','Son dakika','Açıksa: Türkiye ve dünyada büyük bir olay olunca bildirim gelir.')+
  tg('oy','Haberime gelen oy ve yorumlar','Açıksa: paylaştığın habere biri oy verince veya yorum yazınca haber verilir.')+
  tg('muhur','Mühür kazanınca','Açıksa: haberin doğrulanıp mühür kazandığında bildirim gelir.')+
  tg('manim','Mühür animasyonu','Açıksa: ana sayfadayken kazandığın mühürler yıldız olarak sayaca akar. Kapalıysa sayaç sessizce artar.')+
  tg('mses','Mühür sesi','Açıksa: ana sayfadayken mühürler sayaca akarken hafif bir ses çalar.')+
  tg('gece','Gece rahatsız etme','Açıksa: 00.00 ile 08.00 arası bildirimler sessiz gelir. Son dakika yine gelir.'))}
 ${g('KONUM',
  tg('konum','Konumumu kullan','Açıksa: akış önce çevrendeki haberleri gösterir. Kapalıysa şehrini kendin seçersin.')+
  `<div class="st-r st-rg"><div><b>"Yakınımda" ne kadar uzak?</b><span id="ykn">Bulunduğun yerin ${SET.yakin} km çevresindeki haberler</span></div><input type="range" min="1" max="25" value="${SET.yakin}" data-rng="yakin"></div>`+
  ln('Şehrim','Karşıyaka, İzmir'))}
 ${g('GİZLİLİK',
  tg('adgos','Muhabir olunca gerçek adımı göster','Kapalıysa: muhabir olsan da herkes sadece kullanıcı adını görür.')+
  tg('yaklasik','Paylaşımlarda konumumu yaklaşık göster','Açıksa: haberinde tam yerin değil, sadece mahallen görünür.')+
  ln('Engellediğin hesaplar','Engellediğin kişilerin haberlerini görmezsin'))}
 ${g('GÖRÜNÜM',
  tg('oto','Videolar kendiliğinden oynasın','Kapalıysa: video sen dokununca başlar.')+
  tg('az','İnternetimi az harca','Açıksa: mobil veride fotoğraflar düşük kalitede açılır, videolar kendiliğinden başlamaz.')+
  tg('bulanik','Sert görüntüleri bulanık göster','Açıksa: kaza, yangın gibi rahatsız edici fotoğraflar önce bulanık gelir, dokununca açılır.')+
  `<div class="st-r"><div><b>Yazı boyutu</b><span>Haber metinlerinin büyüklüğü</span></div><div class="st-seg">${['Küçük','Normal','Büyük'].map((x,i)=>`<button data-fsz="${i}" class="${SET.yazi==i?'on':''}">${x}</button>`).join('')}</div></div>`)}
 ${g('MÜHÜR',ln('Mühür geçmişi','Ne zaman, neden mühür kazandığını gör · '+fmt(ME.p)+' mühür','data-mhist="1"'))}
 ${g('DESTEK',ln('Topluluk kuralları','','data-rread="1"')+ln('Gizlilik politikası (KVKK)')+ln('Kullanım şartları')+ln('Bize ulaş'))}
 ${g('PROTOTİP · DURUM EKRANLARI',[['stamp','Mühür kazanma animasyonu'],['stamp4','4 haber aynı anda onaylandı (+40)'],['load','Yükleniyor'],['off','İnternet yok (tam ekran)'],['offbar','İnternet yok (üst şerit)'],['empty','Yakında haber yok'],['err','Hata'],['bil','Bildirim yok'],['prof','Profil boş']].map(x=>ln(x[1],'','data-prev="'+x[0]+'"')).join('')+ln('Giriş ve kayıt ekranı','','data-prev="onb"'))}
 <div class="st-g st-x"><button class="st-r" data-t="Çıkış yapıldı"><b>Çıkış yap</b></button><button class="st-r" data-delacc="1"><b>Hesabı sil</b></button></div>
 <p class="st-v">dispatch. · sürüm 0.9 · Silver AI</p><div class="pad"></div>`;
}
function openSet(){const o=$('#ov-set');o.innerHTML=setHTML();o.scrollTop=0;o.classList.add('on')}
document.addEventListener('input',e=>{const r=e.target.closest('[data-rng]');if(!r)return;SET[r.dataset.rng]=+r.value;$('#ykn').textContent='Bulunduğun yerin '+r.value+' km çevresindeki haberler'});


/* ---------- Mühür geçmişi + kazanma animasyonu ---------- */
const MH=[['Bugün','Haberin doğrulandı · Sahilde su yükseliyor',10],['Bugün','12 kişi "Gördüm, doğru" dedi',12],['Dün','Haberin doğrulandı · Köprüde tek şerit',10],['Dün','Günün anketine katıldın',1],['Dün','1 kişi "Yanlış" dedi',-1],['3 Aralık','Haberin %40\'ın altına düştü, kaldırıldı',-30],['3 Aralık','8 kişi "Gördüm, doğru" dedi',8],['1 Aralık','Haberin doğrulandı · Çarşıda yoğunluk',10],['28 Kasım','Haftanın en doğru 10 muhabirine girdin',25]];
function mhHTML(){let h=`<div class="pt"><button data-close="ov-mh" aria-label="Geri">${IC.back}</button><b>Mühür geçmişi</b><span style="width:42px"></span></div>
 <div class="mhh"><span class="mhs">${$('.mhr svg').outerHTML}</span><b id="mhtot">${fmt(ME.p)}</b><span>toplam mühür</span><div class="mhw"><div><b>+${MH.filter(x=>x[0]=='Bugün'||x[0]=='Dün').reduce((s,x)=>s+x[2],0)}</b><span>son 2 gün</span></div><div><b>14.</b><span>İzmir sırası</span></div><div><b>${Math.max(0,500-ME.p)}</b><span>muhabirliğe kalan</span></div></div></div>`;
 let d='';for(const [g,t,v] of MH){if(g!==d){d=g;h+=`<div class="st-h">${g.toLocaleUpperCase('tr')}</div>`}h+=`<div class="mhi"><span class="mhd ${v<0?'n':''}">${v<0?'−':'+'}</span><p>${esc(t)}</p><b class="${v<0?'n':''}">${v>0?'+':'−'}${Math.abs(v)}</b></div>`}
 return h+'<div class="pad"></div>'}
function openMh(){const o=$('#ov-mh');o.innerHTML=mhHTML();o.scrollTop=0;o.classList.add('on')}
let AC;function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(_){AC=null}return AC}
/* Telefonlar sesi ancak bir dokunuştan sonra açar: ilk dokunuşta ses sistemini uyandır */
function acUnlock(){const c=ac();if(!c)return;try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(_){}
 if(c.state==='running'){['pointerdown','touchstart','touchend','click','keydown'].forEach(ev=>document.removeEventListener(ev,acUnlock,true))}}
['pointerdown','touchstart','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,acUnlock,true));
function tone(f,t0,dur,type='sine',vol=.25,f2){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,c.currentTime+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+t0+dur);g.gain.setValueAtTime(0.0001,c.currentTime+t0);g.gain.exponentialRampToValueAtTime(vol,c.currentTime+t0+.008);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+dur);o.connect(g).connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+dur+.02)}
function sThump(){const c=ac();if(!c)return;
 /* mühür basma sesi: telefon hoparlöründe de duyulsun diye alçak gümleme + orta frekans "tak" */
 tone(150,0,.22,'sine',.9,42);tone(340,0,.12,'triangle',.7,110);tone(900,0,.035,'square',.12,300);
 const noise=(len,vol,type,fq,q)=>{const n=c.createBufferSource(),bf=c.createBuffer(1,c.sampleRate*len,c.sampleRate),ch=bf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/ch.length,4);n.buffer=bf;const g=c.createGain();g.gain.value=vol;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=fq;if(q)fl.Q.value=q;n.connect(fl).connect(g).connect(c.destination);n.start()};
 noise(.09,.55,'lowpass',1200);noise(.05,.5,'bandpass',2200,1.2)}
function sCoin(){tone(1568,0,.18,'triangle',.22);tone(2093,.07,.38,'triangle',.22);tone(3136,.07,.25,'sine',.06)}
function sTick(i){tone(2400+i*40,0,.05,'square',.03)}
/* Mühürler toplanır: art arda gelen onaylar tek animasyonda (+40 gibi) gösterilir */
const MQ={n:0,c:0,why:'',busy:false,t:0};
function stampMh(n=10,why='Haberin doğrulandı'){MQ.n+=n;MQ.c++;MQ.why=why;clearTimeout(MQ.t);if(!MQ.busy)MQ.t=setTimeout(stampFlush,700)}
function stampFlush(){if(MQ.busy||!MQ.n)return;
const n=MQ.n,c=MQ.c,why=c>1?`${c} haberin onaylandı`:MQ.why;MQ.n=0;MQ.c=0;MQ.busy=true;stampShow(n,why);
 setTimeout(()=>{MQ.busy=false;if(MQ.n)stampFlush()},2200)}
function stampQuiet(n,why){ME.p+=n;$('#mhrn').textContent=fmt(ME.p);MH.unshift(['Bugün',why,n]);mhNotif(n,why)}
function mhNotif(n,why){const hm=new Date().toTimeString().slice(0,5).replace(':','.');BIL.unshift(['Bugün',hm,`+${n} mühür kazandın`,why,null,'mh']);drawBil();if(CUR!=='bildirim')$('[data-tab="bildirim"]')?.classList.add('dot')}
function onHome(){return CUR==='home'&&!document.querySelector('#fs.on,.ov.on,.sh.on,#sv.on,#onb.on,#cam.on')&&!document.hidden}
function stampShow(n,why){
 if(!SET.manim||!onHome()){stampQuiet(n,why);return}
 /* Rahatsız etmez: ortaya basmaz. Küçük yıldızlar yoktan belirip hilal gibi kavisle sağ üstteki sayaca akar */
 const app=$('#app'),pill=$('.mhr'),a=app.getBoundingClientRect(),pr=pill.querySelector('svg').getBoundingClientRect();
 const tx=pr.left+pr.width/2-a.left,ty=pr.top+pr.height/2-a.top,k=Math.min(10,Math.max(4,Math.round(n/4)));
 const star='<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 2c.6 5.3 3.4 8.4 10 10-6.6 1.6-9.4 4.7-10 10-.6-5.3-3.4-8.4-10-10 6.6-1.6 9.4-4.7 10-10z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 showBars();let got=0;const from=ME.p;ME.p+=n;const el=$('#mhrn');
 for(let q=0;q<k;q++){setTimeout(()=>{
  const d=document.createElement('i');d.className='mst';d.innerHTML=star;app.appendChild(d);
  /* başlangıç: sayacın sol altında, yay üzerinde; kontrol noktası aşağıda -> muz/hilal kavisi */
  /* ekranın rastgele bir yerinden doğar, hilal gibi kavisle merkeze (sayaca) akar */
  let sx,sy;do{sx=20+Math.random()*(a.width-40);sy=90+Math.random()*(a.height-220)}while(Math.hypot(sx-tx,sy-ty)<140);
  const mx=(sx+tx)/2,my=(sy+ty)/2,L=Math.hypot(tx-sx,ty-sy),bend=(Math.random()<.5?-1:1)*L*(.28+Math.random()*.18),cx=mx+(-(ty-sy)/L)*bend,cy=my+((tx-sx)/L)*bend,D=900+Math.random()*350,t0=performance.now(),sz=15+Math.random()*8;
  const f=now=>{let t=Math.min(1,(now-t0)/D),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,u=1-e;
   const x=u*u*sx+2*u*e*cx+e*e*tx,y=u*u*sy+2*u*e*cy+e*e*ty,sc=t<.18?t/.18:1-.35*e,op=t<.18?t/.18:1;
   d.style.cssText=`left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;opacity:${op};transform:translate(-50%,-50%) scale(${sc}) rotate(${e*200}deg)`;
   if(t<1)requestAnimationFrame(f);else{d.remove();got++;const v=got===k?ME.p:from+Math.round(n*got/k);el.textContent=fmt(v);pill.classList.remove('pop');void pill.offsetWidth;pill.classList.add('pop');
    if(SET.mses){got===k?sCoin():sTick(got)}if(got===k){setTimeout(()=>pill.classList.remove('pop'),600)}}};
  requestAnimationFrame(f)},q*90)}
 MH.unshift(['Bugün',why,n]);mhNotif(n,why);
}

/* ---------- Durum ekranları ---------- */
const SI={
 off:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8.5a15 15 0 0 1 5-3M10.5 4.6A15 15 0 0 1 22 8.5M5 12a10 10 0 0 1 4-2.4M14.5 9.8A10 10 0 0 1 19 12M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/><path d="M3 3l18 18"/></svg>',
 calm:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 err:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/></svg>',
 bell:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
 post:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="17" height="13" rx="3"/><circle cx="12" cy="12.5" r="3.2"/><path d="M9 6l1.3-2h3.4L15 6"/></svg>'
};
const ST={
 off:[SI.off,'Bağlantı yok','İnternetin gelince haberler kendiliğinden yenilenir.','Tekrar dene'],
 empty:[SI.calm,'Bugün çevrende sessiz','Yakınında yeni haber yok. Türkiye\'den öne çıkanları gösterelim.','Türkiye haberlerini göster'],
 err:[SI.err,'Bir şeyler ters gitti','Haberleri yükleyemedik. Sorun bizde, birazdan tekrar dene.','Tekrar dene'],
 bil:[SI.bell,'Henüz bildirim yok','Çevrende bir şey olunca ya da haberin doğrulanınca burada görürsün.',null],
 prof:[SI.post,'Henüz haber paylaşmadın','Çevrende bir şey mi oluyor? İlk haberini paylaş, mühür kazan.','Haber paylaş']
};
function stateHTML(k){const [ic,t,p,b]=ST[k];return `<div class="stt"><span class="sti">${ic}</span><b>${t}</b><p>${p}</p>${b?`<button class="stb" data-stgo="${k}">${b}</button>`:''}</div>`}
function skelHTML(n=2){let h='';for(let i=0;i<n;i++)h+=`<div class="sk"><div class="skh"><i class="sa"></i><span><i style="width:46%"></i><i style="width:28%"></i></span></div><i class="skm"></i><i style="width:88%"></i><i style="width:64%"></i></div>`;return h}
function showSkel(cb,ms=900){$('#feed').innerHTML=skelHTML(2);setTimeout(cb,ms)}
function offBar(on){document.body.classList.toggle('offl',on)}
window.addEventListener('offline',()=>{offBar(true);say('Bağlantı koptu')});
window.addEventListener('online',()=>{offBar(false);say('Tekrar bağlandın')});
function previewState(k){
 $$('.ov.on').forEach(o=>o.classList.remove('on'));tab('home');window.scrollTo(0,0);
 if(k=='stamp'){setTimeout(()=>stampMh(10,'Haberin doğrulandı'),350);return}
 if(k=='stamp4'){[0,250,500,750].forEach(d=>setTimeout(()=>stampMh(10,'Haberin onaylandı, yayında'),350+d));return}
 if(k=='onb'){const keep={...ME};openOnb(()=>{Object.assign(ME,keep);bandMe();say('Önizleme bitti, hesabın değişmedi')});return}
 if(k=='load'){showSkel(drawFeed,1800);return}
 if(k=='offbar'){drawFeed();offBar(true);say('Bağlantı yok örneği');return}
 if(k=='bil'){tab('bildirim');VIEWS.bildirim.innerHTML='<div class="pt"><b>Bildirimler</b></div>'+stateHTML('bil');return}
 if(k=='prof'){tab('prof');const s=[...VIEWS.prof.querySelectorAll('.sec')].find(x=>x.textContent.trim()=='Paylaşımlarım');if(s){s.parentNode.querySelectorAll('.mi').forEach(m=>m.remove());s.insertAdjacentHTML('afterend',stateHTML('prof'))}return}
 $('#feed').innerHTML=stateHTML(k);
}
/* dispatch+ üyesiyse üstteki logo dispatch+ olur (şimdilik açık) */
const PLUS=true;if(PLUS){$('#wmr').textContent='dispatch+';$('#wms').setAttribute('aria-label','dispatch+')}
/* ---------- Çekip yenile: "dispatch." harfleri sıvı gibi ortada toplanıp yenileme simgesine dönüşür ---------- */
(function(){const v=VIEWS.home,hd=$('#hd'),ref=$('#wmr'),G=$('#wmg'),I=$('#wmi'),IS=$('#wmis'),B=$('#gooB'),CX=62,CY=16,FULL=110,MAX=130,NS='http://www.w3.org/2000/svg';
 let ch=[],y0=null,pull=0,busy=false,armed=false,e=0,tgt=0,raf=0,last=0;
 const build=()=>{if(ch.length)return;const t=ref.textContent;for(let i=0;i<t.length;i++){const ex=ref.getExtentOfChar(i),el=document.createElementNS(NS,'text');
   el.textContent=t[i];el.setAttribute('x',ex.x);el.setAttribute('y',23.5);el.setAttribute('font-family','Bitter,Georgia,serif');el.setAttribute('font-weight','800');el.setAttribute('font-size','23');
   G.appendChild(el);ch.push({el,cx:ex.x+ex.width/2,cy:ex.y+ex.height/2,d:Math.abs(ex.x+ex.width/2-CX),r:(Math.random()-.5)*50})}
   /* her harfin hedefi: yenileme okunun çemberi üzerinde bir nokta (d başta, nokta ok ucunda) */
   ch.forEach((c,i)=>{const m=i%4;if(!m){c.tx=CX;c.ty=CY}else{const a=-Math.PI/2+(m-1)*2*Math.PI/3;c.tx=CX+9.4*Math.cos(a);c.ty=CY+9.4*Math.sin(a)}});
   const mx=Math.max(...ch.map(c=>c.d));ch.forEach(c=>c.w=c.d/mx)};
 const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
 const draw=()=>{if(e<.003){ref.style.visibility='';G.style.display='none';G.removeAttribute('filter');I.setAttribute('opacity',0);return}
  build();ref.style.visibility='hidden';G.style.display='';
  ch.forEach(c=>{/* uzaktaki harfler biraz geç başlar ama aynı anda varır: sıvı gibi çekilir */const k=ease(Math.min(1,Math.max(0,(e-c.w*.12)/(1-c.w*.12))));
   /* önce ortaya doğru akar, sonra çemberin üstündeki yerine oturur */const mx=CX+(c.tx-CX)*k*k,my=CY+(c.ty-CY)*k*k,dx=(mx-c.cx)*k,dy=(my-c.cy)*k,sc=1-.7*k,sy=1+.4*Math.sin(Math.PI*k);
   c.el.setAttribute('transform',`translate(${c.cx+dx} ${c.cy+dy}) rotate(${c.r*k}) scale(${sc} ${sc*sy}) translate(${-c.cx} ${-c.cy})`);
   c.el.setAttribute('opacity',(1-Math.max(0,(e-.9)/.1)).toFixed(3))});
  const io=Math.max(0,(e-.8)/.2);I.setAttribute('opacity',io.toFixed(3));
  const bl=e<.8?2.2*Math.sin(Math.PI*Math.min(1,e*.62)):1.9-.5*((e-.8)/.2);B.setAttribute('stdDeviation',bl.toFixed(2));
  if(bl>.15)G.setAttribute('filter','url(#goo)');else G.removeAttribute('filter')};
 const loop=t=>{const dt=last?Math.min(48,t-last):16;last=t;e+=(tgt-e)*Math.min(1,dt*.014);draw();
  if(Math.abs(tgt-e)<.002&&y0===null){e=tgt;draw();raf=0;last=0;return}raf=requestAnimationFrame(loop)};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
 const body=()=>[...v.children].filter(c=>c!==hd);
 const set=h=>{pull=h;body().forEach(c=>c.style.transform=h?`translateY(${h*.45}px)`:'');tgt=Math.min(1,h/FULL);
  const ok=tgt>=1;if(ok!==armed){armed=ok;IS.classList.toggle('slow',ok&&!busy);if(ok&&navigator.vibrate)try{navigator.vibrate(8)}catch(_){}}kick()};
 const start=y=>{if(busy||v.scrollTop>0||CUR!=='home')return;y0=y;body().forEach(c=>c.style.transition='none')};
 const move=(y,ev)=>{if(y0===null)return;const d=y-y0;if(v.scrollTop>0){y0=null;return}if(d<=0){set(0);return}if(ev.cancelable)ev.preventDefault();set(Math.min(MAX,d*.6))};
 const end=()=>{if(y0===null)return;y0=null;body().forEach(c=>c.style.transition='transform .45s cubic-bezier(.2,.8,.2,1)');
  if(pull>=FULL){busy=true;set(FULL*.4);tgt=1;IS.classList.remove('slow');IS.classList.add('spin');
   setTimeout(()=>{showSkel(()=>{drawFeed()},650);IS.classList.remove('spin');busy=false;armed=false;set(0)},1100)}else set(0)};
 v.addEventListener('touchstart',ev=>start(ev.touches[0].clientY),{passive:true});
 v.addEventListener('touchmove',ev=>move(ev.touches[0].clientY,ev),{passive:false});
 v.addEventListener('touchend',end);v.addEventListener('touchcancel',end);
 v.addEventListener('mousedown',ev=>start(ev.clientY));window.addEventListener('mousemove',ev=>move(ev.clientY,ev));window.addEventListener('mouseup',end);
})();

/* ---------- Dünya küresi ---------- */
let GLB=null;
/* eski Türkiye haritasının piksel koordinatlarını enlem-boylama çevir (eşdikdörtgen) */
const px2ll=(x,y)=>[(x+1258.4)/49.94,(2731.6-y)/64.1];
function svgToLines(d){const out=[];let cur=null;d.replace(/([ML])\s*([\d.]+)[ ,]([\d.]+)/g,(m,c,x,y)=>{if(c==='M'){cur=[];out.push(cur)}cur.push(px2ll(+x,+y));return m});return out.filter(l=>l.length>1)}
function globeInit(){if(GLB)return;const wrap=$('#glw'),cv=$('#glc'),ctx=cv.getContext('2d'),G=window.GL;
 const dpr=Math.min(1.5,window.devicePixelRatio||1);let W=0,H=0,R=0,cx=0,cy=0,zoom=1;
 const proj=G.geoOrthographic().clipAngle(90).precision(0),path=G.geoPath(proj,ctx);
 const TRIL={type:'MultiLineString',coordinates:svgToLines(MAP.il)},TRO={type:'MultiLineString',coordinates:svgToLines(MAP.tr)};
 /* Türkiye'yi kendi yüksek kaliteli çizimimizden doldur (dünya verisindeki Türkiye kullanılmaz) */
 const TRF={type:'MultiPolygon',coordinates:TRO.coordinates.map(r=>{const ring=r[0][0]===r[r.length-1][0]&&r[0][1]===r[r.length-1][1]?r:r.concat([r[0]]);let poly={type:'Polygon',coordinates:[ring]};if(G.geoArea(poly)>2*Math.PI)poly.coordinates=[ring.slice().reverse()];return poly.coordinates})};
 const HOME=[-35,-38.8];let rot=HOME.slice(),vel=[0,0],drag=null,pinch=null,raf=0,last=0,dirty=true,hold=0,fr=0,spinAcc=0;
 const pts=EV.map((e,i)=>{const [lon,lat]=px2ll(e.x,e.y);return{i,lon,lat,tr:1,col:'#000'}}).filter(p=>vis24(EV[p.i])).concat(WEV.map((e,i)=>({i,lon:e.lon,lat:e.lat,w:1,col:'#000'})));
 const size=()=>{const r=wrap.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);cx=W/2;cy=H*.5;R=Math.min(W*.46,H*.44);dirty=true};
 const scr=[];
 const pin=(x,y,s,col)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-2,-5,-8,-9,-8,-15);ctx.arc(0,-15,8,Math.PI,0);ctx.bezierCurveTo(8,-9,2,-5,0,0);ctx.closePath();
  ctx.fillStyle=col;ctx.fill();ctx.lineWidth=1.6/s;ctx.strokeStyle='#fff';ctx.stroke();ctx.beginPath();ctx.arc(0,-15,3.2,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.restore()};
 /* iğnenin dibinde yayılan dalgalar */
 const wave=(x,y,col,ph)=>{for(let q=0;q<2;q++){const f=(ph+q*.5)%1;ctx.save();ctx.translate(x,y);ctx.scale(1,.42);ctx.beginPath();ctx.arc(0,0,4+f*22,0,7);ctx.globalAlpha=.55*(1-f);ctx.lineWidth=2;ctx.strokeStyle=col;ctx.stroke();ctx.restore()}};
 /* gece-gündüz: güneşin şu an tam tepede olduğu nokta */
 const sunPos=()=>{const d=new Date(),day=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5,g=2*Math.PI/365*(day-1+(d.getUTCHours()-12)/24),
  dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
  mins=d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60;return[-(mins+eq-720)/4,dec*180/Math.PI]};
 let night=null,nightT=0;
 /* haber yayları ve gezen başlıklar */
 const TRC=[35.2,39.1],arcs=[];let nextArc=0,bub=null,nextBub=0,lastBub=-1;
 /* küre iki katmanda çizilir: ağır harita katmanı sadece görüntü değişince, hafif iğne/dalga katmanı her karede */
 const bc=document.createElement('canvas'),bx=bc.getContext('2d');let bKey='',bAt=0,bCost=0,bGap=0;
 const drawBase=(now,mode)=>{const ctx=bx,path=G.geoPath(proj,bx);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const r=R*zoom;const D=mode==='low'?G.low:G.med;
  ctx.beginPath();path(D.land);ctx.strokeStyle='#000';ctx.lineWidth=1.05;ctx.stroke();
  ctx.beginPath();path(TRF);ctx.fillStyle='#fff';ctx.fill();
  ctx.beginPath();path(D.borders);ctx.strokeStyle='#8f8f8f';ctx.lineWidth=.6;ctx.stroke();
  if(zoom>=1.8){ctx.beginPath();path(TRIL);ctx.strokeStyle='#7d7d7d';ctx.lineWidth=Math.min(1,.35+zoom*.08);ctx.stroke()}
  ctx.beginPath();path(TRO);ctx.strokeStyle='#000';ctx.lineWidth=1.9;ctx.stroke();
  ctx.beginPath();path({type:'Sphere'});ctx.strokeStyle='#000';ctx.lineWidth=1.4;ctx.stroke();
 };
 const draw=()=>{const now=performance.now(),r=R*zoom;proj.scale(r).translate([cx,cy]).rotate(rot);
  const user=!!(drag||pinch),coast=Math.abs(vel[0])+Math.abs(vel[1])>.005,auto=!user&&!coast&&now>hold,mode='still';
  const key=rot[0].toFixed(2)+','+rot[1].toFixed(2)+','+zoom.toFixed(3)+','+W+','+H+','+mode;
  if(key!==bKey){if(bc.width!==cv.width||bc.height!==cv.height){bc.width=cv.width;bc.height=cv.height}const t0=performance.now();drawBase(now,mode);const c=performance.now()-t0;bCost=bCost*.8+c*.2;bGap=bCost>9?Math.min(40,bCost*1.6):0;bKey=key;bAt=now}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(bc,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
  /* haber yayları: dünyadaki haberden Türkiye'ye akan ince çizgi */
  if(now>nextArc&&WEV.length){const w=WEV[Math.floor(Math.random()*WEV.length)];arcs.push({f:G.geoInterpolate([w.lon,w.lat],TRC),col:'#000',t0:now,d:4200});nextArc=now+2600+Math.random()*2000}
  for(let q=arcs.length-1;q>=0;q--){const a=arcs[q],k=(now-a.t0)/a.d;if(k>1.35){arcs.splice(q,1);continue}
   const head=Math.min(1,k),tail=Math.max(0,k-.45),c0=proj.invert([cx,cy]),P=[];for(let u=tail;u<=head+1e-6;u+=.015){const g=a.f(Math.min(u,head));if(G.geoDistance(g,c0)<1.55)P.push(proj(g))}
   /* kılıç ok: ince başlar, kalınlaşır, sivri biter */
   if(P.length>2){const n=P.length-1,Wm=3.6*Math.max(.8,Math.min(1.4,.7+zoom*.25)),Lf=[],Rt=[];for(let q=0;q<=n;q++){const t=q/n,a0=P[Math.max(0,q-1)],b0=P[Math.min(n,q+1)];let dx=b0[0]-a0[0],dy=b0[1]-a0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
     const w=(t<.75?.15+.85*Math.pow(t/.75,.8):Math.pow((1-t)/.25,.7))*Wm/2;Lf.push([P[q][0]-dy*w,P[q][1]+dx*w]);Rt.push([P[q][0]+dy*w,P[q][1]-dx*w])}
    ctx.beginPath();ctx.moveTo(Lf[0][0],Lf[0][1]);for(const p of Lf)ctx.lineTo(p[0],p[1]);for(let q=n;q>=0;q--)ctx.lineTo(Rt[q][0],Rt[q][1]);ctx.closePath();
    ctx.fillStyle=a.col;ctx.globalAlpha=k>1?Math.max(0,1-(k-1)/.35):1;ctx.fill();ctx.globalAlpha=1}}
  scr.length=0;const c=proj.invert([cx,cy]),s=Math.max(.55,Math.min(1.15,.45+zoom*.12));
  const T=now/1600;const vis=[];pts.forEach(p=>{const dd=G.geoDistance([p.lon,p.lat],c);if(dd>1.5)return;const [x,y]=proj([p.lon,p.lat]);vis.push([x,y,p,dd]);wave(x,y,p.col,T+p.i*.29)});
  vis.forEach(([x,y,p])=>{scr.push({x,y:y-15*s,p});pin(x,y,s,p.col)});
 };
 const loop=t=>{const dt=last?Math.min(50,t-last):16;last=t;
  if(!drag&&!pinch&&Math.abs(vel[0])+Math.abs(vel[1])>.005){rot[0]+=vel[0]*dt;rot[1]=Math.max(-85,Math.min(85,rot[1]+vel[1]*dt));vel[0]*=.93;vel[1]*=.93;dirty=true}
  /* dünya kendi kendine döner; dokununca durur, 2,5 sn sonra devam eder */
  else if(!drag&&!pinch&&t>hold){spinAcc+=dt;if(spinAcc>=48){rot[0]+=spinAcc*.0035/Math.max(1,zoom*.8);spinAcc=0}}
  draw();dirty=false;raf=requestAnimationFrame(loop)};
 const inside=(x,y)=>Math.hypot(x-cx,y-cy)<R*zoom*1.04;const k=()=>.28/zoom;
 const turn=(dx,dy,dt)=>{rot[0]+=dx*k();rot[1]=Math.max(-85,Math.min(85,rot[1]-dy*k()));vel=[dx*k()/dt,-dy*k()/dt];dirty=true};
 let tap=null;
 cv.addEventListener('touchstart',e=>{hold=performance.now()+1e9;const r=cv.getBoundingClientRect();
  if(e.touches.length===2){const a=e.touches[0],b=e.touches[1];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:zoom};drag=null;e.preventDefault();return}
  const x=e.touches[0].clientX-r.left,y=e.touches[0].clientY-r.top;if(!inside(x,y)){drag=null;return}drag={x,y,t:performance.now(),m:0};tap=[x,y];vel=[0,0]},{passive:false});
 cv.addEventListener('touchmove',e=>{const r=cv.getBoundingClientRect();
  if(pinch&&e.touches.length===2){e.preventDefault();const a=e.touches[0],b=e.touches[1];zoom=Math.max(.9,Math.min(40,pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.d));dirty=true;return}
  if(!drag)return;e.preventDefault();const x=e.touches[0].clientX-r.left,y=e.touches[0].clientY-r.top,now=performance.now();turn(x-drag.x,y-drag.y,Math.max(8,now-drag.t));drag.m+=Math.abs(x-drag.x)+Math.abs(y-drag.y);drag.x=x;drag.y=y;drag.t=now},{passive:false});
 cv.addEventListener('touchend',e=>{hold=performance.now();if(pinch&&e.touches.length<2){pinch=null;return}if(drag&&drag.m<8&&tap)hit(tap[0],tap[1]);if(drag&&performance.now()-drag.t>80)vel=[0,0];drag=null});
 const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let md=null;
 cv.addEventListener('mousedown',e=>{hold=performance.now()+1e9;const [x,y]=pt(e);if(!inside(x,y))return;md={x,y,m:0,t:performance.now()};vel=[0,0]});
 window.addEventListener('mousemove',e=>{if(!md)return;const [x,y]=pt(e),now=performance.now();turn(x-md.x,y-md.y,Math.max(8,now-md.t));md.m+=Math.abs(x-md.x)+Math.abs(y-md.y);md.x=x;md.y=y;md.t=now});
 window.addEventListener('mouseup',e=>{if(!md)return;hold=performance.now();if(md.m<6){const [x,y]=pt(e);hit(x,y)}if(performance.now()-md.t>80)vel=[0,0];md=null});
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.9,Math.min(40,zoom*(e.deltaY<0?1.1:.9)));dirty=true},{passive:false});
 let lt=0;
 const fly=(tr,tz)=>{hold=performance.now()+700;const z0=zoom,r0=rot.slice(),t0=performance.now();vel=[0,0];const an=t=>{const q=Math.min(1,(t-t0)/650),e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;zoom=z0+(tz-z0)*e;rot=[r0[0]+(tr[0]-r0[0])*e,r0[1]+(tr[1]-r0[1])*e];dirty=true;if(q<1)requestAnimationFrame(an)};requestAnimationFrame(an)};
 function hit(x,y){let b=null,bd=24;scr.forEach(s=>{const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;b=s}});
  if(!b){const now=Date.now();if(now-lt<300){lt=0;const ll=proj.invert([x,y]);if(ll)fly([-ll[0],-ll[1]],zoom>16?1:zoom*2.2)}else lt=now;return}
  if(b.p.tr){evSheet(b.p.i);return}const w=WEV[b.p.i];
  openSheet(`<h3 style="font-family:Anton,Impact,sans-serif;font-weight:400;font-size:28px;line-height:1.05;margin:4px 0 6px">${esc(w.h)}</h3><p style="color:#666;font-size:13px;font-weight:600;margin-bottom:10px">${esc(w.yer)} · ${esc(w.ago)} önce</p><p style="font-size:15px;line-height:1.5">${esc(w.s)}</p><div class="pad" style="height:24px"></div>`)}
 new ResizeObserver(()=>size()).observe(wrap);
 GLB={start(){if(!raf){last=0;dirty=true;raf=requestAnimationFrame(loop)}},stop(){cancelAnimationFrame(raf);raf=0},reset(){rot=HOME.slice();zoom=1;vel=[0,0];hold=0;bKey='';dirty=true}};
 size();GLB.start()}
drawHero();drawLoc();showSkel(drawFeed);bandMe();setTimeout(()=>{const s=$('#spl');s.classList.add('out');setTimeout(()=>s.remove(),450)},1000);
bindHide(VIEWS.home,$('#hd'));bindHide(VIEWS.kesfet,$('#kh'));bindHide(VIEWS.sehir,null);bindHide(VIEWS.prof,null);bindHide(VIEWS.bildirim,null);
document.addEventListener('visibilitychange',()=>{if(document.hidden){$$('video').forEach(v=>v.pause());stopSpeak()}else recheckVideos()});

/* Günün Karesi: ne olursa olsun durmadan tekrar eder */
function gfKeep(){if(document.hidden)return;document.querySelectorAll('video.gfv').forEach(v=>{v.loop=true;v.muted=true;if(v.paused||v.ended){if(v.ended)v.currentTime=0;v.play().catch(()=>{})}})}
document.addEventListener('ended',e=>{const v=e.target;if(v.classList&&v.classList.contains('gfv')){v.currentTime=0;v.play().catch(()=>{})}},true);
document.addEventListener('pause',e=>{const v=e.target;if(v.classList&&v.classList.contains('gfv'))setTimeout(gfKeep,60)},true);
document.addEventListener('visibilitychange',gfKeep);
setInterval(gfKeep,1500);

/* telefonun kendi konum izni penceresi (gerçek uygulamada iOS/Android kendisi gösterir) */
function permAsk(cb){const o=document.createElement('div');o.className='pms';o.innerHTML=`<div class="pmb"><div class="pmi"><svg width="26" height="26" viewBox="0 0 24 24" fill="#1d9bf0"><path d="M21 3L3 10.5l7.5 2.9L13.5 21z"/></svg></div><b>"Dispatch" konumunu kullanabilsin mi?</b><p>Yaşadığın yeri belirlemek ve yakınındaki haberleri göstermek için kullanılır.</p><button data-pm="1">Uygulamayı kullanırken izin ver</button><button data-pm="1">Bir kez izin ver</button><button data-pm="0">İzin verme</button></div>`;
 document.body.appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));o.addEventListener('click',e=>{const t=e.target.closest('[data-pm]');if(!t)return;o.classList.remove('on');setTimeout(()=>o.remove(),200);cb(t.dataset.pm==='1')})}

/* piyasa */
const MKT=[['Dolar','43,12','+0,21%','u'],['Euro','50,40','+0,12%','u'],['Sterlin','54,88','+0,05%','u'],['Gram altın','5.820','-0,43%','d'],['Çeyrek altın','9.540','-0,40%','d'],['BIST 100','11.240','+1,10%','u'],['Bitcoin','$98,1K','-0,8%','d']];
let MKT_ZAMAN=null;
function mktSheet(){openSheet('<h3>Piyasalar</h3><p class="sub">'+(MKT_ZAMAN?'Canlı · son güncelleme '+MKT_ZAMAN.toLocaleTimeString('tr-TR')+' · 30 saniyede bir yenilenir':'Örnek veriler · gerçekte canlı güncellenir')+'</p><div style="margin-top:6px">'+MKT.map(x=>`<div class="mr"><b>${x[0]}</b><span>${x[1]}</span><i class="${x[3]}">${x[2]}</i></div>`).join('')+'</div>')}
document.addEventListener('click',e=>{if(e.target.closest('[data-mk]'))mktSheet()});

/* Konum küresi: önceden çekilmiş dönen küre videosu + üstünde canlı iğneler ve oklar */
function kureInit(){const G=window.GL,wrap=$('#glw'),box=$('#glv'),vid=$('#glvid'),cv=$('#glo'),ctx=cv.getContext('2d');
 const BW=400,BH=440,R0=180,LAT=24,LON0=32,DUR=120,TRC=[35.2,39.1],dpr=Math.min(2,window.devicePixelRatio||1);
 const PTS=EV.filter(vis24).map(e=>{const [lon,lat]=px2ll(e.x,e.y);return{lon,lat}}).concat(WEV.map(e=>({lon:e.lon,lat:e.lat,w:1})));
 const proj=G.geoOrthographic().clipAngle(90);let sc=1,arcs=[],nextArc=0;
 const size=()=>{const r=wrap.getBoundingClientRect();sc=Math.min(r.width/BW,r.height/BH);box.style.width=BW*sc+'px';box.style.height=BH*sc+'px';cv.width=BW*sc*dpr;cv.height=BH*sc*dpr};
 size();addEventListener('resize',size);vid.play&&vid.play().catch(()=>{});
 const pin=(x,y,s)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-2,-5,-8,-9,-8,-15);ctx.arc(0,-15,8,Math.PI,0);ctx.bezierCurveTo(8,-9,2,-5,0,0);ctx.closePath();ctx.fillStyle='#000';ctx.fill();ctx.lineWidth=1.6/s;ctx.strokeStyle='#fff';ctx.stroke();ctx.beginPath();ctx.arc(0,-15,3.2,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.restore()};
 const wave=(x,y,ph)=>{for(let q=0;q<2;q++){const f=(ph+q*.5)%1;ctx.save();ctx.translate(x,y);ctx.scale(1,.42);ctx.beginPath();ctx.arc(0,0,4+f*22,0,7);ctx.globalAlpha=.55*(1-f);ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}};
 const loop=()=>{requestAnimationFrame(loop);if(CUR!=='sehir')return;const now=performance.now();
  const lon=LON0+360*((vid.currentTime||0)%DUR)/DUR,c=[((lon+540)%360)-180,LAT];
  proj.scale(R0*sc).translate([BW*sc/2,BH*sc/2]).rotate([-c[0],-c[1]]);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,BW*sc,BH*sc);
  const W2=PTS.filter(p=>p.w);if(now>nextArc&&W2.length){const w=W2[Math.floor(Math.random()*W2.length)];arcs.push({f:G.geoInterpolate([w.lon,w.lat],TRC),t0:now,d:4200});nextArc=now+2600+Math.random()*2000}
  for(let q=arcs.length-1;q>=0;q--){const a=arcs[q],k=(now-a.t0)/a.d;if(k>1.35){arcs.splice(q,1);continue}
   const head=Math.min(1,k),tail=Math.max(0,k-.45),P=[];for(let u=tail;u<=head+1e-6;u+=.015){const g=a.f(Math.min(u,head));if(G.geoDistance(g,c)<1.55)P.push(proj(g))}
   if(P.length>2){const n=P.length-1,Wm=3.6,Lf=[],Rt=[];for(let i=0;i<=n;i++){const t=i/n,a0=P[Math.max(0,i-1)],b0=P[Math.min(n,i+1)];let dx=b0[0]-a0[0],dy=b0[1]-a0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    const w=(t<.75?.15+.85*Math.pow(t/.75,.8):Math.pow((1-t)/.25,.7))*Wm/2;Lf.push([P[i][0]-dy*w,P[i][1]+dx*w]);Rt.push([P[i][0]+dy*w,P[i][1]-dx*w])}
    ctx.beginPath();ctx.moveTo(Lf[0][0],Lf[0][1]);for(const p of Lf)ctx.lineTo(p[0],p[1]);for(let i=n;i>=0;i--)ctx.lineTo(Rt[i][0],Rt[i][1]);ctx.closePath();ctx.fillStyle='#000';ctx.globalAlpha=k>1?Math.max(0,1-(k-1)/.35):1;ctx.fill();ctx.globalAlpha=1}}
  const T=now/1600,vis=[];PTS.forEach((p,i)=>{if(G.geoDistance([p.lon,p.lat],c)>1.5)return;const xy=proj([p.lon,p.lat]);vis.push(xy);wave(xy[0],xy[1],T+i*.29)});vis.forEach(xy=>pin(xy[0],xy[1],.8))};
 requestAnimationFrame(loop)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-km]');if(!b)return;window.KURE_MODE=b.dataset.km;$$('#kmt button').forEach(x=>x.classList.toggle('on',x===b));
 const n=b.dataset.km==='m'?(window.KURE_REP||[]).length:(window.KURE_PTS||[]).length;$('#mcnt').innerHTML=`${IC.pinS} Tüm dünya · son 24 saatte ${n} ${b.dataset.km==='m'?'muhabir paylaşımı':'haber'}`});

/* ===== Canlı veri: gerçek haberler, CANLI bant ve piyasa (Supabase) =====
   Bağlantı yoksa (ör. Claude önizlemesi) örnek veriler kalır. */
const SBU='https://iieombudzolvcqdwevur.supabase.co',SBK='sb_publishable_tjzEtUXDcHNx-LKHtMNHtw_6TUiz9fm';
async function sbq(q){const r=await fetch(SBU+'/rest/v1/'+q,{headers:{apikey:SBK,Authorization:'Bearer '+SBK}});if(!r.ok)throw new Error('Sunucu '+r.status);return r.json()}
const AJREG={akce:'Ekonomi',pusula:'Gündem',rasat:'Hava',orion:'Bilim',polaris:'Teknoloji',meridyen:'Dünya'};
const once=t=>{const dk=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return dk<1?'şimdi':dk<60?dk+' dk':dk<1440?Math.round(dk/60)+' sa':Math.round(dk/1440)+' gün'};
const CANLI0=P.length;let canliIlk='';
async function haberleriYukle(zorla){
 const l=await sbq('haberler?select=id,eklendi,manset,metin,aciklama,ajans,il,ilce,gorsel,kaynaklar_listesi,son_dakika&ajans=not.is.null&order=eklendi.desc&limit=40');
 const iyi=l.filter(h=>SRC[h.ajans]&&h.manset);if(!iyi.length)return;
 const ilk=iyi.map(h=>h.id).join(',');if(ilk===canliIlk&&!zorla)return;
 if(!zorla&&canliIlk&&VIEWS.home.scrollTop>300)return; // okurken akış kaymasın; başa dönünce yenilenir
 canliIlk=ilk;P.length=CANLI0;const ids=[];
 for(const h of iyi){const id=P.length,key='r'+h.id,url=h.gorsel||('media/aj_'+h.ajans+'.jpg');IMG[key]=IMG[key+'b']=IMG[key+'t']=url;
  const ks=Array.isArray(h.kaynaklar_listesi)?h.kaynaklar_listesi:[],d=new Date(h.eklendi);
  const saat=String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0'),ack=h.aciklama||plain(h.metin||'');
  const yer=[h.ilce,h.il].filter(Boolean).join(', ');
  P.push({id,k:'src',s:h.ajans,reg:yer||AJREG[h.ajans],ago:once(h.eklendi),cat:AJREG[h.ajans],lab:h.il?'TÜRKİYE':(['meridyen','orion','polaris'].includes(h.ajans)?'DÜNYA':'TÜRKİYE'),
   img:key,srcN:Math.max(1,ks.length),hot:h.son_dakika?1:0,h:h.manset,c:h.metin||'',t:ack,cap:ack,x:'',canli:1,
   hist:[['Bugün '+saat,'Dispatch '+(ks.length>1?ks.length+' kaynaktan':'kaynağından')+' derleyip yayınladı'+(ks.length?': '+ks.slice(0,5).map(k=>k.ad).join(', '):'.')]]});
  ids.push('p'+id)}
 // akış: iki gerçek haber, bir örnek muhabir paylaşımı veya Originals
 const sabit=['p0','p2','poll','p4','promo','tarih','p6','learn','atlas'],o=[];let i=0;
 for(const k of sabit){for(let n=0;n<2&&i<ids.length;n++)o.push(ids[i++]);o.push(k)}while(i<ids.length)o.push(ids[i++]);
 ORDER=o;drawFeed();
 TICK.length=0;iyi.slice(0,12).forEach(h=>TICK.push(plain(h.manset)+(h.metin?': '+plain(h.metin).slice(0,110):'')));
 tkt.innerHTML=(TICK.map(x=>`<span>${esc(x)}</span><em>•</em>`).join('')).repeat(2);tkW=0;tkX=0}
const MKA={USD:'Dolar',EUR:'Euro',GBP:'Sterlin',GRAM:'Gram altın',CEYREK:'Çeyrek altın',BIST100:'BIST 100',BTC:'Bitcoin'},MKU=['USD','EUR','GRAM','BIST100','BTC'];
const trs=(n,d)=>Number(n).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const mkv=x=>x.kod==='BTC'?'$'+trs(x.deger/1000,1)+'K':['GRAM','CEYREK','BIST100'].includes(x.kod)?trs(x.deger,0):trs(x.deger,2);
const mky=x=>x.degisim==null?'':(x.degisim>0?'+':'')+trs(x.degisim,2)+'%',mkc=x=>x.degisim>0?'u':x.degisim<0?'d':'';
let MKON={};
async function piyasaYukle(){const l=(await sbq('piyasa?select=kod,deger,degisim,guncellendi&order=sira')).map(x=>({...x,deger:Number(x.deger),degisim:x.degisim==null?null:Number(x.degisim)}));
 if(!l.length)return;MKT.length=0;l.forEach(x=>MKT.push([MKA[x.kod]||x.kod,mkv(x),mky(x),mkc(x)]));
 MKT_ZAMAN=new Date(Math.max(...l.map(x=>+new Date(x.guncellendi))));
 const mk=$('#mk');if(!mk)return;
 mk.innerHTML=MKU.map(k=>l.find(x=>x.kod===k)).filter(Boolean).map(x=>{const o=MKON[x.kod],fl=o!==undefined&&o!==x.deger?(x.deger>o?' fu':' fd'):'';return `<div class="${fl.trim()}"><b>${esc(MKA[x.kod])}</b><span>${esc(mkv(x))}</span><i class="${mkc(x)}">${esc(mky(x))}</i></div>`}).join('');
 l.forEach(x=>MKON[x.kod]=x.deger)}
function canliBaslat(){const sus=()=>{};haberleriYukle(true).catch(sus);piyasaYukle().catch(sus);
 setInterval(()=>{if(!document.hidden)piyasaYukle().catch(sus)},30000);
 setInterval(()=>{if(!document.hidden)haberleriYukle().catch(sus)},120000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){piyasaYukle().catch(sus);haberleriYukle().catch(sus)}});
 VIEWS.home.addEventListener('scroll',()=>{if(VIEWS.home.scrollTop<60&&Date.now()-(VIEWS.home._sy||0)>20000){VIEWS.home._sy=Date.now();haberleriYukle().catch(sus)}},{passive:true})}
canliBaslat();

/* ===== Uygulama köprüsü: telefonun geri tuşu önce açık pencereyi kapatsın ===== */
window.dispatchGeri=function(){
 if($('#sheet.on')){closeSheet();return true}
 if($('#fs.on')){closeFs();return true}
 if($('#sv.on')){svClose();return true}
 for(const id of ['#cam','#onb']){const e=$(id+'.on');if(e){const b=$('[data-close],[aria-label="Kapat"],[aria-label="Geri"]',e);if(b)b.click();else e.classList.remove('on');return true}}
 const ovs=$$('.ov.on');if(ovs.length){ovs[ovs.length-1].classList.remove('on');setTimeout(recheckVideos,60);return true}
 if(CUR!=='home'){tab('home');return true}
 return false};
if(window.ReactNativeWebView){let son=null,bek=0;const bildir=()=>{bek=0;const acik=!!document.querySelector('#sheet.on,#fs.on,#sv.on,#cam.on,#onb.on,.ov.on')||CUR!=='home';if(acik!==son){son=acik;window.ReactNativeWebView.postMessage(JSON.stringify({acik}))}};
 new MutationObserver(()=>{if(!bek)bek=requestAnimationFrame(bildir)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});bildir()}
}
