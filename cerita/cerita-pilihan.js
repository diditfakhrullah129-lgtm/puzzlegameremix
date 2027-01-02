/*! Cerita Pilihan v1.0
 * Game cerita pilihan landscape, satu layar tanpa scroll (SD kelas 2).
 * Wajib dimuat lebih dulu: orang.js (PPOrang). Data: data-cerita.js.
 * Pakai: CeritaPilihan.mulai({ cerita, tokoh, wadah, judul, subjudul, hub, navigasi, saatSelesai, kunciPenyimpanan })
 */
(function(global){
'use strict';
const MARKUP="<div id=\"app\" class=\"menu\">\n <div class=\"atas\"><h1>Cerita Pilihan <small id=\"sub\">Aku dan Teman-Temanku</small></h1>\n  <div class=\"stat\"><span>\u2b50 <b id=\"nBin\">0</b></span><button class=\"ikbtn\" id=\"bSuara\" type=\"button\" aria-label=\"Suara\" aria-pressed=\"true\">\ud83d\udd0a</button><button class=\"ikbtn\" id=\"bKeluar\" type=\"button\" aria-label=\"Kembali ke menu\" hidden>\u2715</button></div></div>\n <div class=\"tengah\">\n  <section class=\"panel\" aria-labelledby=\"hT\"><h2 id=\"hT\">Pilih tokohmu</h2><p class=\"sub\">Kamu jadi tokoh utama!</p><div class=\"tokohlist\" id=\"tokoh\"></div></section>\n  <div class=\"panggung\" id=\"pg\"><canvas id=\"cv\"></canvas><div class=\"judulmenu\"><b>Kamu yang memilih!</b><p>Pilih tokoh, lalu pilih ceritanya</p></div></div>\n  <section class=\"panel\" aria-labelledby=\"hC\"><h2 id=\"hC\">Pilih cerita</h2><p class=\"sub\">Dapatkan 3 bintang!</p><div class=\"cer\" id=\"cer\"></div></section>\n  <div class=\"akhir\" id=\"akhir\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"akT\"><div class=\"kt\"><h2 id=\"akT\">Hebat!</h2><div class=\"bint\" id=\"akBin\" aria-live=\"polite\"></div><p class=\"pe\" id=\"akPes\"></p><div class=\"rb\"><button class=\"btn abu\" id=\"akUlang\" type=\"button\">\u21a9 Ulangi</button><button class=\"btn\" id=\"akMenu\" type=\"button\">\ud83d\udcda Cerita lain</button><button class=\"btn hj\" id=\"akNext\" type=\"button\">Cerita berikutnya \u279c</button></div></div></div>\n </div>\n <div class=\"bawah\" id=\"bawah\">\n  <div class=\"hub on\" id=\"vHub\"><div id=\"hub\" style=\"display:flex;gap:calc(var(--u)*1)\"></div><p>Pilih tokohmu, lalu ketuk sebuah cerita</p></div>\n  <div class=\"dlg\" id=\"vDlg\"><div class=\"nm\" id=\"dNm\"></div><div class=\"tx\" id=\"dTx\" aria-live=\"polite\"></div><button class=\"lj\" id=\"dLj\" type=\"button\">Lanjut \u25b6</button></div>\n  <div class=\"pil\" id=\"vPil\"><h3 id=\"pTanya\"></h3><div class=\"row\" id=\"pRow\"></div></div>\n  <div class=\"has\" id=\"vHas\"><div class=\"ik\" id=\"hIk\"></div><div class=\"tx\" id=\"hTx\"></div><button class=\"btn\" id=\"hBtn\" type=\"button\"></button></div>\n </div>\n</div>\n<div class=\"toast\" id=\"toast\" role=\"status\"></div>\n<div class=\"putar\"><div><b>\ud83d\udcf1</b>Putar layar ke mode landscape ya</div></div>";
const AR=(ex,ey,hx,hy)=>({ex,ey,hx,hy});
function toast(m){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),1800)}
const CeritaPilihan={
 navigasi:function(kode,nama){toast('Menuju fitur: '+nama)},
 saatSelesai:function(idCerita,bintang){},
 tutup:function(){},
 mulai:function(opts){
  opts=opts||{};
  const CERITA=opts.cerita||global.DATA_CERITA;if(!Array.isArray(CERITA)||!CERITA.length)throw new Error('CeritaPilihan.mulai: data cerita kosong');
  const TK=opts.tokoh||global.DATA_TOKOH||{};
  const AVATAR=TK.avatar||[['siswa','Anak laki-laki'],['siswi','Anak perempuan'],['siswi_hijab','Berhijab'],['joni','Joni']];
  const NAMA=TK.nama||{kamu:'Kamu',narator:''};
  const WARNA=TK.warna||{kamu:'#2f9bd6'};
  const HUB=opts.hub||[['beranda','🏠','Beranda'],['buku','📖','Buku'],['game','🎮','Game'],['kartu','🃏','Kartu']];
  const SUB=opts.subjudul||'';
  const KUNCI=opts.kunciPenyimpanan||'cp_bintang';
  if(opts.navigasi)CeritaPilihan.navigasi=opts.navigasi;
  if(opts.saatSelesai)CeritaPilihan.saatSelesai=opts.saatSelesai;
  const wadah=typeof opts.wadah==='string'?document.querySelector(opts.wadah):(opts.wadah||document.body);
  const root=document.createElement('div');root.id='cpRoot';root.innerHTML=MARKUP;wadah.appendChild(root);
  document.querySelector('#cpRoot .atas h1').firstChild.nodeValue=(opts.judul||'Cerita Pilihan')+' ';
  document.getElementById('sub').textContent=SUB;
  CeritaPilihan.tutup=function(){root.remove();delete global.__cp};
const $=id=>document.getElementById(id),sn=Math.sin,PI=Math.PI;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const EMO='"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
let avatar='siswa',mode='menu',bintang={};
try{bintang=JSON.parse(localStorage.getItem(KUNCI)||'{}')}catch(e){}
let suaraOn=true;try{suaraOn=localStorage.getItem('cp_suara')!=='0'}catch(e){}
function simpan(){try{localStorage.setItem(KUNCI,JSON.stringify(bintang))}catch(e){}}
const idChar=k=>k==='kamu'?avatar:k;

/* ---------- suara kecil ---------- */
let ac=null;
function nada(f,d,t0,tipe,vol){if(!suaraOn||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=tipe||'sine';o.frequency.value=f;const s=ac.currentTime+t0;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(vol||.12,s+.02);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d+.05)}
function sfx(k){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C()}if(ac.state==='suspended')ac.resume();
 if(k==='klik')nada(660,.1,0,'triangle');
 if(k==='lanjut')nada(520,.07,0,'triangle',.08);
 if(k==='benar'){[523,659,784,1047].forEach((f,i)=>nada(f,.25,i*.09,'triangle',.14))}
 if(k==='salah'){nada(260,.25,0,'sine',.12);nada(196,.35,.18,'sine',.12)}
 if(k==='bintang'){[880,1175,1568].forEach((f,i)=>nada(f,.2,i*.12,'sine',.1))}
 if(k==='swoosh'){nada(300,.3,0,'sawtooth',.03);nada(500,.3,.08,'sawtooth',.02)}
}catch(e){}}
SUARA.atur(suaraOn);$('bSuara').onclick=()=>{suaraOn=!suaraOn;SUARA.atur(suaraOn);$('bSuara').textContent=suaraOn?'🔊':'🔇';$('bSuara').setAttribute('aria-pressed',suaraOn);try{localStorage.setItem('cp_suara',suaraOn?'1':'0')}catch(e){};sfx('klik')};
$('bSuara').textContent=suaraOn?'🔊':'🔇';$('bSuara').setAttribute('aria-pressed',suaraOn);

/* ---------- pose tangan ---------- */
const POSE={
 idle:null,
 doa:(k,t)=>AR(k*17,-38,k*3,-43),
 sapa:(k,t)=>k===1?AR(28,-58,33,-74+sn(t*8)*6):AR(-19,-38,-14,-32),
 senang:(k,t)=>AR(k*25,-62,k*29,-80+sn(t*9+k)*4),
 teriak:(k,t)=>AR(k*21,-58,k*11,-66),
 telinga:(k,t)=>AR(k*24,-58,k*13,-68),
 diam:(k,t)=>k===1?AR(15,-50,4,-58):AR(-19,-38,-14,-32),
 tunjuk:(k,t)=>k===1?AR(30,-47,46,-50+sn(t*6)*2):AR(-19,-38,-14,-32),
 mikir:(k,t)=>k===1?AR(16,-46,5,-60):AR(-19,-38,-14,-32),
 tawa:(k,t)=>AR(k*21,-40,k*13,-31),
 sedih:(k,t)=>AR(k*15,-38,k*9,-26)
};
function bodyFx(c,o,t,s){ /* goyang badan per pose */
 const p=o.pose;let dy=0,rot=0,dx=0;
 if(p==='senang'){dy=-Math.abs(sn(t*6))*s*7}
 else if(p==='tawa'){dx=sn(t*28)*s*.9;dy=-Math.abs(sn(t*14))*s*2}
 else if(p==='sedih'){rot=.05;dy=s*1.2}
 else if(p==='doa'){rot=sn(t*1.6)*.025}
 else if(p==='teriak'){dy=-Math.abs(sn(t*10))*s*2}
 else if(p==='telinga'){dx=sn(t*22)*s*.6}
 return{dy,rot,dx}}

/* ---------- aktor ---------- */
const KEYS=['kamu','bela','maria','dimas','sari','mario','rizal','ujang'];
let K={tahu:false,sorot:null};
let A={};
function resetA(){A={};KEYS.forEach(k=>A[k]={x:-.3,tx:-.3,pose:'idle',emo:null,vis:false,talk:false,exit:false})}
resetA();
function pasang(b){if(b.adegan)Object.assign(K,b.adegan);if('papan' in b)PAPAN(b.papan);if(!b.a)return;for(const k in b.a){const d=b.a[k],o=A[k];
 if(d.x!=null){o.x=d.x;o.tx=d.x;o.vis=true}
 if(d.to!=null){o.tx=d.to;o.vis=true;o.exit=false}
 if(d.exit!=null){o.tx=d.exit;o.exit=true}
 if(d.pose!=null)o.pose=d.pose;
 if('emo' in d)o.emo=d.emo}}

/* ---------- partikel ---------- */
let P=[];
function fx(tipe,k){const W=cvW,a=A[k];if(!a)return;const x=a.x*W,gy=cvH*.8,s=cvH*.5/86;
 const add=(e,n,f)=>{for(let i=0;i<n;i++)P.push(Object.assign({e,x:x,y:gy-s*70,age:-i*(f.gap||.06),life:f.life||1.8,sz:f.sz||s*10,vx:0,vy:0,rot:0},f.init?f.init(i):{}))};
 if(tipe==='hati')add('❤️',12,{life:2.4,init:i=>({vx:(Math.random()-.5)*60,vy:-60-Math.random()*60,x:x+(Math.random()-.5)*s*40,sz:s*(6+Math.random()*6)})});
 if(tipe==='bintang')add('⭐',16,{life:1.8,gap:.03,init:i=>{const an=Math.random()*PI*2,sp=80+Math.random()*200;return{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-120,sz:s*(6+Math.random()*7),y:gy-s*80}}});
 if(tipe==='nada')add('♪',9,{life:2.3,gap:.18,init:i=>({vx:(Math.random()-.5)*50,vy:-70,x:x+(Math.random()-.5)*s*30,e:['♪','♫','♬'][i%3],sz:s*(8+Math.random()*4),col:['#ff7aa8','#ffd23d','#7bd8ff'][i%3]})});
 if(tipe==='sedih')add('💧',14,{life:1.4,gap:.1,init:i=>({vx:0,vy:140,x:x+(Math.random()-.5)*s*18,y:gy-s*104,sz:s*5})});
 if(tipe==='marah')add('💢',3,{life:1.2,gap:.15,init:i=>({vx:(i-1)*40,vy:-30,x:x+(i-1)*s*14,y:gy-s*92,sz:s*13})})}

/* ---------- latar ---------- */
function latar(c,W,H,t,kind){
 const gy=H*.8;
 let g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#74c4f5');g.addColorStop(1,'#e8f8ff');c.fillStyle=g;c.fillRect(0,0,W,gy);
 const gl=c.createRadialGradient(W*.84,H*.16,0,W*.84,H*.16,H*.5);gl.addColorStop(0,'rgba(255,244,170,.95)');gl.addColorStop(.18,'rgba(255,244,170,.5)');gl.addColorStop(1,'rgba(255,244,170,0)');c.fillStyle=gl;c.fillRect(0,0,W,gy);
 c.fillStyle='#ffe66d';c.beginPath();c.arc(W*.84,H*.16,H*.06,0,7);c.fill();
 c.save();c.globalAlpha=.1;c.translate(W*.84,H*.16);for(let i=0;i<9;i++){c.rotate(PI*2/9+t*.03);c.fillStyle='#fff';c.beginPath();c.moveTo(0,0);c.lineTo(-W*.03,-H);c.lineTo(W*.03,-H);c.fill()}c.restore();
 [[.0,.12,1],[.35,.2,.8],[.65,.09,1.2]].forEach(([o,y,sc],i)=>{const x=((t*(10+i*4)+o*W)%(W+300))-150;c.fillStyle='rgba(255,255,255,.92)';[[0,0,60],[50,-12,44],[-48,6,40],[24,10,50]].forEach(([dx,dy,r])=>{c.beginPath();c.ellipse(x+dx*sc*H/700,H*y+dy*sc*H/700,r*sc*H/700,r*.62*sc*H/700,0,0,7);c.fill()})});
 c.fillStyle='#9fd6a2';c.beginPath();c.moveTo(0,gy);for(let x=0;x<=W;x+=W/24)c.lineTo(x,gy-H*(.1+.04*sn(x/W*5+1)));c.lineTo(W,gy);c.fill();
 c.fillStyle='#7cc283';c.beginPath();c.moveTo(0,gy);for(let x=0;x<=W;x+=W/24)c.lineTo(x,gy-H*(.045+.03*sn(x/W*7+3)));c.lineTo(W,gy);c.fill();
 /* burung */
 for(let i=0;i<3;i++){const bx=((t*40+i*W*.3)%(W+200))-100,by=H*(.18+i*.06)+sn(t*2+i)*8,w=sn(t*9+i)*5;c.strokeStyle='#37506a';c.lineWidth=2;c.beginPath();c.moveTo(bx-9,by+w);c.quadraticCurveTo(bx-4,by-5,bx,by);c.quadraticCurveTo(bx+4,by-5,bx+9,by+w);c.stroke()}
 const u=H/700;
 const pohon=(x,sc)=>{c.save();c.translate(x,gy);c.scale(sc,sc);c.fillStyle='#8a5a34';c.fillRect(-16*u,-170*u,32*u,170*u);c.strokeStyle='#5d3a1d';c.lineWidth=3*u;c.strokeRect(-16*u,-170*u,32*u,170*u);
  const sw=sn(t*1.2)*6*u;[['#3b9e48',0,-230,95],['#4cb85a',-70,-190,70],['#4cb85a',72,-196,74],['#35903f',6,-270,66]].forEach(([col,dx,dy,r])=>{c.fillStyle=col;c.beginPath();c.arc((dx)*u+sw*(1-(-dy)/300),dy*u,r*u,0,7);c.fill()});c.restore()};
 const gedung=(x,w)=>{const h=H*.3;c.fillStyle='#fff2d0';c.fillRect(x,gy-h,w,h);c.strokeStyle='#b78a55';c.lineWidth=3;c.strokeRect(x,gy-h,w,h);
  c.fillStyle='#c0503e';c.beginPath();c.moveTo(x-w*.04,gy-h);c.lineTo(x+w*.5,gy-h-H*.11);c.lineTo(x+w*1.04,gy-h);c.fill();
  for(let i=0;i<4;i++){const wx=x+w*(.08+i*.23);c.fillStyle='#8fd0ff';c.fillRect(wx,gy-h*.8,w*.16,h*.38);c.strokeStyle='#b78a55';c.strokeRect(wx,gy-h*.8,w*.16,h*.38);c.beginPath();c.moveTo(wx+w*.08,gy-h*.8);c.lineTo(wx+w*.08,gy-h*.42);c.stroke()}
  c.fillStyle='#8a5a34';c.fillRect(x+w*.43,gy-h*.34,w*.14,h*.34);
  c.strokeStyle='#777';c.lineWidth=3;c.beginPath();c.moveTo(x+w*1.06,gy);c.lineTo(x+w*1.06,gy-h-H*.2);c.stroke();const fl=sn(t*4)*5;c.fillStyle='#e53935';c.beginPath();c.moveTo(x+w*1.06,gy-h-H*.2);c.lineTo(x+w*1.06+W*.04,gy-h-H*.18+fl);c.lineTo(x+w*1.06,gy-h-H*.16);c.fill();c.fillStyle='#fff';c.fillRect(x+w*1.06,gy-h-H*.18,W*.02,H*.005)};
 /* tanah */
 g=c.createLinearGradient(0,gy,0,H);g.addColorStop(0,'#69c06a');g.addColorStop(1,'#3d9a4a');c.fillStyle=g;c.fillRect(0,gy,W,H-gy);
 if(kind==='pohon'){pohon(W*.9,1.2);pohon(W*.04,.9);
   c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.ellipse(W*.74,gy+H*.04,W*.12,H*.04,0,0,7);c.fill();
   /* tikar */ c.save();c.translate(W*.74,gy+H*.05);for(let i=0;i<10;i++){c.fillStyle=i%2?'#fff3d6':'#d6504a';c.beginPath();c.moveTo(-W*.1+i*W*.02,-H*.03);c.lineTo(-W*.1+(i+1)*W*.02,-H*.03);c.lineTo(-W*.11+(i+1)*W*.022,H*.035);c.lineTo(-W*.11+i*W*.022,H*.035);c.fill()}c.restore();
   c.fillStyle='#000';c.font=(H*.07)+'px '+EMO;c.textAlign='center';c.textBaseline='middle';c.fillText('🍱',W*.80,gy+H*.06);c.fillText('🍎',W*.67,gy+H*.065);
   c.fillStyle='#000';c.font=(H*.09)+'px '+EMO;c.fillText('⚽',W*.18+sn(t*1.5)*3,gy+H*.1)}
 else if(kind==='gerbang'){gedung(W*.02,W*.4);pohon(W*.52,.9);
   /* gerbang */ const gx=W*.9;c.fillStyle='#d9b27c';c.fillRect(gx-W*.1,gy-H*.28,W*.03,H*.28);c.fillRect(gx+W*.07,gy-H*.28,W*.03,H*.28);c.fillStyle='#c0503e';c.fillRect(gx-W*.11,gy-H*.31,W*.22,H*.05);
   c.fillStyle='#fff';c.font='bold '+(H*.035)+'px '+getComputedStyle(document.body).getPropertyValue('--fd');c.textAlign='center';c.textBaseline='middle';c.fillText('SELAMAT DATANG',gx,gy-H*.285);
   c.fillStyle='#d9a066';c.fillRect(W*.55,gy+H*.01,W*.45,H*.035)}
 else if(kind==='lapangan'){
   for(let i=0;i<8;i++){c.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)';c.fillRect(i*W/8,gy,W/8,H-gy)}
   c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.moveTo(W*.5,gy);c.lineTo(W*.5,H);c.stroke();c.beginPath();c.ellipse(W*.5,gy+(H-gy)*.55,W*.08,(H-gy)*.3,0,0,7);c.stroke();
   pohon(W*.08,.9);pohon(W*.93,1.1);
   c.strokeStyle='#fff';c.lineWidth=4;[[W*.18],[W*.82]].forEach(([x])=>{c.strokeRect(x-W*.05,gy-H*.15,W*.1,H*.15)});
   c.fillStyle='#000';c.font=(H*.07)+'px '+EMO;c.textAlign='center';c.textBaseline='middle';c.fillText('🎨',W*.9,gy+H*.09);c.fillText('⚽',W*.12+Math.abs(sn(t*2.5))*0,gy+H*.095-Math.abs(sn(t*2.5))*H*.05)}
 else{gedung(W*.04,W*.34);pohon(W*.85,1.05)}
 for(let i=0;i<26;i++){const fx_=((i*137.5)%100)/100*W,fy=gy+((i*61)%100)/100*(H-gy)*.9+8;c.fillStyle=['#ff7aa8','#ffd23d','#fff','#c9a7ff'][i%4];c.beginPath();c.arc(fx_+sn(t*1.5+i)*2,fy,2.5*u+1,0,7);c.fill()}
 /* daun jatuh */
 for(let i=0;i<5;i++){const lx=((t*30+i*W*.22)%(W+60))-30,ly=((t*45+i*97)%H);c.save();c.translate(lx,ly);c.rotate(t*2+i);c.fillStyle=['#f5b400','#e0552b','#8bc34a'][i%3];c.globalAlpha=.8;c.beginPath();c.ellipse(0,0,5*u+2,2.5*u+1,0,0,7);c.fill();c.restore()}
}

/* ---------- kanvas ---------- */
const cv=$('cv'),cx=cv.getContext('2d');let cvW=1,cvH=1,dpr=1;
function ukuran(){const r=cv.parentElement.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h}cvW=cv.width;cvH=cv.height}
let bgKind='halaman',cam={x:.5,z:1,tx:.5,tz:1},wipe=null,t0=performance.now(),last=t0,konf=0;
function gambarAktor(c,k,t,s,gy,fokus){const o=A[k];if(!o.vis)return;const W=cvW,x=o.x*W;
 const jalan=Math.abs(o.tx-o.x)>.004;const bf=bodyFx(c,o,t,s);
 const posf=POSE[o.pose];
 const st=jalan?{jalan:true,arah:o.tx>o.x?'kanan':'kiri',bicara:0}:{jalan:false,arah:'bawah',bicara:o.talk?(.3+.5*Math.abs(sn(t*11))):0,arm:posf?(kk=>posf(kk,t)):null};
 c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,gy+s*2,s*24,s*6,0,0,7);c.fill();
 c.save();c.translate(x+bf.dx,gy);if(!jalan){c.rotate(bf.rot);c.translate(0,bf.dy)}
 PPOrang.draw(c,0,0,s,PPOrang.CHARS[idChar(k)].o,t,st);c.restore();
 if(o.emo&&!jalan){const bob=sn(t*3)*s*2,e=o.emo;c.save();c.fillStyle='#000';c.font=(s*17)+'px '+EMO;c.textAlign='center';c.textBaseline='middle';c.fillText(e,x+s*30,gy-s*100+bob);c.restore()}
 if(k==='kamu'&&mode==='main'&&!jalan){c.save();c.fillStyle='#ffc928';c.strokeStyle='#7e302b';c.lineWidth=s*1.4;const ax=x,ay=gy-s*98-s*(7+sn(t*4)*2);c.beginPath();c.moveTo(ax,ay);c.lineTo(ax-s*5,ay-s*7);c.lineTo(ax+s*5,ay-s*7);c.closePath();c.fill();c.stroke();c.restore()}}
function bingkai(now){
 if(!root.isConnected)return;
 const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;ukuran();const c=cx,W=cvW,H=cvH,gy=H*.8,s=Math.min(H*.5/86,W*.13/50);
 /* aktor jalan */
 KEYS.forEach(k=>{const o=A[k];const d=o.tx-o.x;if(Math.abs(d)>.004){o.x+=Math.sign(d)*Math.min(Math.abs(d),dt*.2)}else{o.x=o.tx;if(o.exit)o.vis=false}});
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
 c.save();
 if(!reduce){cam.x+=(cam.tx-cam.x)*Math.min(1,dt*3);cam.z+=(cam.tz-cam.z)*Math.min(1,dt*3);c.translate(cam.x*W,H*.55);c.scale(cam.z,cam.z);c.translate(-cam.x*W,-H*.55)}
 if(!(mode==='main'&&S&&LATAR_PYTHAGORAS(c,W,H,t,bgKind,K,S.c.sisi)))latar(c,W,H,t,bgKind);
 if(mode==='menu'){ /* parade tokoh di belakang */
  const par=[['bela',0],['maria',.33],['dimas',.66],['sari',.17],['mario',.5]];
  par.forEach(([id,o],i)=>{const x=((t*(.05+i*.004)+o)%1.3)*W*1.1-W*.15,ss=s*.62;const sd=PPOrang.CHARS[id].o;PPOrang.draw(c,x,gy+H*.02+(i%2)*H*.025,ss,sd,t,{jalan:true,arah:'kanan'})});
  const pf=POSE.sapa;PPOrang.draw(c,W/2,gy+H*.1,s*1.25,PPOrang.CHARS[avatar].o,t,{jalan:false,arah:'bawah',bicara:0,arm:k=>pf(k,t)})}
 else{const order=KEYS.slice().sort((a,b)=>(A[a].talk?1:0)-(A[b].talk?1:0));order.forEach(k=>gambarAktor(c,k,t,s,gy))}
 /* partikel */
 P=P.filter(p=>{p.age+=dt;if(p.age<0)return true;if(p.age>p.life)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.e==='💧'){}else p.vy+=(p.e==='⭐'?260:0)*dt;const a=cl(1-p.age/p.life)*cl(p.age*6);c.save();c.globalAlpha=a;c.fillStyle='#000';c.font=p.sz+'px '+EMO;if(p.col){c.fillStyle=p.col;c.font='bold '+p.sz+'px sans-serif'}c.textAlign='center';c.textBaseline='middle';c.translate(p.x,p.y);c.rotate(p.e==='⭐'?p.age*5:0);c.fillText(p.e,0,0);c.restore();return true});
 c.restore();
 /* tirai transisi */
 if(wipe){wipe.t+=dt;const p=wipe.t/wipe.dur;if(p>=.5&&!wipe.mid){wipe.mid=true;wipe.fn&&wipe.fn()}
  const cover=p<.5?p/.5:cl(1-(p-.5)/.5);const e=cover*cover*(3-2*cover);const x=W*e*1.25-W*.25;
  c.save();c.fillStyle='#a3463f';c.beginPath();if(p<.5){c.moveTo(0,0);c.lineTo(x+W*.18,0);c.lineTo(x-W*.02,H);c.lineTo(0,H)}else{c.moveTo(W,0);c.lineTo(W-x-W*.18,0);c.lineTo(W-x+W*.02,H);c.lineTo(W,H)}c.closePath();c.fill();
  if(e>.7){c.globalAlpha=cl((e-.7)/.3);c.fillStyle='#fff7e6';c.font='800 '+(H*.075)+'px '+getComputedStyle(document.body).getPropertyValue('--fd');c.textAlign='center';c.textBaseline='middle';c.fillText(wipe.teks||'',W/2,H/2);c.font=(H*.12)+'px '+EMO;c.fillText(wipe.ik||'✨',W/2,H/2-H*.14+sn(t*6)*4)}
  c.restore();if(p>=1){const d=wipe.end;wipe=null;d&&d()}}
 requestAnimationFrame(bingkai)}
function tirai(teks,ik,fn,end){if(reduce){fn&&fn();end&&end();return}wipe={t:0,dur:1.25,teks,ik,fn,end,mid:false};sfx('swoosh')}

/* ---------- alur cerita ---------- */
let S=null; /* {c,seq,i,phase,coba,gagal:Set,snap} */
let ketik=null,sedangKetik=false;
const bawah=$('bawah');
function tampil(v){['vHub','vDlg','vPil','vHas'].forEach(i=>$(i).classList.toggle('on',i===v))}
function mainBeats(list,done){S.seq=list;S.i=-1;S.done=done;lanjut()}
function lanjut(){if(wipe)return;S.i++;if(S.i>=S.seq.length){const d=S.done;S.done=null;d&&d();return}
 const b=S.seq[S.i];pasang(b);if(b.fx)b.fx.forEach(([tp,k])=>setTimeout(()=>fx(tp,k),350));
 if(b.say){const [who,tx]=b.say;cam.tx=reduce?.5:(who==='narator'?(b.cam?A[b.cam].x:.5):cl(A[who]?A[who].x:.5,.25,.75));cam.tx=.5;cam.tz=1;
  bicara(who,tx)}
 else{tampil('vDlg');setTimeout(lanjut,b.wait||1500)}}
function bicara(who,tx){tampil('vDlg');const nm=$('dNm'),T=$('dTx');
 nm.style.visibility=who==='narator'?'hidden':'visible';nm.textContent=who==='kamu'?'Kamu':NAMA[who];nm.style.background=WARNA[who]||'#888';
 T.className='tx'+(who==='narator'?' nar':'');T.textContent='';
 KEYS.forEach(k=>A[k].talk=false);if(A[who])A[who].talk=true;
 SUARA.ucap(who,tx);let n=0;sedangKetik=true;$('dLj').classList.remove('kedip');clearInterval(ketik);
 const full=tx;const step=()=>{n=Math.min(full.length,n+1);T.textContent=full.slice(0,n);SUARA.bip(who,n);if(n>=full.length){selesaiKetik()}};
 if(reduce){T.textContent=full;selesaiKetik();return}
 ketik=setInterval(step,32)}
function selesaiKetik(){clearInterval(ketik);sedangKetik=false;KEYS.forEach(k=>A[k].talk=false);$('dLj').classList.add('kedip')}
function tapDialog(){if(!$('vDlg').classList.contains('on')||wipe)return;
 if(sedangKetik){const b=S.seq[S.i];clearInterval(ketik);$('dTx').textContent=b.say[1];selesaiKetik();return}
 if(!S.seq[S.i]||!S.seq[S.i].say)return;sfx('lanjut');lanjut()}
$('vDlg').addEventListener('click',tapDialog);$('dLj').addEventListener('click',e=>{e.stopPropagation();tapDialog()});

function mulaiCerita(idx){const c=CERITA[idx];mode='main';$('app').className='main';$('bKeluar').hidden=false;$('sub').textContent=c.judul;
 resetA();A.kamu.vis=false;bgKind=c.bg;cam.tx=.5;cam.tz=1;P=[];
 S={c,idx,coba:0,gagal:new Set(),snap:null,seq:[],i:0};
 K={tahu:false,sorot:null};PAPAN(null);tirai(c.judul,c.ikon,()=>{resetA();bgKind=c.bg},()=>mainBeats(c.awal,tanyaPilihan));tampil('vDlg');$('dNm').style.visibility='hidden';$('dTx').textContent='';$('dTx').className='tx nar'}
function tanyaPilihan(){PAPAN(null);K.tahu=false;SUARA.ucap('narator',S.c.tanya);S.snap=JSON.parse(JSON.stringify(A));cam.tx=.5;cam.tz=1;tampil('vPil');$('pTanya').textContent=S.c.tanya;
 const row=$('pRow');row.innerHTML='';S.c.opsi.forEach((o,i)=>{const b=el('button','pb','<span class="k">'+(i+1)+'</span><span class="e">'+o.e+'</span><span>'+o.t+'</span>');b.type='button';b.disabled=S.gagal.has(i);b.onclick=()=>pilih(i);row.appendChild(b)})}
function pilih(i){if(wipe)return;const o=S.c.opsi[i];S.coba++;sfx('klik');tampil('vDlg');$('dNm').style.visibility='hidden';$('dTx').textContent='';
 tirai('Lalu apa yang terjadi...?','🤔',null,()=>mainBeats(o.hasil,()=>hasil(i)))}
function hasil(i){const o=S.c.opsi[i];cam.tx=.5;cam.tz=1;tampil('vHas');
 $('hIk').textContent=o.benar?'🌟':'💭';$('hTx').innerHTML='<b>'+(o.benar?'Pilihan yang tepat!':'Hmm, ayo pikirkan lagi')+'</b>'+o.kenapa;
 SUARA.ucap('narator',(o.benar?'Pilihan yang tepat. ':'Hmm, ayo pikirkan lagi. ')+o.kenapa);const bt=$('hBtn');
 if(o.benar){sfx('benar');bt.textContent='Lanjut ➜';bt.className='btn hj';bt.onclick=()=>akhir()}
 else{sfx('salah');S.gagal.add(i);bt.textContent='↩ Coba pilihan lain';bt.className='btn';bt.onclick=()=>{sfx('klik');tirai('Coba lagi!','💪',()=>{A=JSON.parse(JSON.stringify(S.snap));P=[]},()=>tanyaPilihan())}}}
function akhir(){const n=Math.max(1,4-S.coba);const id=S.c.id;bintang[id]=Math.max(bintang[id]||0,n);simpan();hitung();
 try{CeritaPilihan.saatSelesai&&CeritaPilihan.saatSelesai(id,n)}catch(e){}
 const ak=$('akhir');$('akBin').innerHTML=[1,2,3].map(i=>'<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+(.35+i*.25)+'s">★</i>').join('');
 $('akT').textContent=n===3?'Hebat sekali!':n===2?'Bagus!':'Yeay, berhasil!';$('akPes').textContent='Ingat ya: '+S.c.pesan;
 $('akNext').hidden=S.idx>=CERITA.length-1;ak.classList.add('on');$('akNext').focus&&$('akMenu').focus();
 PAPAN(null);SUARA.ucap('narator','Ingat ya. '+S.c.pesan);sfx('bintang');for(let i=0;i<n;i++)setTimeout(()=>sfx('bintang'),i*250);
 /* konfeti */
 for(let i=0;i<36;i++)P.push({e:['🎉','✨','⭐','🎊'][i%4],x:Math.random()*cvW,y:-20-Math.random()*cvH*.3,vx:(Math.random()-.5)*60,vy:90+Math.random()*140,age:-Math.random()*.8,life:3.2,sz:cvH*.05,rot:0})}
function keMenu(){SUARA.diam();PAPAN(null);$('akhir').classList.remove('on');mode='menu';$('app').className='menu';$('bKeluar').hidden=true;$('sub').textContent=SUB;resetA();P=[];cam.tx=.5;cam.tz=1;bgKind='halaman';tampil('vHub');clearInterval(ketik);S=null}
$('bKeluar').onclick=()=>{sfx('klik');tirai('Kembali ke menu','🏠',null,null);setTimeout(keMenu,reduce?0:650)};
$('akMenu').onclick=()=>{sfx('klik');keMenu()};
$('akUlang').onclick=()=>{sfx('klik');const i=S.idx;$('akhir').classList.remove('on');mulaiCerita(i)};
$('akNext').onclick=()=>{sfx('klik');const i=S.idx+1;$('akhir').classList.remove('on');mulaiCerita(i)};
addEventListener('keydown',e=>{if(!root.isConnected)return;if(!S&&mode==='main')return;
 if(mode==='main'){if($('vDlg').classList.contains('on')&&(e.key===' '||e.key==='Enter')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();tapDialog()}
  if($('vPil').classList.contains('on')&&['1','2','3'].includes(e.key)){const b=$('pRow').children[+e.key-1];b&&!b.disabled&&b.click()}
  if(e.key==='Escape'&&!$('akhir').classList.contains('on'))$('bKeluar').click()}});

/* ---------- menu ---------- */
function gambarKepala(cvs,id){const w=cvs.width=cvs.height=Math.round(72*Math.min(2,devicePixelRatio||1));const c=cvs.getContext('2d');const s=w/34;PPOrang.draw(c,w/2,w*.5+73*s,s,PPOrang.CHARS[id].o,0,{jalan:false,arah:'bawah',bicara:0})}
function bangunMenu(){const tk=$('tokoh');tk.innerHTML='';AVATAR.forEach(([id,nm])=>{const b=el('button','tk','<canvas aria-hidden="true"></canvas><span>'+nm+'</span>');b.type='button';b.setAttribute('aria-pressed',id===avatar);gambarKepala(b.querySelector('canvas'),id);b.onclick=()=>{avatar=id;sfx('klik');[...tk.children].forEach((x,i)=>x.setAttribute('aria-pressed',AVATAR[i][0]===id))};tk.appendChild(b)});
 const cr=$('cer');cr.innerHTML='';CERITA.forEach((c,i)=>{const b=el('button','ct','<span class="ic">'+c.ikon+'</span><b>'+c.judul+'</b><span class="bt" aria-label="'+(bintang[c.id]||0)+' dari 3 bintang"></span>');b.type='button';b.onclick=()=>{sfx('klik');mulaiCerita(i)};cr.appendChild(b)});hitung()}
function hitung(){let tot=0;CERITA.forEach((c,i)=>{const n=bintang[c.id]||0;tot+=n;const bt=$('cer').children[i];if(bt)bt.querySelector('.bt').innerHTML=[1,2,3].map(k=>k<=n?'<i>★</i>':'★').join('')});$('nBin').textContent=tot}
HUB.forEach(([k,ic,nm])=>{const b=el('button',null,'<b>'+ic+'</b>'+nm);b.type='button';b.onclick=()=>CeritaPilihan.navigasi(k,nm);$('hub').appendChild(b)});
addEventListener('pointerdown',()=>sfx('x'),{once:true});
bangunMenu();requestAnimationFrame(bingkai);
window.__cp={mulai:i=>mulaiCerita(i),lanjut:()=>tapDialog(),pilih:i=>pilih(i),get S(){return S},get mode(){return mode}};

 }
};
global.CeritaPilihan=CeritaPilihan;
})(window);
