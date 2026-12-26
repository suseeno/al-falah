/** Banner berganti: otomatis tiap 7 detik, bisa digeser, dan berhenti saat pengunjung memintanya. */
const JEDA = 7000;

export function pasangBanner(gerak) {
    const el = document.querySelector('[data-banner]');
    const slide = el ? [...el.querySelectorAll('[data-slide]')] : [];
    if (slide.length < 2) return () => {};
    const titik = [...el.querySelectorAll('[data-titik]')];
    const tombolJeda = el.querySelector('[data-jeda]');
    const batal = new AbortController();
    const opsi = { signal: batal.signal };
    let kini = 0, jam, mau = gerak, tahan = false;

    const atur = () => {
        clearTimeout(jam);
        const jalan = mau && !tahan && !document.hidden && scrollY < 40;
        el.classList.toggle('berjalan', jalan);
        tombolJeda.setAttribute('aria-label', mau ? 'Hentikan pergantian otomatis' : 'Jalankan pergantian otomatis');
        if (jalan) jam = setTimeout(() => ke(kini + 1), JEDA);
    };
    const ke = (n) => {
        kini = (n + slide.length) % slide.length;
        slide.forEach((s, i) => { s.classList.toggle('aktif', i === kini); s.inert = i !== kini; });
        titik.forEach((t, i) => (i === kini ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
        atur();
    };

    el.querySelector('[data-mundur]').addEventListener('click', () => ke(kini - 1), opsi);
    el.querySelector('[data-maju]').addEventListener('click', () => ke(kini + 1), opsi);
    titik.forEach((t, i) => t.addEventListener('click', () => ke(i), opsi));
    tombolJeda.addEventListener('click', () => { mau = !mau; tahan = false; atur(); }, opsi);
    el.addEventListener('keydown', (e) => { const a = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (a) { e.preventDefault(); ke(kini + a); } }, opsi);
    // Berhenti sementara saat pengunjung membaca atau memakai papan ketik di dalam banner.
    el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && e.target !== tombolJeda) { tahan = true; atur(); } }, opsi);
    el.addEventListener('focusout', () => { tahan = false; atur(); }, opsi);
    document.addEventListener('visibilitychange', atur, opsi);
    let diAtas = true;
    addEventListener('scroll', () => { const a = scrollY < 40; if (a !== diAtas) { diAtas = a; atur(); } }, { ...opsi, passive: true });
    // Geser dengan jari
    let x = null, y = 0;
    el.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { ...opsi, passive: true });
    el.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - (x ?? 0), dy = e.changedTouches[0].clientY - y;
        if (x !== null && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) ke(kini + (dx < 0 ? 1 : -1));
        x = null;
    }, { ...opsi, passive: true });

    atur();
    return () => { clearTimeout(jam); batal.abort(); };
}
