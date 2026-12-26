/** Fungsi yang dipakai situs dan panel admin. */
export const e = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);

const TAG = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'A', 'H2', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'DIV', 'SPAN']);

/** Menyisakan format teks dasar saja; skrip, gaya, dan atribut lain dibuang. */
export function saring(html) {
    const dok = new DOMParser().parseFromString(html || '', 'text/html');
    for (const el of [...dok.body.querySelectorAll('*')]) {
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'SVG', 'svg', 'TEMPLATE', 'MATH', 'math'].includes(el.tagName)) { el.remove(); continue; }
        if (!TAG.has(el.tagName)) { el.replaceWith(...el.childNodes); continue; }
        for (const a of [...el.attributes]) if (!(el.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:)/i.test(a.value))) a.remove();
    }
    return dok.body.innerHTML;
}

/** Bagian <head> yang mengikuti isi pengaturan. Ditulis ulang setiap kali panel menerbitkan perubahan. */
export function meta(s) {
    const judul = `${s.nama} | Pendidikan Berkarakter Islami`;
    return `<!--meta-->
<title>${e(judul)}</title>
<meta name="description" content="${e(s.deskripsi)}">
<meta property="og:type" content="website"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${e(judul)}"><meta property="og:description" content="${e(s.deskripsi)}">${s.mode_contoh ? '\n<meta name="robots" content="noindex, nofollow">' : ''}
<!--/meta-->`;
}

/** Halaman menu beserta alamatnya di situs. */
export const HALAMAN = {
    Beranda: '#beranda', 'Profil Yayasan': '#profil-lengkap', Pendidikan: '#halaman-pendidikan', Galeri: '#halaman-galeri',
    Berita: '#semua-berita', Kontak: '#halaman-kontak', Pendaftaran: '#pendaftaran',
};

/** Isi banner awal, dipakai selama banner belum pernah disimpan dari panel admin. */
export function bannerAwal({ set: s }) {
    const daftar = '#pendaftaran', kontak = '#halaman-kontak', unit = '#halaman-pendidikan';
    return [
        ['Beranda', s.hero_judul, s.hero_deskripsi, 'hero', 'Jelajahi Yayasan', '#profil-lengkap', s.hero_foto],
        ['Beranda', 'Ilmu dan akhlak tumbuh bersama', s.pengantar, 'quran', 'Lihat Unit Pendidikan', unit],
        ['Beranda', s.ajakan_judul, s.ajakan_isi, 'toga', 'Informasi Pendaftaran', daftar],
        ['Profil Yayasan', `Profil ${s.nama}`, s.pengantar, 'gedung', 'Hubungi Kami', kontak],
        ['Profil Yayasan', 'Visi yang kami tuju', s.visi, 'perpustakaan', '', ''],
        ['Profil Yayasan', 'Komitmen kami untuk pendidikan', s.komitmen, 'kelas', 'Lihat Unit Pendidikan', unit],
        ['Pendidikan', 'Pendidikan untuk setiap tahap tumbuh kembang', 'Kenali jenjang pendidikan dan pendampingan belajarnya.', 'buku', 'Informasi Pendaftaran', daftar],
        ['Pendidikan', 'Belajar dengan rasa ingin tahu', 'Anak berani bertanya, mencoba, dan menemukan jawabannya sendiri.', 'sains', '', ''],
        ['Pendidikan', 'Berilmu dan berakhlak mulia', 'Nilai keislaman hadir dalam pelajaran dan kebiasaan sehari-hari.', 'quran', '', ''],
        ['Galeri', 'Belajar, beribadah, dan berkarya bersama', 'Lihat suasana kegiatan di lingkungan yayasan.', 'lapangan', '', ''],
        ['Galeri', 'Ruang untuk setiap bakat', 'Setiap anak punya kesempatan menemukan dan mengasah minatnya.', 'piala', '', ''],
        ['Galeri', 'Kebersamaan yang menguatkan', 'Acara dan kegiatan yang mempererat keluarga besar yayasan.', 'acara', '', ''],
        ['Berita', 'Berita dan Artikel', 'Kabar yayasan dan bacaan untuk orang tua, siswa, dan pendidik.', 'perpustakaan', '', ''],
        ['Berita', 'Bacaan untuk menemani anak belajar', 'Gagasan sederhana yang bisa dicoba di rumah.', 'buku', '', ''],
        ['Kontak', 'Ada yang ingin ditanyakan?', 'Kami siap membantu dengan informasi yang Anda perlukan.', 'gedung', '', ''],
        ['Kontak', 'Rencanakan kunjungan Anda', 'Hubungi kami lebih dulu supaya kunjungan Anda bisa disiapkan.', 'taman', 'Informasi Pendaftaran', daftar],
        ['Pendaftaran', 'Informasi Pendaftaran', `Jadwal, persyaratan, biaya, dan cara mendaftar di ${s.nama}.`, 'toga', 'Hubungi Kami', kontak],
        ['Pendaftaran', 'Langkah awal untuk masa depan anak', 'Temukan jenjang yang sesuai dengan usia dan kebutuhannya.', 'balok', 'Lihat Unit Pendidikan', unit],
    ].map(([halaman, judul, isi, ilustrasi, tombol, tautan, foto = ''], i) => ({ id: 1001 + i, halaman, judul, isi, ilustrasi, tombol, tautan, foto, tampil: true }));
}
