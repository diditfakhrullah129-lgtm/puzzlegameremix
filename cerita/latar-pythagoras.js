/* Latar adegan Pythagoras (digambar dengan kode, tanpa file gambar) */
(function(){
const sn=Math.sin,rnd=i=>{const v=sn(i*91.7)*43758.5;return v-Math.floor(v)};
let c,W,H,gy,t;
const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const V=(y0,y1,...s)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const Hz=(x0,x1,...s)=>{const g=c.createLinearGradient(x0,0,x1,0);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const P=(p,f)=>{c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill()};
const O=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
const L=(x,y,X,Y,s,w)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
const sinar=(x,y,r,rgb,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');R(x-r,y-r,r*2,r*2,g)};
function langit(a,b){R(0,0,W,H,V(0,gy,a,b));sinar(W*.1,H*.14,H*.3,'255,240,170',.9);O(W*.1,H*.14,H*.05,H*.05,'#fff4b0');
 for(let i=0;i<4;i++){const x=((i*.31+t*.008)%1.3)*W-W*.15,y=H*(.09+rnd(i)*.17);for(let j=0;j<6;j++)sinar(x+j*H*.05,y-sn(j*.65)*H*.035,H*.075,'255,255,255',.85)}}
function gunung(){P([[0,gy],[0,H*.58],[W*.14,H*.4],[W*.24,H*.53],[W*.4,H*.34],[W*.56,H*.55],[W*.72,H*.38],[W*.88,H*.52],[W,H*.43],[W,gy]],V(H*.34,gy,'#6f9db8','#a9cbb8'));
 P([[0,gy],[0,H*.66],[W*.2,H*.57],[W*.38,H*.69],[W*.62,H*.59],[W*.82,H*.7],[W,H*.61],[W,gy]],V(H*.57,gy,'#4f8a5b','#79ae6a'))}
function pohon(x,y,s){R(x-H*.012*s,y-H*.14*s,H*.024*s,H*.14*s,Hz(x-H*.012*s,x+H*.012*s,'#8a5a34','#4e311c'));for(const[a,b,r,k]of[[0,-.2,.085,'#2c7a3a'],[-.065,-.155,.06,'#358a42'],[.065,-.16,.063,'#358a42'],[.005,-.265,.058,'#429b4c']])O(x+a*H*s,y+b*H*s,r*H*s,r*H*s*.9,k);sinar(x-H*.03*s,y-H*.25*s,H*.07*s,'210,255,150',.45)}
function tanah(a,b){R(0,gy,W,H-gy,V(gy,H,a,b));for(let i=0;i<160;i++){const x=rnd(i)*W,y=gy+rnd(i+1)*(H-gy);L(x,y,x+2,y-H*.012,'rgba(20,70,20,.35)',2)}}
function tangga(A,T){const dx=T[0]-A[0],dy=T[1]-A[1],d=Math.hypot(dx,dy),nx=-dy/d*H*.018,ny=dx/d*H*.018,n=Math.round(d/(H*.04));
 for(let i=1;i<n;i++){const x=A[0]+dx*i/n,y=A[1]+dy*i/n;L(x-nx,y-ny,x+nx,y+ny,'#c58b4c',H*.008)}
 for(const s of[-1,1]){L(A[0]+nx*s+4,A[1]+ny*s+4,T[0]+nx*s+4,T[1]+ny*s+4,'rgba(0,0,0,.25)',H*.012);L(A[0]+nx*s,A[1]+ny*s,T[0]+nx*s,T[1]+ny*s,'#8a5428',H*.012)}}
function geo(q){const mw=W*.24,mh=H*.54,s=Math.min(mw/q.a,mh/q.b),aw=Math.max(W*.1,q.a*s),x=W*.555;return{A:[x-aw,gy],S:[x,gy],T:[x,gy-q.b*s]}}
function tulis(s,x,y,f){c.font='800 '+H*.034+'px Poppins,sans-serif';const w=c.measureText(s).width+H*.04;x=Math.max(w/2+4,Math.min(W-w/2-4,x));c.fillStyle=f;c.beginPath();c.roundRect(x-w/2,y-H*.03,w,H*.06,H*.03);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y+1)}
function segitiga(q,k){const{A,S,T}=geo(q);const sisi={a:[A,S,'#17b34a','alas'],b:[S,T,'#1976e8','tegak'],c:[A,T,'#ff8a00','miring']};
 P([A,S,T],'rgba(255,255,255,.14)');
 for(const n in sisi){const[p,r,w]=sisi[n],on=k.sorot===n;c.save();c.shadowColor=w;c.shadowBlur=on?H*.035+sn(t*6)*6:6;L(p[0],p[1],r[0],r[1],w,on?H*.014:H*.008);c.restore();if(on)L(p[0],p[1],r[0],r[1],'#fff',2)}
 c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(S[0]-H*.03,S[1]-H*.03,H*.03,H*.03);
 const v=n=>sisi[n][3]+' = '+(n===q.cari&&!k.tahu?'?':q[n]+' '+q.u);
 tulis(v('a'),(A[0]+S[0])/2,gy+H*.055,'#11883a');tulis(v('b'),S[0]+W*.065,(S[1]+T[1])/2,'#1560bd');tulis(v('c'),(A[0]+T[0])/2-W*.07,(A[1]+T[1])/2-H*.03,'#d96f00')}
const LATAR={
 jalan(q){const{A,S,T}=geo(q);langit('#63b4f2','#e3f5ff');gunung();const top=T[1]-H*.02;R(0,top+H*.04,W,H,V(top,H,'#8cc672','#4f9a45'));
  const jln=(p,r)=>{L(p[0],p[1],r[0],r[1],'#d9d4c7',H*.085);L(p[0],p[1],r[0],r[1],'#585d66',H*.066);c.setLineDash([H*.025,H*.025]);L(p[0],p[1],r[0],r[1],'#f4e27a',3);c.setLineDash([])};jln([0,gy],S);jln(S,T);
  L(A[0],A[1],T[0],T[1],'#d8b47a',H*.05);
  const sx=T[0]+W*.015,sy=T[1]+H*.02;R(sx,sy-H*.1,W*.13,H*.12,'#fbe8b8');P([[sx-W*.01,sy-H*.1],[sx+W*.065,sy-H*.18],[sx+W*.14,sy-H*.1]],'#b63c2a');for(let i=0;i<4;i++)R(sx+W*.012+i*W*.029,sy-H*.075,W*.018,H*.04,'#6fb2de');
  for(const[x,y,s]of[[.04,.62,.8],[.31,.46,.6],[.62,.72,1],[.75,.55,.7],[.9,.7,1],[.17,.56,.6]])pohon(W*x,H*y,s)},
 lapangan(q){const{A,S,T}=geo(q);langit('#f6a45c','#ffe7bd');R(0,T[1]-H*.1,W,H*.1,'#6b4d6e');for(let i=0;i<90;i++)O(i/90*W,T[1]-H*.07+(i%3)*H*.022+(sn(t*5+i)>.8?-4:0),H*.012,H*.015,['#ffd166','#ef476f','#06d6a0','#fff'][i%4]);
  R(0,T[1],W,H,V(T[1],H,'#2f8c45','#1f6b33'));for(let i=0;i<8;i+=2)P([[W*i/8,T[1]],[W*(i+1)/8,T[1]],[W*(i+1)/8,H],[W*i/8,H]],'rgba(255,255,255,.07)');
  c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(A[0],T[1],S[0]-A[0],S[1]-T[1]);c.beginPath();c.ellipse((A[0]+S[0])/2,(T[1]+S[1])/2,H*.08,H*.08,0,0,7);c.stroke();
  for(const x of[A[0]-W*.012,S[0]+W*.002])c.strokeRect(x,(T[1]+S[1])/2-H*.07,W*.01,H*.14);
  const p=(t*.18)%1,bx=A[0]+(T[0]-A[0])*p,by=A[1]+(T[1]-A[1])*p-Math.abs(sn(t*8))*H*.015;O(bx,by,H*.018,H*.018,'#fff');O(bx+sn(t*9)*4,by,H*.007,H*.007,'#222')},
 rumah(q){const{A,S,T}=geo(q);langit('#6dbdf0','#eaf8ff');gunung();pohon(W*.03,gy,1.5);tanah('#78bd5a','#417f34');
  const x=S[0],w=W*.2;R(x,T[1],w,gy-T[1],Hz(x,x+w,'#f6dcae','#d6b076'));for(let y=T[1]+H*.03;y<gy;y+=H*.028)L(x,y,x+w,y,'rgba(110,70,30,.16)',1.5);
  P([[x-W*.015,T[1]+4],[x+w/2,T[1]-H*.16],[x+w+W*.015,T[1]+4]],V(T[1]-H*.16,T[1],'#d4603c','#8e3018'));
  for(const[dx,dy]of[[.18,.14],[.6,.14]]){const wx=x+w*dx,wy=T[1]+(gy-T[1])*dy;R(wx-4,wy-4,w*.23+8,H*.11+8,'#fff');R(wx,wy,w*.23,H*.11,V(wy,wy+H*.11,'#bfe6fb','#4888b5'));L(wx+w*.115,wy,wx+w*.115,wy+H*.11,'#fff',3)}
  R(x+w*.38,gy-H*.16,w*.24,H*.16,Hz(x+w*.38,x+w*.62,'#8a5530','#55301a'));O(x+w*.57,gy-H*.08,4,4,'#ffd45a');pohon(W*.8,gy,1.2);tangga(A,T);
  const kx=x+W*.022,ky=T[1]-H*.035;O(kx,ky,H*.038,H*.028,'#f29b38');O(kx-H*.028,ky-H*.028,H*.024,H*.023,'#f29b38');P([[kx-H*.05,ky-H*.04],[kx-H*.045,ky-H*.07],[kx-H*.028,ky-H*.05]],'#f29b38');P([[kx-H*.01,ky-H*.044],[kx-H*.005,ky-H*.07],[kx-H*.028,ky-H*.05]],'#f29b38');O(kx-H*.036,ky-H*.03,3,3,'#222');O(kx-H*.019,ky-H*.03,3,3,'#222');L(kx+H*.035,ky,kx+H*.07,ky-H*.04+sn(t*3)*H*.018,'#f29b38',H*.012)},
 bangun(q){const{A,S,T}=geo(q);langit('#79bdee','#fdf1d8');gunung();tanah('#c9a46c','#8c6a3e');
  const x=S[0],kiri=A[0],kanan=2*x-A[0],bw=kanan-kiri;R(kiri+bw*.04,gy,bw*.92,H*.07,'#a8a29a');
  for(let y=gy;y<gy+H*.07;y+=H*.023)for(let i=kiri+bw*.04;i<kanan-bw*.06;i+=W*.035)R(i+((y/H*43|0)%2)*W*.015,y,W*.032,H*.02,'#b5533a');
  for(const[p,r]of[[A,T],[T,[kanan,gy]],[[kiri,gy],[kanan,gy]],[S,T],[[x,gy],[(x+kanan)/2,(gy+T[1])/2]]]){L(p[0]+4,p[1]+5,r[0]+4,r[1]+5,'rgba(0,0,0,.25)',H*.024);L(p[0],p[1],r[0],r[1],'#b9814a',H*.024);L(p[0],p[1]-3,r[0],r[1]-3,'#d9a870',H*.005)}
  for(let i=0;i<4;i++)R(W*.74,gy+H*.02+i*H*.022,W*.14,H*.018,i%2?'#b9814a':'#c8935a');pohon(W*.94,gy,1.1);pohon(W*.03,gy,1)},
 antena(q){const{A,S,T}=geo(q);langit('#4d8fdc','#cfe8ff');for(let i=0;i<12;i++){const x=i*W/12,h=H*(.1+rnd(i)*.18);R(x,gy-h,W/13,h,'#8ba3bd');for(let y=gy-h+8;y<gy-8;y+=H*.035)for(let k=0;k<3;k++)R(x+8+k*W*.022,y,W*.012,H*.018,'rgba(255,255,255,.35)')}
  tanah('#76b85a','#3f7d34');pohon(W*.04,gy,1.3);const x=S[0];R(x+W*.02,gy-H*.2,W*.17,H*.2,'#e8d3a8');P([[x,gy-H*.2],[x+W*.105,gy-H*.3],[x+W*.21,gy-H*.2]],'#3f6f9f');R(x+W*.04,gy-H*.15,W*.04,H*.07,'#7cc0ea');R(x+W*.13,gy-H*.12,W*.035,H*.12,'#6d4526');
  R(x-H*.012,T[1],H*.024,gy-T[1],Hz(x-H*.012,x+H*.012,'#f2f4f6','#7d8793'));for(let i=0;i<4;i++){L(x-W*.035+i*4,T[1]-H*.02-i*H*.022,x+W*.035-i*4,T[1]-H*.02-i*H*.022,'#c9d1d9',4)}L(x,T[1],x,T[1]-H*.1,'#c9d1d9',5);
  for(let i=1;i<4;i++){c.strokeStyle='rgba(255,255,255,'+(1-((t+i/3)%1))+')';c.lineWidth=3;c.beginPath();c.arc(x,T[1]-H*.08,H*.03+((t+i/3)%1)*H*.07,-2.4,-.7);c.stroke()}
  L(A[0],A[1],T[0],T[1],'#5b6570',5);P([[A[0]-9,gy-H*.03],[A[0]+9,gy-H*.03],[A[0],gy+H*.02]],'#6d5136')},
 pantai(q){const{A,S,T}=geo(q);langit('#57b0f0','#dff4ff');R(0,H*.54,W,H*.2,V(H*.54,H*.74,'#0d86bd','#62dcd8'));for(let i=0;i<40;i++){const x=(rnd(i)*W+t*22)%W,y=H*.56+rnd(i+2)*H*.16;L(x,y,x+W*.025,y,'rgba(255,255,255,.55)',2.5)}
  R(0,H*.72,W,H*.28,V(H*.72,H,'#ffe6ad','#d9a862'));for(let i=0;i<120;i++)O(rnd(i)*W,H*.74+rnd(i+5)*H*.25,2,1.5,'rgba(140,90,40,.35)');
  for(const[x,s]of[[.03,1],[.93,.85]]){const px=W*x,py=gy,ty=gy-H*.4*s;L(px,py,px+W*.02,ty,'#8a5a32',H*.026*s);for(let i=0;i<6;i++){const a=Math.PI+i*Math.PI/5;c.strokeStyle=i%2?'#1f8a45':'#2fa85a';c.lineWidth=H*.022*s;c.beginPath();c.moveTo(px+W*.02,ty);c.quadraticCurveTo(px+W*.02+Math.cos(a)*H*.12*s,ty+sn(a)*H*.15*s-H*.03,px+W*.02+Math.cos(a)*H*.2*s,ty+sn(a)*H*.07*s+H*.06+sn(t+i)*4);c.stroke()}}
  const x=T[0]+sn(t*1.6)*5,y=T[1]+sn(t*2.3)*4,k=H*.055;L(A[0],A[1],x,y,'#fff',2.5);P([[x,y-k*1.3],[x+k,y],[x,y+k*.8],[x-k,y]],'#e8384f');P([[x,y-k*1.3],[x+k,y],[x,y]],'#ffd23f');P([[x,y+k*.8],[x-k,y],[x,y]],'#2bb3e0');for(let i=1;i<7;i++)O(x+i*k*.3+sn(t*6-i)*6,y+k*.8+i*k*.32,k*.2,k*.1,i%2?'#ffd23f':'#e8384f')}
};
window.LATAR_PYTHAGORAS=function(ctx,w,h,waktu,kind,keadaan,q){if(!LATAR[kind]||!q)return false;c=ctx;W=w;H=h;gy=H*.8;t=waktu;LATAR[kind](q);segitiga(q,keadaan);return true};
})();
