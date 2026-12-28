/** Panel admin: isi situs disimpan sebagai data.json di repo GitHub lewat API resmi GitHub. */
import { e, saring, meta, HALAMAN, bannerAwal, amankan } from '../bersama.js?v=24';

// Tolak bila halaman ini ditempelkan di dalam situs lain (clickjacking).
if (window.top !== window.self) {
    document.documentElement.textContent = 'Panel admin tidak bisa dibuka di dalam situs lain.';
    throw new Error('Panel dibuka di dalam bingkai');
}


const S={"ikon": {"heart": "Hati", "academic-cap": "Topi toga", "sun": "Matahari", "trophy": "Piala", "moon": "Bulan sabit", "book-open": "Buku", "shield-check": "Perisai", "light-bulb": "Lampu ide", "users": "Orang", "star": "Bintang", "home-modern": "Gedung", "globe-asia-australia": "Bola dunia"}, "ilustrasi": {"gedung": "Gedung sekolah", "kelas": "Ruang kelas", "quran": "Al-Qur'an", "lapangan": "Lapangan", "piala": "Piala", "acara": "Panggung acara", "balok": "Balok mainan", "buku": "Buku dan globe", "sains": "Alat sains", "toga": "Topi toga", "perpustakaan": "Perpustakaan", "taman": "Taman"}},$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ik=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const tgl=(s,o={day:'numeric',month:'short',year:'numeric'})=>s?new Date(s.length>10?s:s+'T12:00').toLocaleDateString('id-ID',o):'';
const id=o=>({id:Math.max(0,...['banner','artikel','unit','keunggulan','guru','prestasi','galeri','kategori','testimoni'].flatMap(k=>D[k].map(x=>x.id)))+1,...o});
const slug=(t,d)=>{const a=t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'halaman';let s=a,n=2;while(d.some(x=>x.slug===s))s=`${a}-${n++}`;return s};
let D=null,berubah=false,sibuk=false,versi=0,jeda;
const tombolTerbit=(t,mati,gagal)=>{const b=$('#terbit');b.disabled=mati;b.textContent=t;$('#buang').hidden=!gagal};
/** Setiap simpan langsung diterbitkan; perubahan yang berdekatan digabung supaya tidak berkali-kali. */
const ubahTanda=v=>{berubah=v;clearTimeout(jeda);if(!v)return tombolTerbit('Sudah terbit',true);versi++;tombolTerbit('Terbitkan sekarang',false);jeda=setTimeout(kirim,2500)};
async function kirim(){
 clearTimeout(jeda);if(sibuk||!berubah)return;sibuk=true;const v=versi;tombolTerbit('Menerbitkan…',true);
 try{await terbitkan();sibuk=false;if(versi===v){ubahTanda(false);kabar('Berhasil diterbitkan','Situs utama berubah dalam satu sampai beberapa menit.')}else kirim()}
 catch(x){sibuk=false;tombolTerbit('Coba terbitkan lagi',false,true);const t=`Perubahan belum tampil di situs. ${x.message}`;if(dlg.open)kabar('Belum terbit',x.message);else buka('Belum terbit',`<p style="padding:24px">${e(t)}</p>`,'<button class="tb" data-a="tutup">Tutup</button>')}}
const baruFoto={},jalur=p=>!p||p.startsWith('data:')?p||'':baruFoto[p]||'../'+p;
const gbr=r=>jalur(r.foto||`ilustrasi/${r.ilustrasi==='hero'?'hero-latar':r.ilustrasi}.svg`),img=r=>`<img class="kecil" src="${e(gbr(r))}" alt="">`;
const kosong='<span style="color:var(--sub)">Belum diisi</span>',ILU=Object.entries(S.ilustrasi),IKON=Object.entries(S.ikon);
const status=a=>!a.terbit?['Draf','a']:a.tanggal>iso(new Date())?['Terjadwal','k']:['Terbit',''],tampilSw={k:'tampil',l:'Tampilkan di situs',t:'sw',d:true};
const F={foto:{k:'foto',l:'Foto',t:'foto',b:'JPG, PNG, atau WebP, maksimal 15 MB.',p:1},ilu:(d)=>({k:'ilustrasi',l:'Ilustrasi pengganti',t:'pilih',o:ILU,d,b:'Tampil di galeri selama foto belum diunggah, dan di bagian lain hanya saat Mode contoh aktif.'})};
/* Definisi menu: kolom tabel [judul, isi, sembunyi di ponsel] dan isian formulir */
const M={
 banner:{l:'Banner',s:'banner',i:'rectangle-stack',g:'Konten',u:1,n:'judul',saring:'halaman',sl:'halaman',awal:'Beranda',c:[['Gambar',img],['Judul',b=>`${e(b.judul)}<small>${e(b.halaman)}</small>`],['Tombol',b=>b.tombol?`<span class="lbl">${e(b.tombol)}</span>`:'<span style="color:var(--sub)">Tanpa tombol</span>',1],['Tampil','sw']],f:[{k:'halaman',l:'Tampil di halaman',t:'pilih',o:Object.keys(HALAMAN).map(h=>[h,h])},{k:'judul',l:'Judul',w:1},{k:'isi',l:'Deskripsi',t:'area',p:1},{k:'foto',l:'Foto',t:'foto',p:1,b:'Disarankan mendatar, lebar 2000 piksel. Tulisan berada di sisi kiri, jadi pilih foto dengan objek di kanan.'},{k:'ilustrasi',l:'Ilustrasi pengganti',t:'pilih',o:[['hero','Gerbang sekolah'],...ILU],d:'gedung',b:'Tampil di galeri selama foto belum diunggah, dan di bagian lain hanya saat Mode contoh aktif.'},{k:'tombol',l:'Tulisan tombol',ph:'Kosongkan bila tanpa tombol'},{k:'tautan',l:'Tombol membuka halaman',t:'pilih',o:[['','Tanpa tombol'],...Object.entries(HALAMAN).map(([a,b])=>[b,a])]},tampilSw]},
 artikel:{l:'Berita dan Artikel',s:'artikel',i:'newspaper',g:'Konten',h:1,n:'judul',c:[['Gambar',img],['Judul',a=>`${e(a.judul)}${a.contoh?'<small>Artikel contoh</small>':''}`],['Status',a=>{const[t,k]=status(a);return`<span class="lbl ${k}">${t}</span>`}],['Tanggal terbit',a=>tgl(a.tanggal)||kosong,1]]},
 unit:{l:'Unit Pendidikan',s:'unit pendidikan',i:'academic-cap',g:'Konten',u:1,n:'nama',c:[['Gambar',img],['Nama unit',u=>`${e(u.nama)}<small>${e(u.jenjang)}</small>`],['Resmi',u=>u.resmi?'<span class="lbl">Resmi</span>':'<span class="lbl a">Contoh</span>',1],['Tampil','sw']],
  f:[{k:'nama',l:'Nama unit',w:1},{k:'jenjang',l:'Jenjang',w:1,ph:'SD/MI'},{k:'ringkasan',l:'Deskripsi singkat',t:'area',w:1,p:1},{k:'isi',l:'Penjelasan lengkap',t:'kaya',p:1},F.foto,F.ilu('buku'),{k:'rincian',l:'Rincian unit',t:'pasang',a:['label','isi'],ph:['Keterangan','Belum diisi'],p:1},{k:'resmi',l:'Unit resmi yayasan',t:'sw',b:'Matikan bila jenjang ini masih contoh.'},tampilSw]},
 keunggulan:{l:'Keunggulan',s:'keunggulan',i:'shield-check',g:'Konten',u:1,n:'judul',c:[['Ikon',k=>`<span style="color:var(--utama)">${ik(k.ikon)}</span>`],['Judul',k=>`${e(k.judul)}<small>${e(k.isi)}</small>`],['Tampil','sw']],f:[{k:'judul',l:'Judul',w:1},{k:'ikon',l:'Ikon',t:'pilih',o:IKON,d:'star'},{k:'isi',l:'Penjelasan',t:'area',w:1,p:1},tampilSw]},
 guru:{l:'Tenaga Pendidik',s:'data guru',i:'users',g:'Konten',u:1,n:'nama',c:[['Foto',r=>r.foto?img(r):'<span style="color:var(--sub)">Belum ada</span>'],['Nama',r=>`${e(r.nama)}<small>${e(r.jabatan)}</small>`],['Mengajar',r=>e([r.mapel,r.unit].filter(Boolean).join(', ')),1],['Tampil','sw']],f:[{k:'nama',l:'Nama dan gelar',w:1,p:1,ph:'Nama lengkap, S.Pd.I.',b:'Situs ini terbuka untuk umum. Minta izin guru yang bersangkutan, dan jangan menulis NIP, NIK, alamat, atau nomor pribadi.'},{k:'jabatan',l:'Jabatan',ph:'Kepala madrasah, wali kelas, guru'},{k:'mapel',l:'Mata pelajaran',ph:'Bahasa Arab'},{k:'unit',l:'Unit',t:'pilih',o:()=>[['','Tidak disebutkan'],...new Set(D.unit.map(u=>u.nama))].map(x=>Array.isArray(x)?x:[x,x])},{...F.foto,b:'Foto tegak dengan wajah di bagian atas paling pas. JPG, PNG, atau WebP, maksimal 15 MB.'},tampilSw]},
 prestasi:{l:'Prestasi',s:'prestasi',i:'trophy',g:'Konten',u:1,n:'judul',c:[['Prestasi',p=>`${e(p.judul)}<small>${e(p.peraih)}</small>`],['Tahun',p=>e(p.tahun)],['Tingkat',p=>p.tingkat?`<span class="lbl">${e(p.tingkat)}</span>`:'',1],['Tampil','sw']],f:[{k:'judul',l:'Nama prestasi',w:1,p:1,ph:'Juara 1 lomba tahfiz'},{k:'peraih',l:'Peraih',ph:'Nama siswa, tim, atau unit'},{k:'tahun',l:'Tahun',w:1,v:'angka',m:'numeric',ph:'2026'},{k:'tingkat',l:'Tingkat',t:'pilih',o:['','Sekolah','Kecamatan','Kabupaten','Provinsi','Nasional','Internasional'].map(t=>[t,t||'Tidak disebutkan'])},{k:'isi',l:'Keterangan',t:'area',p:1,b:'Misalnya penyelenggara lomba. Situs ini terbuka untuk umum, jadi minta izin orang tua sebelum menulis nama atau memasang foto siswa.'},F.foto,tampilSw]},
 galeri:{l:'Galeri',s:'foto',i:'photo',g:'Konten',u:1,n:'judul',c:[['Gambar',img],['Judul',g=>`${e(g.judul)}<small>${!g.foto?'Ilustrasi':g.foto.startsWith('foto/ilustrasi-')?'Foto ilustrasi Unsplash, ganti dengan foto sekolah':'Foto asli'}</small>`],['Kategori',g=>`<span class="lbl">${e(g.kategori)}</span>`,1],['Tampil','sw']],saring:'kategori',f:[{k:'judul',l:'Judul',w:1},{k:'kategori',l:'Kategori',t:'pilih',o:()=>D.kategori.map(k=>[k.nama,k.nama])},F.foto,{k:'rasio',l:'Bentuk di galeri',t:'pilih',o:[['lebar','Lebar (4:3)'],['persegi','Persegi (1:1)'],['tegak','Tegak (4:5)']]},F.ilu('kelas'),tampilSw]},
 kategori:{l:'Kategori Galeri',s:'kategori',i:'tag',g:'Konten',u:1,n:'nama',c:[['Nama',k=>e(k.nama)],['Jumlah foto',k=>D.galeri.filter(g=>g.kategori===k.nama).length]],f:[{k:'nama',l:'Nama kategori',w:1,p:1}],kunci:k=>D.galeri.some(g=>g.kategori===k.nama)},
 testimoni:{l:'Testimoni',s:'testimoni',i:'chat-bubble-bottom-center-text',g:'Konten',u:1,n:'peran',c:[['Nama',t=>e(t.nama)||kosong],['Peran',t=>`<span class="lbl">${e(t.peran)}</span>`],['Kutipan',t=>e(t.kutipan)||kosong,1],['Tampil','sw']],f:[{k:'nama',l:'Nama'},{k:'peran',l:'Peran',w:1,ph:'Orang tua siswa'},{k:'kutipan',l:'Kutipan',t:'area',p:1,b:'Gunakan pernyataan asli yang sudah mendapat izin.'},tampilSw]},
 pengaturan:{l:'Pengaturan Situs',i:'cog-6-tooth',g:'Sistem'}
};
const kaya=(k,l)=>({k,l,t:'kaya',p:1}),ang=(k,l)=>({k,l,v:'angka',m:'numeric'});
const TAB={identitas:['Identitas',[{k:'nama',l:'Nama yayasan',w:1},{k:'logo',l:'Logo',t:'foto',b:'PNG transparan, minimal 200 x 200 piksel.'},{k:'deskripsi',l:'Deskripsi singkat',t:'area',w:1,p:1,b:'Tampil di footer dan hasil pencarian Google.'},{k:'mode_contoh',l:'Mode contoh',t:'sw',p:1,b:'Selama aktif, catatan "contoh" tampil dan mesin pencari diminta tidak mengindeks situs. Matikan setelah data lengkap.'}]],
 beranda:['Ajakan',[{k:'ajakan_judul',l:'Judul ajakan bergabung',w:1,p:1},{k:'ajakan_isi',l:'Isi ajakan bergabung',t:'area',w:1,p:1}]],
 profil:['Profil',[{k:'profil_judul',l:'Judul bagian profil',w:1,p:1},{k:'pengantar',l:'Pengantar',t:'area',w:1,p:1},{k:'profil_foto',l:'Foto gedung atau kegiatan',t:'foto',p:1},kaya('sejarah','Sejarah yayasan'),{k:'visi',l:'Visi',t:'area',w:1,p:1},{k:'misi',l:'Misi',t:'daftar',p:1},{k:'nilai',l:'Nilai-nilai yayasan',t:'pasang',a:['nama','isi'],ph:['Nilai','Penjelasan'],p:1},{k:'komitmen',l:'Komitmen pendidikan',t:'area',w:1,p:1}]],
 statistik:['Statistik',[ang('statistik_siswa','Jumlah siswa'),ang('statistik_pendidik','Jumlah tenaga pendidik'),ang('statistik_unit','Jumlah unit pendidikan'),ang('tahun_berdiri','Tahun berdiri')]],
 pendaftaran:['Pendaftaran',[kaya('daftar_jadwal','Jadwal'),kaya('daftar_syarat','Persyaratan'),kaya('daftar_biaya','Biaya'),kaya('daftar_cara','Cara mendaftar')]],
 kontak:['Kontak',[{k:'alamat',l:'Alamat',t:'area',p:1},{k:'whatsapp',l:'Nomor WhatsApp',v:'telepon',m:'tel',ph:'0812 3456 7890'},{k:'email',l:'Email resmi',v:'email'},{k:'jam_layanan',l:'Jam layanan',p:1,ph:'Senin sampai Jumat, 07.00 sampai 15.00'},{k:'peta_embed',l:'Google Maps',t:'area',p:1,v:'peta',b:'Di Google Maps pilih Bagikan, Sematkan peta, Salin HTML, lalu tempel di sini.'},{k:'instagram',l:'Instagram',v:'tautan',ph:'https://www.instagram.com/...'},{k:'facebook',l:'Facebook',v:'tautan',ph:'https://www.facebook.com/...'},{k:'youtube',l:'YouTube',v:'tautan',ph:'https://www.youtube.com/...'}]]};

const baris=(f,v)=>f.t==='daftar'?`<div><input class="in" value="${e(v)}" aria-label="${e(f.l)}">${xb}</div>`:`<div>${f.a.map((a,i)=>`<input class="in" value="${e(v?.[a])}" placeholder="${e(f.ph[i])}" aria-label="${e(f.ph[i])}">`).join('')}${xb}</div>`;
const xb=`<button type="button" class="x" data-a="kurang" aria-label="Hapus baris">${ik('trash')}</button>`;
function isian(f,v){
 const n='x-'+f.k,lb=`<label for="${n}">${f.l}${f.w?' <span class="w">*</span>':''}</label>`,at=`id="${n}" class="in" placeholder="${e(f.ph||'')}"`;let h;
 if(f.t==='sw')h=`<div class="swb"><button type="button" class="sw" id="${n}" role="switch" aria-checked="${!!v}" aria-label="${f.l}" data-a="sakelar"></button><span>${f.l}</span></div>`;
 else if(f.t==='area')h=lb+`<textarea ${at} rows="3">${e(v)}</textarea>`;
 else if(f.t==='pilih')h=lb+`<select ${at}>${(typeof f.o==='function'?f.o():f.o).map(([a,b])=>`<option value="${e(a)}"${a===v?' selected':''}>${e(b)}</option>`).join('')}</select>`;
 else if(f.t==='foto')h=lb+`<div class="ft" data-foto="${e(v)}">${v?`<img src="${e(jalur(v))}" alt="">`:''}<input type="file" id="${n}" accept="image/jpeg,image/png,image/webp">${v?'<button type="button" class="tb" data-a="buang-foto">Hapus foto</button>':''}</div>`;
 else if(f.t==='kaya')h=`<span class="lb">${f.l}${f.w?' <span class="w">*</span>':''}</span><div class="edt"><div>${[['bold','<b>B</b>','Tebal'],['italic','<i>I</i>','Miring'],['h2','H2','Judul'],['insertUnorderedList','•','Daftar'],['insertOrderedList','1.','Daftar bernomor'],['undo','↶','Urungkan']].map(([c,t,a])=>`<button type="button" data-a="gaya" data-c="${c}" aria-label="${a}">${t}</button>`).join('')}</div><div class="isi ${f.x||''}" id="${n}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${f.l}">${saring(v)}</div></div>`;
 else if(f.t==='daftar'||f.t==='pasang')h=`<span class="lb">${f.l}</span><div class="ls" id="${n}">${(v||[]).map(x=>baris(f,x)).join('')}</div><button type="button" class="tb" style="margin-top:10px" data-a="tambah-baris" data-k="${f.k}">Tambah baris</button>`;
 else h=lb+`<input ${at} type="${f.t||'text'}" inputmode="${f.m||'text'}" value="${e(v)}" autocomplete="off">`;
 return`<div class="f ${f.p?'l':''}" data-f="${f.k}">${h}${f.b?`<p class="bt">${f.b}</p>`:''}<p class="er" hidden></p></div>`}
const bidang=(fs,d)=>fs.map(f=>isian(f,d[f.k]??(f.t==='sw'?f.d:f.d??''))).join('');
function baca(fs,akar){
 const o={};let awalSalah=null;
 for(const f of fs){const w=$(`[data-f="${f.k}"]`,akar),el=$('#x-'+f.k,w);let v;
  if(f.t==='sw')v=el.getAttribute('aria-checked')==='true';else if(f.t==='foto')v=$('.ft',w).dataset.foto;else if(f.t==='kaya')v=el.textContent.trim()?saring(el.innerHTML):'';
  else if(f.t==='daftar')v=$$('input',el).map(i=>i.value.trim()).filter(Boolean);else if(f.t==='pasang')v=[...el.children].map(r=>Object.fromEntries($$('input',r).map((i,n)=>[f.a[n],i.value.trim()]))).filter(x=>x[f.a[0]]);
  else v=el.value.trim();
  let s='';if(f.w&&!v)s=`${f.l} wajib diisi.`;else if(v&&f.v==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))s='Tulis email yang benar, misalnya nama@email.com.';else if(v&&f.v==='angka'&&!/^\d+$/.test(v))s=`${f.l} harus berupa angka bulat.`;else if(v&&f.v==='telepon'&&!/^[0-9+\s()-]{9,20}$/.test(v))s='Tulis nomor WhatsApp yang benar.';else if(v&&f.v==='tautan'&&!/^https:\/\/\S+\.\S+/.test(v))s='Tulis tautan lengkap, diawali https://.';
  if(!s&&v&&f.v==='telepon')v=v.replace(/\D/g,'').replace(/^0/,'62');if(v&&f.v==='peta'){const m=v.replace(/&amp;/g,'&').match(/https:\/\/www\.google\.com\/maps\/embed\?[^"'\s<>]+/);m?v=m[0]:s='Kode sematan harus berasal dari Google Maps.'}
  const er=$('.er',w);er.textContent=s;er.hidden=!s;el?.setAttribute('aria-invalid',!!s);if(s&&!awalSalah)awalSalah=el;o[f.k]=v}
 if(awalSalah){awalSalah.focus();return null}return o}

const dlg=$('dialog');let kini={},cariT='',saringT='',waktu;
const kabar=(t,s='')=>{const k=$('#kabar');(dlg.open?dlg:document.body).append(k);k.innerHTML=`${e(t)}<small>${e(s)}</small>`;void k.offsetWidth;k.classList.add('on');clearTimeout(waktu);waktu=setTimeout(()=>k.classList.remove('on'),3200)};
const buka=(judul,isi,kaki)=>{dlg.innerHTML=`<div class="jd"><h2>${e(judul)}</h2><button data-a="tutup" aria-label="Tutup">${ik('x-mark')}</button></div>${isi}${kaki?`<div class="bw">${kaki}</div>`:''}`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
const tutup=()=>{document.body.append($('#kabar'));dlg.close()};
function menu(){const h=kini.m||'dasbor';let g='',o=`<a href="#dasbor"${h==='dasbor'?' aria-current="page"':''}>${ik('home')}Dasbor</a>`;
 for(const[k,m]of Object.entries(M)){if(m.g!==g)o+=`<p>${g=m.g}</p>`;o+=`<a href="#${k}"${h===k?' aria-current="page"':''}>${ik(m.i)}${m.l}</a>`}$('.sisi').innerHTML=o}
const kep=(t,b='')=>`<div class="kepala"><h1>${t}</h1><div>${b}</div></div>`;
const situs=`<a class="tb" href="../" target="_blank" rel="noopener">${ik('arrow-top-right-on-square')}Lihat situs</a>`;
function dasbor(){
 const s=D.set,ada=(...k)=>k.every(x=>s[x]),st=[['artikel','newspaper','Artikel terbit',D.artikel.filter(a=>status(a)[0]==='Terbit').length,`${D.artikel.filter(a=>!a.terbit).length} draf`],['galeri','photo','Foto asli di galeri',D.galeri.filter(g=>g.foto&&!g.foto.startsWith('foto/ilustrasi-')).length,`dari ${D.galeri.length} gambar`],['unit','academic-cap','Unit resmi',D.unit.filter(u=>u.resmi).length,`dari ${D.unit.length} unit`],['testimoni','chat-bubble-bottom-center-text','Testimoni terisi',D.testimoni.filter(t=>t.kutipan).length,`dari ${D.testimoni.length} testimoni`]];
 const ck=[['Logo yayasan',ada('logo'),'identitas'],['Foto banner beranda',D.banner.some(b=>b.halaman==='Beranda'&&b.tampil&&b.foto),'','banner'],['Foto profil',ada('profil_foto'),'profil'],['Sejarah yayasan',ada('sejarah'),'profil'],['Statistik',ada('statistik_siswa','statistik_pendidik','statistik_unit','tahun_berdiri'),'statistik'],['Informasi pendaftaran',ada('daftar_jadwal','daftar_syarat','daftar_biaya','daftar_cara'),'pendaftaran'],['Alamat, WhatsApp, dan email',ada('alamat','whatsapp','email'),'kontak'],['Peta lokasi',ada('peta_embed'),'kontak'],['Unit pendidikan resmi',D.unit.filter(u=>u.tampil).every(u=>u.resmi),'',"unit"],['Tenaga pendidik',D.guru.some(g=>g.tampil),'','guru'],['Testimoni',D.testimoni.filter(t=>t.tampil).every(t=>t.kutipan),'','testimoni']];
 return kep('Dasbor',situs)+`<div class="stat">${st.map(([h,i,l,n,k])=>`<a class="kartu" href="#${h}"><span>${ik(i)}${l}</span><b>${n}</b><small>${k}</small></a>`).join('')}</div>
 <div class="dua"><section class="kartu"><header><div><h2>Kelengkapan data</h2><p>${ck.filter(c=>c[1]).length} dari ${ck.length} sudah lengkap</p></div></header><ul class="cek">${ck.map(([l,ok,t,h])=>`<li><a href="#${h||'pengaturan-'+t}"><i style="color:${ok?'#1b7a58':'#a66f00'};display:flex">${ik(ok?'check-circle':'exclamation-circle')}</i><span>${l}</span><em>${ok?'Lengkap':'Lengkapi'}</em></a></li>`).join('')}</ul></section>
 <section class="kartu"><header><h2>Artikel terbaru</h2><a href="#artikel" style="color:var(--utama);font-weight:600">Lihat semua</a></header>${tabel('artikel',D.artikel.slice(0,5),1)}</section></div>`}
function tabel(k,d,ringkas){const m=M[k];if(!d.length)return`<p class="kosong">${cariT||saringT?'Tidak ada yang cocok dengan pencarian.':'Belum ada data.'}</p>`;
 const bisa=m.u&&!cariT;
 return`<table><thead><tr>${m.c.map(c=>`<th${c[2]?' class="sm"':''}>${c[0]}</th>`).join('')}<th><span hidden>Aksi</span></th></tr></thead><tbody>${d.map((r,i)=>`<tr>${m.c.map(c=>`<td${c[2]?' class="sm"':''}>${c[1]==='sw'?`<button class="sw" role="switch" aria-checked="${r.tampil}" aria-label="Tampilkan ${e(r[m.n])}" data-a="tampil" data-m="${k}" data-id="${r.id}"></button>`:c[1](r)}</td>`).join('')}<td><div class="aks">${bisa?`<button class="urut" data-a="naik" data-m="${k}" data-id="${r.id}" aria-label="Naikkan"${i?'':' disabled'}>${ik('chevron-up')}</button><button class="urut" data-a="turun" data-m="${k}" data-id="${r.id}" aria-label="Turunkan"${i<d.length-1?'':' disabled'}>${ik('chevron-down')}</button>`:''}${`<button data-a="ubah" data-m="${k}" data-id="${r.id}" aria-label="Ubah ${e(r[m.n])}">${ik('pencil-square')}<span>Ubah</span></button>`}${ringkas||m.kunci?.(r)?'':`<button class="h" data-a="hapus" data-m="${k}" data-id="${r.id}" aria-label="Hapus ${e(r[m.n])}">${ik('trash')}<span>Hapus</span></button>`}</div></td></tr>`).join('')}</tbody></table>`}
const data=k=>D[k].filter(r=>(!cariT||Object.values(r).some(v=>typeof v==='string'&&!v.startsWith('data:')&&v.toLowerCase().includes(cariT.toLowerCase())))&&(!saringT||r[M[k].saring]===saringT));
function daftar(k){const m=M[k];return kep(m.l,`<button class="tb u" data-a="baru" data-m="${k}">Buat ${m.s}</button>`)+`<section class="kartu"><div class="alat">${m.saring?`<select class="in" id="saring" aria-label="Saring"><option value="">Semua ${m.sl||'kategori'}</option>${[...new Set(D[k].map(r=>r[m.saring]))].map(v=>`<option${v===saringT?' selected':''}>${e(v)}</option>`).join('')}</select>`:''}<input class="in" id="cari-tabel" type="search" placeholder="Cari" aria-label="Cari ${m.s}" value="${e(cariT)}"></div><div id="tbl">${tabel(k,data(k))}</div></section>`}
const FA=[{k:'judul',l:'Judul',w:1},{k:'ringkasan',l:'Deskripsi singkat',t:'area',w:1},{k:'isi',l:'Isi artikel',t:'kaya',w:1,x:'t'}],FB=[{k:'terbit',l:'Terbitkan',t:'sw',b:'Draf tidak tampil di situs, tetapi isinya tetap terbaca di repo publik.'},{k:'tanggal',l:'Tanggal terbit',t:'date',b:'Tanggal mendatang membuat artikel terjadwal.'}],FC=[F.foto,F.ilu('perpustakaan')];
function artikel(i){const a=D.artikel.find(x=>x.id===i)||{tanggal:iso(new Date())};kini.id=a.id;
 return kep(a.id?'Ubah artikel':'Buat artikel',`<button class="tb" data-a="lihat">${ik('eye')}Pratinjau</button>`)+`<div id="fa"><div class="at"><div><section class="kartu"><header><h2>Tulisan</h2></header><div class="frm">${bidang(FA,a)}</div></section></div><div><section class="kartu"><header><h2>Penerbitan</h2></header><div class="frm">${bidang(FB,a)}</div></section><section class="kartu"><header><h2>Gambar</h2></header><div class="frm">${bidang(FC,a)}</div></section></div></div><div class="bw"><button class="tb u" data-a="simpan-artikel">Simpan</button><a class="tb" href="#artikel">Batal</a></div></div>`}
function pengaturan(t){kini.t=t;return kep('Pengaturan Situs',situs)+`<section class="kartu"><div class="tabs" role="tablist">${Object.entries(TAB).map(([k,[l]])=>`<button role="tab" aria-selected="${k===t}" data-a="tab" data-t="${k}">${l}</button>`).join('')}</div><div class="frm" id="fs">${bidang(TAB[t][1],D.set)}</div></section><div class="bw"><button class="tb u" data-a="simpan-set">Simpan pengaturan</button></div>`}
function gambar(fokus){$('.merek img').src=D.set.logo?jalur(D.set.logo):'../favicon.svg';const h=location.hash.slice(1)||'dasbor',[m,x]=h.split('-');if(m!==kini.m){cariT='';saringT=M[m]?.awal||''}kini={m:M[m]?m:'dasbor'};
 $('#utama').innerHTML=!M[m]?dasbor():m==='pengaturan'?pengaturan(TAB[x]?x:'identitas'):m==='artikel'&&x?artikel(+x):daftar(m);menu();$('.sisi').classList.remove('on');$('.mn').setAttribute('aria-expanded',false);if(fokus){scrollTo(0,0);$('#utama').focus({preventScroll:true})}}
const pergi=h=>location.hash==='#'+h?gambar(1):location.hash=h;
const A={
 menu(b){$('.sisi').style.top=innerWidth<=900?$('.atas').getBoundingClientRect().bottom+'px':'';b.setAttribute('aria-expanded',$('.sisi').classList.toggle('on'))},tutup,
 async buang(){buka('Buang perubahan','<p style="padding:24px">Semua perubahan yang belum diterbitkan akan hilang.</p>','<button class="tb b" data-a="ya-buang">Buang perubahan</button><button class="tb" data-a="tutup">Batal</button>')},
 async 'ya-buang'(){tutup();await muat();gambar();kabar('Perubahan dibuang')},
 terbit(){kirim()},
 keluar(){if(berubah)return buka('Keluar','<p style="padding:24px">Ada perubahan yang belum diterbitkan. Kalau keluar sekarang, perubahan itu hilang.</p>','<button class="tb b" data-a="ya-keluar">Tetap keluar</button><button class="tb" data-a="tutup">Batal</button>');A['ya-keluar']()},
 'ya-keluar'(){berubah=false;sessionStorage.removeItem('kunci-al-falah');location.reload()},
 sakelar(b){b.setAttribute('aria-checked',b.getAttribute('aria-checked')!=='true')},
 tampil(b){const r=D[b.dataset.m].find(x=>x.id==b.dataset.id);r.tampil=!r.tampil;ubahTanda(true);b.setAttribute('aria-checked',r.tampil);kabar(r.tampil?'Akan tampil di situs':'Akan disembunyikan','Sedang diterbitkan ke situs utama.')},
 geser(b,n){const d=D[b.dataset.m],l=data(b.dataset.m),j=l.findIndex(x=>x.id==b.dataset.id),i=d.indexOf(l[j]),t=d.indexOf(l[j+n]);[d[i],d[t]]=[d[t],d[i]];ubahTanda(true);$('#tbl').innerHTML=tabel(b.dataset.m,data(b.dataset.m));const s=`[data-id="${b.dataset.id}"]`;($(`[data-a=${b.dataset.a}]${s}:not(:disabled)`)||$(`.urut${s}:not(:disabled)`))?.focus()},naik(b){A.geser(b,-1)},turun(b){A.geser(b,1)},
 baru(b){const k=b.dataset.m;k==='artikel'?pergi('artikel-0'):A.form(k,saringT?{[M[k].saring]:saringT}:{})},ubah(b){const k=b.dataset.m,i=+b.dataset.id;k==='artikel'?pergi('artikel-'+i):A.form(k,D[k].find(x=>x.id===i))},
 form(k,r){buka((r.id?'Ubah ':'Buat ')+M[k].s,`<div class="frm" id="fm">${bidang(M[k].f,r)}</div>`,`<button class="tb u" data-a="simpan" data-m="${k}" data-id="${r.id||''}">Simpan</button><button class="tb" data-a="tutup">Batal</button>`)},
 simpan(b){const k=b.dataset.m,o=baca(M[k].f,$('#fm'));if(!o)return;const r=D[k].find(x=>x.id==b.dataset.id);
  if(k==='kategori'&&D.kategori.some(x=>x!==r&&x.nama===o.nama)){const er=$('[data-f=nama] .er');er.textContent='Kategori ini sudah ada.';er.hidden=false;return}if(k==='unit')o.slug=r?.slug||slug(o.nama,D.unit);
  if(k==='kategori'&&r)D.galeri.forEach(g=>{if(g.kategori===r.nama)g.kategori=o.nama});r?Object.assign(r,o):D[k].push(id(o));tutup();ubahTanda(true);gambar();kabar(r?'Perubahan tersimpan':'Data baru tersimpan','Sedang diterbitkan ke situs utama.')},
 'simpan-artikel'(){const o=baca([...FA,...FB,...FC],$('#fa'));if(!o)return;const r=D.artikel.find(x=>x.id===kini.id);r?Object.assign(r,o,{contoh:false}):D.artikel.unshift(id({...o,slug:slug(o.judul,D.artikel)}));ubahTanda(true);pergi('artikel');kabar('Artikel tersimpan','Sedang diterbitkan ke situs utama.')},
 'simpan-set'(){const o=baca(TAB[kini.t][1],$('#fs'));if(!o)return;Object.assign(D.set,o);ubahTanda(true);kabar('Pengaturan tersimpan','Sedang diterbitkan ke situs utama.')},
 tab(b){pergi('pengaturan-'+b.dataset.t)},
 hapus(b){const k=b.dataset.m,r=D[k].find(x=>x.id==b.dataset.id);buka(`Hapus ${M[k].s}`,`<p style="padding:24px">Hapus “${e(r[M[k].n])}”? Tindakan ini tidak bisa dibatalkan.</p>`,`<button class="tb b" data-a="ya-hapus" data-m="${k}" data-id="${r.id}">Hapus</button><button class="tb" data-a="tutup">Batal</button>`)},
 'ya-hapus'(b){const k=b.dataset.m;D[k]=D[k].filter(x=>x.id!=b.dataset.id);tutup();ubahTanda(true);gambar();kabar('Data dihapus','Sedang diterbitkan ke situs utama.')},
 lihat(){const o=baca([...FA,...FB,...FC],$('#fa'));if(!o)return;buka('Pratinjau di situs',`<div class="lht"><header><h2>${e(o.judul)}</h2><p>${e(o.ringkasan)}</p></header><section>${tgl(o.tanggal,{day:'numeric',month:'long',year:'numeric'})||'Tanggal publikasi belum diisi'}<img src="${e(gbr(o))}" alt=""><div class="isi">${o.isi}</div></section></div>`)},
 'tambah-baris'(b){const f=[...Object.values(TAB).flatMap(t=>t[1]),...M.unit.f].find(f=>f.k===b.dataset.k),l=$('#x-'+f.k);l.insertAdjacentHTML('beforeend',baris(f,f.t==='daftar'?'':{}));$('input',l.lastElementChild).focus()},kurang(b){b.parentElement.remove()},
 gaya(b){const el=$('.isi',b.closest('.edt'));el.focus();b.dataset.c==='h2'?document.execCommand('formatBlock',false,document.queryCommandValue('formatBlock')==='h2'?'p':'h2'):document.execCommand(b.dataset.c)},
 'buang-foto'(b){const f=b.closest('.ft');f.dataset.foto='';$('img',f)?.remove();$('input',f).value='';b.remove()},
 temu(b){$('.hasil').hidden=true;$('#cari-semua').value='';const k=b.dataset.m;if(k==='artikel')pergi('artikel-'+b.dataset.id);else{pergi(k);const r=D[k].find(x=>x.id==b.dataset.id);setTimeout(()=>A.form(k,r),30)}}};
document.addEventListener('mousedown',ev=>ev.target.closest('[data-a=gaya]')&&ev.preventDefault());
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b)A[b.dataset.a](b);else if(ev.target===dlg)tutup();if(!ev.target.closest('.cari'))$('.hasil').hidden=true;if(!ev.target.closest('.sisi,.mn')){$('.sisi').classList.remove('on');$('.mn').setAttribute('aria-expanded',false)}});
document.addEventListener('input',ev=>{const t=ev.target;if(t.getAttribute('aria-invalid')==='true'){t.setAttribute('aria-invalid','false');$('.er',t.closest('.f')).hidden=true}
 if(t.id==='cari-tabel'){cariT=t.value;$('#tbl').innerHTML=tabel(kini.m,data(kini.m))}if(t.id==='saring'){saringT=t.value;$('#tbl').innerHTML=tabel(kini.m,data(kini.m))}
 if(t.id==='cari-semua'){const q=t.value.trim().toLowerCase(),h=$('.hasil');h.hidden=!q;const r=q?['banner','artikel','unit','guru','prestasi','galeri','keunggulan','testimoni'].flatMap(k=>D[k].filter(x=>[x.judul,x.nama,x.peran].some(v=>v?.toLowerCase().includes(q))).map(x=>[k,x])).slice(0,8):[];h.innerHTML=r.map(([k,x])=>`<button data-a="temu" data-m="${k}" data-id="${x.id}">${e(x[M[k].n])}<small>${M[k].l}</small></button>`).join('')||'<p style="padding:10px 12px;color:var(--sub)">Tidak ditemukan.</p>'}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.type!=='file'||!t.files[0])return;const f=t.files[0],w=t.closest('.f'),er=$('.er',w);er.hidden=true;if(f.size>15728640||!/^image\/(jpeg|png|webp)$/.test(f.type)){er.textContent='Pilih gambar JPG, PNG, atau WebP, maksimal 15 MB.';er.hidden=false;t.value='';return}
 const k=$('.ft',w);kecilkan(f,w.dataset.f==='logo').then(u=>{k.dataset.foto=u;let g=$('img',k);if(!g){g=new Image();k.prepend(g)}g.alt='';g.src=u;if(!$('[data-a=buang-foto]',k))k.insertAdjacentHTML('beforeend','<button type="button" class="tb" data-a="buang-foto">Hapus foto</button>')}).catch(()=>{er.textContent='Gambar tidak bisa dibaca. Coba gambar lain.';er.hidden=false})});
document.addEventListener('paste',ev=>{if(ev.target.closest?.('[contenteditable]')){ev.preventDefault();document.execCommand('insertText',false,ev.clipboardData.getData('text/plain'))}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')$('.hasil').hidden=true});dlg.addEventListener('close',()=>document.body.append($('#kabar')));
addEventListener('hashchange',()=>D&&gambar(1));
addEventListener('beforeunload',ev=>berubah&&ev.preventDefault());


/* ---------- GitHub ---------- */
const REPO='suseeno/al-falah',CABANG='main';let kunci='',basis='';
async function api(p,isi,cara){
 let r;try{r=await fetch(`https://api.github.com/repos/${REPO}${p}`,{method:cara||(isi?'POST':'GET'),cache:'no-store',headers:{Authorization:`Bearer ${kunci}`,Accept:'application/vnd.github+json'},body:isi&&JSON.stringify(isi)})}catch{throw new Error('Tidak bisa menghubungi GitHub. Periksa koneksi internet, lalu coba lagi.')}
 if(r.ok)return r.json();
 if(r.status===401)throw new Error('Kunci akses salah atau sudah kedaluwarsa. Buat kunci baru, lalu masuk lagi.');
 if(r.status===403||r.status===404)throw new Error(`Kunci akses ini belum boleh mengubah repo ${REPO}. Pastikan repo itu dipilih dan izin Contents diatur ke Read and write.`);
 if(r.status===409||r.status===422)throw new Error('Repo baru saja berubah. Tekan Coba terbitkan lagi.');
 throw new Error(`GitHub sedang bermasalah (kode ${r.status}). Coba lagi nanti.`)}
const teks=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt()));
const pohon=async()=>{const h=(await api(`/git/ref/heads/${CABANG}`)).object.sha,c=await api(`/git/commits/${h}`),t=await api(`/git/trees/${c.tree.sha}?recursive=1`);return{h,t:c.tree.sha,isi:t.tree}};
async function muat(){const p=await pohon(),f=p.isi.find(x=>x.path==='data.json');basis=f.sha;D=amankan(JSON.parse(teks((await api(`/git/blobs/${f.sha}`)).content)));D.banner??=bannerAwal(D);ubahTanda(false)}
async function terbitkan(){
 const p=await pohon(),ada=n=>p.isi.find(x=>x.path===n);
 if(ada('data.json').sha!==basis)throw new Error('Isi situs sudah diubah dari tempat lain. Tekan Buang untuk memuat isi terbaru, lalu ulangi perubahan Anda.');
 const S2=structuredClone(D),tulis=[],pakai=new Set(),blob=async(content,encoding)=>(await api('/git/blobs',{content,encoding})).sha;
 const pos=[...['banner','artikel','unit','guru','prestasi','galeri'].flatMap(k=>S2[k].map(o=>[o,'foto',k,o.foto])),...['logo','hero_foto','profil_foto'].map(k=>[S2.set,k,k,S2.set[k]])];let n=0;
 for(const[o,k,j]of pos){if(o[k]?.startsWith('data:')){const[a,b]=o[k].split(','),nm=`foto/${j.replace('_','-')}-${Date.now().toString(36)}${n++}.${a.includes('png')?'png':'jpg'}`;tulis.push({path:nm,mode:'100644',type:'blob',sha:await blob(b,'base64')});o[k]=nm}if(o[k])pakai.add(o[k])}
 for(const x of p.isi)if(x.type==='blob'&&x.path.startsWith('foto/')&&!pakai.has(x.path))tulis.push({path:x.path,mode:'100644',type:'blob',sha:null});
 const dt=await blob(JSON.stringify(S2,null,1),'utf-8');tulis.push({path:'data.json',mode:'100644',type:'blob',sha:dt});
 const ix=teks((await api(`/git/blobs/${ada('index.html').sha}`)).content),bagian=/<!--meta-->[\s\S]*?<!--\/meta-->/;
 if(bagian.test(ix))tulis.push({path:'index.html',mode:'100644',type:'blob',sha:await blob(ix.replace(bagian,()=>meta(S2.set)),'utf-8')});
 const t=await api('/git/trees',{base_tree:p.t,tree:tulis}),c=await api('/git/commits',{message:'Perbarui isi situs lewat panel admin',tree:t.sha,parents:[p.h]});
 await api(`/git/refs/heads/${CABANG}`,{sha:c.sha,force:false},'PATCH');
 /* Hanya jalur foto yang diganti, supaya perubahan yang dibuat selama menerbitkan tidak hilang.
    Foto baru belum ada di situs sampai Pages selesai, jadi tampilkan dari ingatan dulu. */
 for(const[o,k,j,asli]of pos){if(!asli?.startsWith('data:'))continue;baruFoto[o[k]]=asli;const a=j===k?D.set:D[j].find(x=>x.id===o.id);if(a?.[k]===asli)a[k]=o[k]}
 basis=dt}
/** Mengecilkan foto di perangkat supaya situs tetap ringan. */
async function kecilkan(f,logo){const b=await createImageBitmap(f),s=Math.min(1,(logo?512:2000)/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const x=c.getContext('2d');if(!logo){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(b,0,0,c.width,c.height);return logo?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.84)}
async function masuk(k){kunci=k;await muat();await api('/git/blobs',{content:'cek izin tulis',encoding:'utf-8'});sessionStorage.setItem('kunci-al-falah',k);$('#masuk').hidden=true;$('#panel').hidden=false;gambar()}
$('#masuk form').addEventListener('submit',async ev=>{ev.preventDefault();const i=$('#kunci'),s=$('#galat-masuk'),b=$('#masuk button');s.textContent='';const kk=i.value.trim();if(!kk){s.textContent='Tempel kunci akses GitHub Anda.';i.focus();return}
 if(/^gh[a-z]_/.test(kk)){s.textContent='Kunci jenis lama (classic) ditolak karena bisa membuka semua repo Anda. Hapus kunci itu di GitHub, lalu buat fine-grained token lewat langkah di bawah.';i.value='';i.focus();return}
 b.disabled=true;b.textContent='Memeriksa…';try{await masuk(kk);i.value=''}catch(x){s.textContent=x.message;i.focus()}b.disabled=false;b.textContent='Masuk'});
/* Keluar otomatis setelah 20 menit tanpa kegiatan, supaya panel tidak tertinggal terbuka. */
let terakhir=Date.now();for(const n of['pointerdown','keydown','scroll'])addEventListener(n,()=>{terakhir=Date.now()},{passive:true,capture:true});
setInterval(()=>{if(kunci&&!sibuk&&Date.now()-terakhir>12e5){berubah=false;kunci='';sessionStorage.removeItem('kunci-al-falah');sessionStorage.setItem('pesan-al-falah','Anda keluar otomatis karena panel tidak dipakai selama 20 menit.');location.reload()}},15e3);
const pesanMasuk=sessionStorage.getItem('pesan-al-falah');if(pesanMasuk){$('#galat-masuk').textContent=pesanMasuk;sessionStorage.removeItem('pesan-al-falah')}
const simpanan=sessionStorage.getItem('kunci-al-falah');if(simpanan)masuk(simpanan).catch(x=>{sessionStorage.removeItem('kunci-al-falah');$('#galat-masuk').textContent=x.message});
