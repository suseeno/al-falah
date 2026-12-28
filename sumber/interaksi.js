/** Interaksi halaman: galeri, testimoni, akordeon, dan formulir kontak. */
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function pasangKepala(gulir) {
    const kepala = document.getElementById('kepala');
    const tombol = document.getElementById('tombol-menu');
    const tutup = (fokus) => {
        kepala.classList.remove('buka');
        tombol.setAttribute('aria-expanded', 'false');
        tombol.setAttribute('aria-label', 'Buka menu');
        segarkan();
        if (fokus) tombol.focus();
    };
    const segarkan = () => {
        let kini = kepala.dataset.halaman || null;
        for (const a of $$('[data-bagian]', kepala)) {
            if (kepala.dataset.halaman) break;
            const el = document.getElementById(a.dataset.bagian);
            if (el && el.getBoundingClientRect().top <= innerHeight * 0.35) kini = a.dataset.bagian;
        }
        for (const a of $$('[data-bagian]', kepala)) a.dataset.bagian === kini ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
    };
    tombol.addEventListener('click', () => {
        if (kepala.classList.contains('buka')) return tutup();
        kepala.classList.add('buka');
        tombol.setAttribute('aria-expanded', 'true');
        tombol.setAttribute('aria-label', 'Tutup menu');
    });
    document.getElementById('menu-ponsel').addEventListener('click', (e) => e.target.closest('a') && tutup());
    addEventListener('keydown', (e) => e.key === 'Escape' && kepala.classList.contains('buka') && tutup(true));
    matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && tutup());
    addEventListener('scroll', segarkan, { passive: true });
    segarkan();

    // Tautan ke bagian di halaman yang sama digulir halus.
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href*="#"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.pathname !== location.pathname || a.host !== location.host) return;
        const tujuan = document.getElementById(a.hash.slice(1));
        if (!tujuan) return;
        e.preventDefault();
        history.pushState(null, '', a.hash);
        gulir.ke(tujuan);
    });
}

export function pasangIsi(gulir) {
    pasangGaleri(gulir);
    pasangTestimoni();
}

function pasangGaleri(gulir) {
    const galeri = document.querySelector('[data-galeri]');
    if (!galeri) return;
    const item = $$('[data-foto]', galeri);
    const saring = $$('[data-saring]', galeri);
    const dialog = galeri.querySelector('dialog');
    const [gambar, judul, ket] = ['img', '[data-judul-foto]', '[data-ket]'].map((s) => dialog.querySelector(s));
    let tampil = item, kini = 0;

    for (const b of saring) b.addEventListener('click', () => {
        saring.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        tampil = item.filter((i) => !b.dataset.saring || i.dataset.kategori === b.dataset.saring);
        item.forEach((i) => { i.hidden = !tampil.includes(i); });
        if (gulir.gerak) tampil.forEach((i, n) => i.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: n * 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
        gulir.ukurUlang();
    });

    const lihat = (n) => {
        kini = (n + tampil.length) % tampil.length;
        const f = tampil[kini], sumber = f.querySelector('img');
        gambar.src = sumber.src;
        gambar.alt = sumber.alt;
        judul.textContent = f.dataset.foto;
        ket.textContent = `${f.dataset.namaKategori}, ${kini + 1} dari ${tampil.length}`;
        if (gulir.gerak) gambar.animate([{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
    };
    item.forEach((f) => f.addEventListener('click', () => { lihat(tampil.indexOf(f)); dialog.showModal(); gulir.berhenti(); }));
    dialog.querySelector('[data-mundur]').addEventListener('click', () => lihat(kini - 1));
    dialog.querySelector('[data-maju]').addEventListener('click', () => lihat(kini + 1));
    dialog.querySelector('[data-tutup]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
    dialog.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') lihat(kini + 1); if (e.key === 'ArrowLeft') lihat(kini - 1); });
    dialog.addEventListener('close', () => gulir.lanjut());
}

function pasangTestimoni() {
    const bagian = document.querySelector('[data-testimoni]');
    if (!bagian) return;
    const rel = bagian.querySelector('[data-rel]');
    const angka = bagian.querySelector('[data-angka]');
    const n = rel.children.length;
    const kini = () => Math.round(rel.scrollLeft / rel.clientWidth);
    const ke = (i) => rel.scrollTo({ left: ((i + n) % n) * rel.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    bagian.querySelector('[data-mundur]')?.addEventListener('click', () => ke(kini() - 1));
    bagian.querySelector('[data-maju]')?.addEventListener('click', () => ke(kini() + 1));
    rel.addEventListener('scroll', () => { if (angka) angka.textContent = `${kini() + 1} dari ${n}`; }, { passive: true });
    rel.addEventListener('keydown', (e) => {
        const arah = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (arah) { e.preventDefault(); ke(kini() + arah); }
    });
}
