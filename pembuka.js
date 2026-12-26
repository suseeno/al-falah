/**
 * Pembuka: logo dan nama yayasan tampil di depan gerbang 3D. Setelah animasinya selesai,
 * pintu terbuka dan pengunjung masuk ke beranda.
 * Dimuat paling awal supaya langsung tampil. Hanya untuk beranda; tautan langsung
 * ke halaman lain (misalnya artikel yang dibagikan) dibuka tanpa pembuka.
 */
(() => {
    if (!['', '#', '#beranda'].includes(location.hash)) return;
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAMPIL = tenang ? 1200 : 3300, BATAS = 12000; // lama animasi logo dan batas tunggu, dalam milidetik
    const nama = document.title.split(' | ')[0].replace(/\s+/g, ' ').trim();
    const i = nama.indexOf('Al-Falah');
    const [atas, utama] = i > 0 ? [nama.slice(0, i).trim(), nama.slice(i)] : ['', nama];

    const el = document.createElement('div');
    el.id = 'pembuka';
    el.innerHTML = '<div class="cahaya"></div><canvas aria-hidden="true"></canvas>'
        + '<div class="isi-pembuka"><div class="medali"><svg aria-hidden="true" viewBox="0 0 100 100" fill="none"><circle pathLength="1" cx="50" cy="50" r="48.5"/></svg><div class="muka"></div></div>'
        + '<p class="nama-atas"></p><p class="nama-utama"></p><i></i></div><button type="button">Lewati</button>';
    const muka = el.querySelector('.muka');
    muka.innerHTML = '<svg class="bintang" aria-hidden="true" viewBox="0 0 100 100" fill="none"><path d="M98 50L83.94 64.06V83.94H64.06L50 98L35.94 83.94H16.06V64.06L2 50L16.06 35.94V16.06H35.94L50 2L64.06 16.06H83.94V35.94ZM86 50L75.46 60.54V75.46H60.54L50 86L39.46 75.46H24.54V60.54L14 50L24.54 39.46V24.54H39.46L50 14L60.54 24.54H75.46V39.46ZM70 50L64.14 55.86V64.14H55.86L50 70L44.14 64.14H35.86V55.86L30 50L35.86 44.14V35.86H44.14L50 30L55.86 35.86H64.14V44.14Z"/></svg>';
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
            h.style.animationDelay = `${1.15 + n++ * 0.045}s`;
            k.append(h);
        }
        judul.append(k, ' ');
    }
    document.body.prepend(el);
    document.documentElement.classList.add('ada-pembuka');

    // Logo dari panel admin. Selama belum ada, ornamen bintang yang tampil.
    let logoSiap = false;
    window.dataSitus.then((r) => r.clone().json()).then(({ set }) => {
        if (!/^foto\/[a-z0-9._-]+$/i.test(set.logo || '')) return;
        const g = new Image();
        g.src = set.logo;
        g.alt = '';
        return g.decode().then(() => { if (!el.classList.contains('mulai')) muka.replaceChildren(g); });
    }).catch(() => {}).finally(() => { logoSiap = true; });

    // Gerbang 3D dimuat di samping. Kalau perangkat tidak mendukung atau jaringan lambat, pembuka cukup memudar.
    let gerbang = null, sejak = 0, gagal = tenang;
    if (!tenang) {
        const s = document.createElement('script');
        s.src = document.currentScript.src.replace('pembuka.js', 'gerbang.js');
        s.onerror = () => { gagal = true; };
        s.onload = () => {
            if (selesai) return;
            try {
                gerbang = window.buatGerbang(el.querySelector('canvas'));
                sejak = performance.now();
                el.classList.add('tiga-d');
            } catch { gagal = true; }
        };
        document.head.append(s);
    }

    const mulai = performance.now();
    let lewati = false, selesai = false, lanjut, putar = 0;
    /** Selesai saat beranda mulai terlihat; animasi halaman menunggu ini. */
    window.pembuka = new Promise((r) => { lanjut = r; });
    const siap = () => window.situsSiap && [...document.querySelectorAll('.slide.tampak img')].every((g) => g.complete);
    const buka = () => {
        if (selesai) return;
        selesai = true;
        clearInterval(jam);
        removeEventListener('keydown', tekan);
        document.documentElement.classList.remove('ada-pembuka');
        if (gerbang && !lewati) {
            el.classList.add('terbuka');
            setTimeout(lanjut, 1800);
            gerbang.buka().then(() => el.remove());
            setTimeout(() => el.remove(), 6000);
        } else {
            el.classList.add('pudar');
            lanjut();
            setTimeout(() => { gerbang?.hapus(); el.remove(); }, 500);
        }
    };
    const jam = setInterval(() => {
        const kini = performance.now(), t = kini - mulai;
        // Urutannya: gerbang terlihat, logo dan nama dianimasikan sampai selesai, baru pintu dibuka.
        const boleh = (logoSiap || t > 2500) && (gagal || t > 6000 || (gerbang && kini - sejak > 700));
        if (!putar && boleh) { putar = kini; el.classList.add('mulai'); }
        const cukup = putar && kini - putar > TAMPIL;
        if ((siap() && (lewati || cukup)) || t > BATAS) buka();
    }, 60);
    const tekan = () => { lewati = true; };
    el.addEventListener('click', tekan);
    addEventListener('keydown', tekan);
})();
