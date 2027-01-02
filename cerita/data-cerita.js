/* Data Cerita Pilihan - Teorema Pythagoras. Tambah cerita baru lewat buat({...}). */
(function(){
const f=n=>n.toLocaleString('id-ID');
/* perkalian n × n diurai */
function kali(n){if(n<10)return[n+'² = '+n+' × '+n+' = <b>'+n*n+'</b>'];
 const p=Math.floor(n/10)*10,s=n%10;
 if(!s)return[n+'² = '+n+' × '+n,(p/10)+' × '+(p/10)+' = '+(p/10)**2+', lalu tempel dua nol',n+'² = <b>'+f(n*n)+'</b>'];
 return[n+'² = '+n+' × '+n,n+' × '+p+' = '+f(n*p),n+' × '+s+' = '+f(n*s),f(n*p)+' + '+f(n*s)+' = <b>'+f(n*n)+'</b>']}
/* tambah / kurang bertahap */
function hitungBertahap(x,y,tambah){const bag=[];for(let m=10000;m>=1;m/=10){const d=Math.floor(y/m)%10;if(d)bag.push(d*m)}
 let v=x;const L=bag.map(b=>{const a=v;v=tambah?v+b:v-b;return f(a)+(tambah?' + ':' − ')+f(b)+' = '+f(v)});
 L.push(f(x)+(tambah?' + ':' − ')+f(y)+' = <b>'+f(v)+'</b>');return L}
/* cara mencari akar kuadrat */
function akar(r){const x=r*r;
 if(r<10){const L=['Cari angka yang dikali dirinya sendiri = '+x];for(let i=Math.max(1,r-2);i<=r;i++)L.push(i+' × '+i+' = '+i*i+(i===r?' ✔ pas!':' ✘ kurang'));L.push('√'+x+' = <b>'+r+'</b>');return L}
 if(r%10===0)return['√'+f(x)+' = √('+f(x/100)+' × 100)','√'+f(x/100)+' = '+r/10+', karena '+r/10+' × '+r/10+' = '+f(x/100),'√100 = 10','√'+f(x)+' = '+r/10+' × 10 = <b>'+r+'</b>'];
 const lo=Math.floor(r/10)*10,hi=lo+10,d=x%10,k=[...Array(10).keys()].filter(i=>i*i%10===d);
 return['Jepit dulu: '+lo+'² = '+f(lo*lo)+' dan '+hi+'² = '+f(hi*hi),f(x)+' ada di antaranya, jadi akarnya '+lo+' sampai '+hi,'Angka terakhir '+f(x)+' adalah '+d+', jadi akarnya berakhiran '+k.join(' atau '),'Cek: '+r+' × '+r+' = '+f(x)+' ✔','√'+f(x)+' = <b>'+r+'</b>']}
const NM={a:'alas',b:'tegak',c:'miring'};
function buat(d){const{a,b,c,u,cari,teman}=d,v=d[cari],t=cari==='c',x=cari==='a'?'b':'a';
 const p=t?a:c,q=t?b:d[x],np=t?'alas':'miring',nq=t?'tegak':NM[x],hasilKuadrat=v*v,op=t?' + ':' − ';
 const rumus=NM[cari]+'² = '+np+'²'+op+nq+'²';
 const P=(judul,baris)=>({judul,baris});
 const say=(who,tx,extra)=>Object.assign({say:[who,tx]},extra||{});
 const awal=d.awal.map((s,i)=>Object.assign(say(s[0],s[1]),i===0?{a:{kamu:{x:-.1,to:.09,pose:'idle',emo:null},[teman]:{x:-.25,to:.23,pose:'idle',emo:null}},adegan:{tahu:false,sorot:null},papan:null}:{a:{[s[0]==='narator'?'kamu':s[0]]:{pose:i%2?'tunjuk':'mikir'}}}));
 awal[awal.length-1].adegan={tahu:false,sorot:cari};
 const benar=[
  say('kamu','Kita mulai dari yang diketahui. Yang dicari sisi '+NM[cari]+'.',{a:{kamu:{pose:'sapa',emo:'💡'},[teman]:{pose:'idle',emo:null}},papan:P('Langkah 1 · Diketahui',[np+' = '+p+' '+u,nq+' = '+q+' '+u,'Ditanya: sisi <b>'+NM[cari]+'</b> = ?'])}),
  say(teman,t?'Sisi miring itu paling panjang, jadi kuadratnya kita jumlahkan.':'Yang dicari bukan sisi miring, jadi kuadrat sisi miring kita kurangi.',{a:{[teman]:{pose:'tunjuk',emo:null}},papan:P('Langkah 2 · Pilih rumus',['miring² = alas² + tegak²','Untuk mencari '+NM[cari]+':','<b>'+rumus+'</b>',NM[cari]+'² = '+p+'²'+op+q+'²'])}),
  say('kamu','Kuadrat artinya angka dikali dirinya sendiri. Kita hitung '+p+' kali '+p+'.',{a:{kamu:{pose:'mikir',emo:'✏️'},[teman]:{pose:'idle'}},papan:P('Langkah 3 · Kuadrat '+p,kali(p))}),
  say(teman,'Sekarang giliran '+q+' kali '+q+'. Ingat, '+q+' kuadrat bukan '+q+' kali 2!',{a:{[teman]:{pose:'mikir',emo:'✏️'},kamu:{pose:'idle',emo:null}},papan:P('Langkah 4 · Kuadrat '+q,kali(q))}),
  say('kamu',(t?'Jumlahkan ':'Kurangkan ')+f(p*p)+(t?' dengan ':' dengan ')+f(q*q)+', pelan-pelan dari angka besar.',{a:{kamu:{pose:'tunjuk',emo:null},[teman]:{emo:null}},papan:P('Langkah 5 · '+(t?'Jumlahkan':'Kurangkan'),hitungBertahap(p*p,q*q,t).concat([NM[cari]+'² = '+f(hasilKuadrat)]))}),
  say(teman,'Terakhir, cari akarnya. Akar itu kebalikan dari kuadrat.',{a:{[teman]:{pose:'sapa'},kamu:{pose:'mikir',emo:'🤔'}},papan:P('Langkah 6 · Cari akar '+f(hasilKuadrat),akar(v))}),
  say('kamu',d.jawab,{a:{kamu:{pose:'senang',emo:'🎉'},[teman]:{pose:'senang',emo:'😄'}},adegan:{tahu:true,sorot:cari},fx:[['bintang','kamu'],['nada',teman]],papan:P('Jawaban ✔',['<b>Sisi '+NM[cari]+' = '+v+' '+u+'</b>','Cek: '+a+'² + '+b+'² = '+c+'²',f(a*a)+' + '+f(b*b)+' = '+f(c*c)+' ✔'])}),
  say(teman,d.tutup,{a:{[teman]:{pose:'senang',emo:'👍'}},fx:[['hati',teman]]})];
 const salah=(tx,balas,baris)=>[say('kamu',tx,{a:{kamu:{pose:'sapa',emo:'😅'}},papan:P('Coba kita periksa',baris)}),say(teman,balas,{a:{[teman]:{pose:'mikir',emo:'😟'},kamu:{pose:'sedih'}},fx:[['sedih','kamu']]})];
 const jl=t?a+b:c-d[x];
 const opsi=[
  {e:'➕',t:t?'Jumlahkan saja: '+a+' + '+b:'Kurangi saja: '+c+' − '+d[x],benar:false,hasil:salah('Gampang! Jawabannya '+jl+' '+u+', kan?','Belum tepat. Sisinya harus dikuadratkan dulu, baru dihitung.',['Jawabanmu: '+jl+' '+u,f(jl)+'² = '+f(jl*jl),'Seharusnya '+NM[cari]+'² = '+f(hasilKuadrat),f(jl*jl)+' ≠ '+f(hasilKuadrat)+' ✘']),kenapa:'Panjang sisi tidak boleh langsung dijumlah atau dikurang. Kuadratkan dulu.'},
  {e:'📐',t:'Pakai '+rumus,benar:true,hasil:benar,kenapa:'Rumusnya tepat! '+NM[cari][0].toUpperCase()+NM[cari].slice(1)+' = '+v+' '+u+'.'},
  {e:'🔁',t:'Pakai '+NM[cari]+'² = '+np+'²'+(t?' − ':' + ')+nq+'²',benar:false,hasil:salah(t?'Aku kurangkan kuadratnya.':'Aku jumlahkan kuadratnya.',t?'Lho, masa sisi miring jadi lebih pendek? Sisi miring itu yang paling panjang.':'Lho, hasilnya lebih panjang dari sisi miring. Itu tidak mungkin!',[p+'² = '+f(p*p),q+'² = '+f(q*q),f(p*p)+(t?' − ':' + ')+f(q*q)+' = '+f(t?Math.abs(p*p-q*q):p*p+q*q),'Tidak cocok dengan segitiganya ✘']),kenapa:t?'Mencari sisi miring: kuadratnya DIJUMLAHKAN.':'Mencari sisi '+NM[cari]+': kuadrat sisi miring DIKURANGI.'}];
 /* urutan pilihan diputar supaya jawaban tidak selalu sama letaknya */
 for(let i=0;i<d.putar;i++)opsi.push(opsi.shift());
 return{id:d.id,judul:d.judul,ikon:d.ikon,bg:d.bg,sisi:{a,b,c,u,cari},awal,tanya:d.tanya,opsi,pesan:'Sisi '+NM[cari]+': '+rumus+'. '+(t?'Sisi miring selalu paling panjang.':'Sisi miring dikurangi sisi yang diketahui, dalam bentuk kuadrat.')}}
window.DATA_CERITA=[
 buat({id:'pintas',judul:'Jalan Pintas ke Sekolah',ikon:'🏫',bg:'jalan',a:120,b:90,c:150,u:'m',cari:'c',teman:'bela',putar:0,
  awal:[['narator','Pukul 06.50. Bel sekolah bunyi sepuluh menit lagi!'],['bela','Aduh! Kalau lewat jalan biasa, kita ke timur 120 meter lalu ke utara 90 meter.'],['kamu','Lihat, ada jalan setapak menyilang di taman. Berapa meter panjangnya, ya?']],
  tanya:'Bagaimana menghitung panjang jalan pintas?',jawab:'Jalan pintasnya 150 meter. Lewat jalan biasa 210 meter, jadi kita hemat 60 meter!',tutup:'Yes! Kita sampai sebelum bel berbunyi!'}),
 buat({id:'futsal',judul:'Lari Menyilang Lapangan',ikon:'⚽',bg:'lapangan',a:16,b:12,c:20,u:'m',cari:'c',teman:'dimas',putar:1,
  awal:[['narator','Sore hari, latihan futsal. Pelatih menyuruh lari dari pojok ke pojok lapangan.'],['dimas','Panjang lapangan 16 meter, lebarnya 12 meter. Aku capek duluan membayangkannya!'],['kamu','Kalau lari menyilang, sebenarnya berapa meter?']],
  tanya:'Bagaimana menghitung jarak menyilang?',jawab:'Jarak menyilangnya 20 meter. Lebih pendek daripada lewat pinggir yang 28 meter!',tutup:'Kalau begitu aku lewat tengah saja. Ayo lomba!'}),
 buat({id:'kucing',judul:'Menolong Kucing di Atap',ikon:'🐱',bg:'rumah',a:5,b:12,c:13,u:'m',cari:'a',teman:'sari',putar:2,
  awal:[['narator','Si Mochi, kucing Sari, terjebak di atap rumah.'],['sari','Tinggi atapnya 12 meter, dan tangga kita 13 meter.'],['kamu','Berapa jauh kaki tangga harus ditaruh dari dinding supaya ujungnya pas di atap?']],
  tanya:'Bagaimana menghitung jarak kaki tangga?',jawab:'Kaki tangga kita taruh 5 meter dari dinding. Mochi, tunggu ya!',tutup:'Mochi selamat! Terima kasih sudah menghitung dengan teliti.'}),
 buat({id:'atap',judul:'Rangka Atap Rumah',ikon:'🏠',bg:'bangun',a:8,b:6,c:10,u:'m',cari:'a',teman:'rizal',putar:0,
  awal:[['narator','Pak Rizal sedang membangun rumah. Kamu ikut melihat rangka atapnya.'],['rizal','Kayu miringnya 10 meter, tiang tengahnya 6 meter.'],['rizal','Kayu dasar yang mendatar harus dipotong berapa meter, ya?']],
  tanya:'Bagaimana menghitung panjang kayu dasar?',jawab:'Setengah kayu dasarnya 8 meter. Jadi lebar rumahnya 16 meter, Pak!',tutup:'Pintar sekali! Kayunya tidak jadi terbuang.'}),
 buat({id:'antena',judul:'Tiang Antena',ikon:'📡',bg:'antena',a:9,b:12,c:15,u:'m',cari:'b',teman:'ujang',putar:1,
  awal:[['narator','Antena TV di rumah Ujang miring tertiup angin. Harus diikat kawat.'],['ujang','Kawatnya 15 meter, dan pasaknya 9 meter dari kaki tiang.'],['kamu','Berarti kawat diikat di ketinggian berapa?']],
  tanya:'Bagaimana menghitung tinggi tiang?',jawab:'Kawat diikat di ketinggian 12 meter. Antenanya sekarang berdiri tegak!',tutup:'Hore, gambar TV-nya jernih lagi!'}),
 buat({id:'layang',judul:'Layang-layang di Pantai',ikon:'🪁',bg:'pantai',a:8,b:15,c:17,u:'m',cari:'b',teman:'maria',putar:2,
  awal:[['narator','Liburan di pantai. Angin kencang, layang-layang terbang tinggi.'],['maria','Benangnya sudah terulur 17 meter.'],['kamu','Dan jarakku ke bawah layang-layang 8 meter. Setinggi apa layang-layangnya?']],
  tanya:'Bagaimana menghitung tinggi layang-layang?',jawab:'Layang-layang kita setinggi 15 meter. Setinggi gedung lima lantai!',tutup:'Wah, matematika ternyata seru kalau dipakai bermain!'})
];
window.DATA_TOKOH={
 avatar:[['siswa','Anak laki-laki'],['siswi','Anak perempuan'],['siswi_hijab','Berhijab'],['joni','Joni']],
 nama:{kamu:'Kamu',bela:'Bela',maria:'Maria',dimas:'Dimas',sari:'Sari',mario:'Mario',rizal:'Pak Rizal',ujang:'Ujang',narator:''},
 warna:{kamu:'#2f9bd6',bela:'#ec5f8c',maria:'#8e44ad',dimas:'#00838f',sari:'#43a047',mario:'#d32f2f',rizal:'#8d5524',ujang:'#ef6c00'}
};
})();
