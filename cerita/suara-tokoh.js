/* Suara tiap tokoh: suara baca (speechSynthesis, nada & tempo beda) + bunyi "ocehan" khas bila suara baca tidak ada */
(function(){
const T={narator:{pitch:1,rate:1,f:330,w:'sine'},kamu:{pitch:1.2,rate:1.05,f:520,w:'triangle'},bela:{pitch:1.6,rate:1.1,f:760,w:'triangle'},maria:{pitch:1.4,rate:.95,f:660,w:'sine'},
 dimas:{pitch:.85,rate:1.1,f:250,w:'square'},sari:{pitch:1.8,rate:1,f:880,w:'sine'},mario:{pitch:.75,rate:1,f:220,w:'triangle'},rizal:{pitch:.5,rate:.9,f:150,w:'sawtooth'},ujang:{pitch:.95,rate:1.15,f:390,w:'square'}};
let TW=window;try{if(parent!==window&&parent.speechSynthesis)TW=parent}catch(e){}
let on=true,ac=null,baca=false,kini=null,antri=null,jalur=[];
/* suara rekaman (folder suara/). Satu pemutar dipakai terus supaya HP mengizinkan bunyi setelah sentuhan pertama */
const P=new Audio();let buka=false;const HENING='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const alamat=n=>window.DATA_SUARA?window.DATA_SUARA[n]:'suara/'+n;
const izin=()=>{if(buka)return;buka=true;ctx();if(!baca){P.src=HENING;P.play().catch(()=>{buka=false})}};
addEventListener('pointerdown',izin,true);addEventListener('keydown',izin,true);
function putar(){const n=jalur.shift();if(!n){baca=false;return}baca=true;P.onended=putar;P.onerror=()=>{baca=false};P.src=alamat(n);P.play().catch(()=>{baca=false})}
const rapi=s=>s.replace(/<[^>]+>/g,'').replace(/²/g,' kuadrat').replace(/√/g,' akar ').replace(/×/g,' kali ').replace(/−/g,' dikurangi ').replace(/\+/g,' ditambah ').replace(/≠/g,' tidak sama dengan ').replace(/=/g,' sama dengan ').replace(/[✔✘]/g,'').replace(/(\d)\s*m\b/g,'$1 meter').replace(/\p{Extended_Pictographic}/gu,'');
function ctx(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C()}if(ac&&ac.state==='suspended')ac.resume();return ac}
window.SUARA={
 atur(v){on=v;if(!v)this.diam()},
 diam(){kini=null;baca=false;jalur=[];P.onended=P.onerror=null;P.pause();try{TW.speechSynthesis.cancel()}catch(e){}},
 ucap(who,teks){this.diam();const D=window.DAFTAR_SUARA||{},papan=antri;antri=null;if(!on)return;
  if(D[who+'|'+teks]){jalur=[D[who+'|'+teks]];if(papan&&D[papan])jalur.push(D[papan]);putar();return}
  if(!TW.speechSynthesis)return;const p=T[who]||T.narator;
  try{const u=kini=new TW.SpeechSynthesisUtterance(rapi(teks));u.lang='id-ID';u.pitch=p.pitch;u.rate=p.rate;
   const V=TW.speechSynthesis.getVoices().filter(v=>/^id/i.test(v.lang));if(V.length)u.voice=V[Object.keys(T).indexOf(who)%V.length];
   u.onstart=()=>{if(kini===u)baca=true};u.onend=u.onerror=()=>{if(kini===u)baca=false};TW.speechSynthesis.resume();TW.speechSynthesis.speak(u)}catch(e){}},
 bip(who,n){if(!on||baca||n%3)return;const a=ctx();if(!a)return;const p=T[who]||T.narator,o=a.createOscillator(),g=a.createGain(),s=a.currentTime;
  o.type=p.w;o.frequency.value=p.f*(1+((n*7)%5-2)*.05);g.gain.setValueAtTime(p.w==='square'||p.w==='sawtooth'?.025:.07,s);g.gain.exponentialRampToValueAtTime(.001,s+.08);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.09)}
};
/* papan hitung */
window.PAPAN=function(d){antri=d&&d.baris?'papan|'+d.judul+'|'+d.baris.join('|'):null;let el=document.getElementById('papan');const pg=document.getElementById('pg');if(!pg)return;
 if(!el){el=document.createElement('div');el.id='papan';pg.appendChild(el)}
 if(!d){el.className='';el.innerHTML='';return}
 el.className='on';el.innerHTML='<h4>'+d.judul+'</h4><ol>'+d.baris.map((b,i)=>'<li style="animation-delay:'+(i*.8+.2)+'s">'+b+'</li>').join('')+'</ol>';
 const ol=el.querySelector('ol');ol.scrollTop=0;[...ol.children].forEach(li=>li.addEventListener('animationstart',()=>{ol.scrollTop=Math.max(0,li.offsetTop+li.offsetHeight-ol.offsetTop-ol.clientHeight)}))};
})();
