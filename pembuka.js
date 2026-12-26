/**
 * Animasi pembuka: nama yayasan, lalu layar dua daun pintu berayun terbuka.
 * Dimuat paling awal supaya langsung tampil. Hanya untuk beranda; tautan langsung
 * ke halaman lain (misalnya artikel yang dibagikan) dibuka tanpa pembuka.
 */
(() => {
    if (!['', '#', '#beranda'].includes(location.hash)) return;
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAMPIL = tenang ? 1200 : 2700, BATAS = 7000;
    const nama = document.title.split(' | ')[0].replace(/\s+/g, ' ').trim();
    const i = nama.indexOf('Al-Falah');
    const [atas, utama] = i > 0 ? [nama.slice(0, i).trim(), nama.slice(i)] : ['', nama];

    const el = document.createElement('div');
    el.id = 'pembuka';
    el.innerHTML = '<div class="cahaya"></div>'
        + ['kiri', 'kanan'].map((s) => `<div class="daun ${s}"><div class="bingkai"></div><div class="ukiran"></div><div class="papan"></div><div class="gagang"><u></u></div><div class="bayang"></div></div>`).join('')
        + '<div class="isi-pembuka">'
        + '<svg aria-hidden="true" viewBox="0 0 100 100" fill="none"><path pathLength="1" d="M98 50L83.94 64.06V83.94H64.06L50 98L35.94 83.94H16.06V64.06L2 50L16.06 35.94V16.06H35.94L50 2L64.06 16.06H83.94V35.94Z"/><path pathLength="1" d="M86 50L75.46 60.54V75.46H60.54L50 86L39.46 75.46H24.54V60.54L14 50L24.54 39.46V24.54H39.46L50 14L60.54 24.54H75.46V39.46Z"/><path pathLength="1" d="M70 50L64.14 55.86V64.14H55.86L50 70L44.14 64.14H35.86V55.86L30 50L35.86 44.14V35.86H44.14L50 30L55.86 35.86H64.14V44.14Z"/></svg>'
        + '<p class="nama-atas"></p><p class="nama-utama"></p><i></i></div><button type="button">Lewati</button>';
    el.querySelector('.nama-atas').textContent = atas;
    const judul = el.querySelector('.nama-utama');
    judul.setAttribute('aria-label', utama);
    let n = 0;
    for (const kata of utama.split(' ')) {
        const k = document.createElement('span');
        k.setAttribute('aria-hidden', 'true');
        for (const huruf of kata) {
            const h = document.createElement('b');
            h.textContent = huruf;
            h.style.animationDelay = `${0.65 + n++ * 0.045}s`;
            k.append(h);
        }
        judul.append(k, ' ');
    }
    document.body.prepend(el);
    document.documentElement.classList.add('ada-pembuka');

    const mulai = performance.now();
    let lewati = false, selesai = false, lanjut;
    /** Selesai saat pintu mulai terbuka lebar; animasi halaman menunggu ini. */
    window.pembuka = new Promise((r) => { lanjut = r; });
    const siap = () => window.situsSiap && [...document.querySelectorAll('.slide.tampak img')].every((g) => g.complete);
    const buka = () => {
        if (selesai) return;
        selesai = true;
        clearInterval(jam);
        removeEventListener('keydown', tekan);
        el.classList.add('terbuka');
        document.documentElement.classList.remove('ada-pembuka');
        setTimeout(lanjut, tenang ? 0 : 1050);
        setTimeout(() => el.remove(), tenang ? 300 : 2300);
    };
    const jam = setInterval(() => {
        const t = performance.now() - mulai;
        if ((siap() && (lewati || t > TAMPIL)) || t > BATAS) buka();
    }, 60);
    const tekan = () => { lewati = true; };
    el.addEventListener('click', tekan);
    addEventListener('keydown', tekan);
})();
