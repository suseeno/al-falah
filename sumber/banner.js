/** Banner interaktif: bisa ditarik, mengikuti kursor, dan berganti otomatis tiap 6 detik. */
const JEDA = 6000, GESER = 480;

export function pasangBanner(gerak) {
    const el = document.querySelector('[data-banner]');
    if (!el) return () => {};
    const slide = [...el.querySelectorAll('[data-slide]')];
    const batal = new AbortController();
    const opsi = { signal: batal.signal };

    // Kedalaman: lapisan gambar bergeser sedikit mengikuti kursor.
    if (gerak && matchMedia('(hover: hover) and (min-width: 768px)').matches) {
        let bingkai = 0;
        el.addEventListener('pointermove', (e) => {
            if (bingkai || e.pointerType !== 'mouse') return;
            bingkai = requestAnimationFrame(() => {
                bingkai = 0;
                el.style.setProperty('--mx', (0.5 - e.clientX / innerWidth).toFixed(3));
                el.style.setProperty('--my', (0.5 - e.clientY / innerHeight).toFixed(3));
            });
        }, opsi);
        el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); }, opsi);
    }
    if (slide.length < 2) return () => batal.abort();

    const tab = [...el.querySelectorAll('[data-tab]')];
    const tombolJeda = el.querySelector('[data-jeda]');
    let kini = 0, jam, rapi, mau = gerak, tahan = false, tarik = null;
    const urut = (n) => (n + slide.length) % slide.length;
    const letak = (s, p) => s.style.setProperty('--p', p);

    const atur = () => {
        clearTimeout(jam);
        const jalan = mau && !tahan && !tarik && !document.hidden && scrollY < 40;
        el.classList.toggle('berjalan', jalan);
        tombolJeda.setAttribute('aria-label', mau ? 'Hentikan pergantian otomatis' : 'Jalankan pergantian otomatis');
        if (jalan) jam = setTimeout(() => ke(kini + 1, 1), JEDA);
    };
    const bersihkan = (...pakai) => slide.forEach((s) => s.classList.toggle('tampak', pakai.includes(s)));
    /** Menaruh banner tetangga di sisi yang benar tanpa animasi. */
    const siapkan = (s, sisi) => { el.classList.add('langsung'); letak(s, sisi); void el.offsetWidth; el.classList.remove('langsung'); };
    const ke = (n, arah = n > kini ? 1 : -1) => {
        n = urut(n);
        clearTimeout(rapi);
        if (n !== kini) {
            const lama = slide[kini], baru = slide[n];
            bersihkan(lama, baru);
            if (tarik?.baru !== baru) siapkan(baru, arah);
            letak(lama, -arah);
            letak(baru, 0);
            kini = n;
            slide.forEach((s, i) => { s.inert = i !== kini; });
            tab.forEach((t, i) => (i === kini ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
        } else letak(slide[kini], 0);
        el.style.setProperty('--dx', '0px');
        rapi = setTimeout(() => bersihkan(slide[kini]), gerak ? GESER + 40 : 0);
        atur();
    };

    el.querySelector('[data-mundur]').addEventListener('click', () => ke(kini - 1, -1), opsi);
    el.querySelector('[data-maju]').addEventListener('click', () => ke(kini + 1, 1), opsi);
    tab.forEach((t, i) => t.addEventListener('click', () => ke(i), opsi));
    tombolJeda.addEventListener('click', () => { mau = !mau; tahan = false; atur(); }, opsi);
    el.addEventListener('keydown', (e) => { const a = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (a) { e.preventDefault(); ke(kini + a, a); } }, opsi);
    el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && e.target !== tombolJeda) { tahan = true; atur(); } }, opsi);
    el.addEventListener('focusout', () => { tahan = false; atur(); }, opsi);

    // Tarik dengan mouse atau jari; banner menempel pada gerakan.
    el.addEventListener('pointerdown', (e) => {
        if (e.button || e.target.closest('a, button') || scrollY > 200) return;
        tarik = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, mulai: false, baru: null, sisi: 0 };
    }, opsi);
    el.addEventListener('pointermove', (e) => {
        if (!tarik || e.pointerId !== tarik.id) return;
        const dx = e.clientX - tarik.x;
        if (!tarik.mulai) {
            if (Math.abs(e.clientY - tarik.y) > 10 && Math.abs(e.clientY - tarik.y) > Math.abs(dx)) { tarik = null; return; }
            if (Math.abs(dx) < 7) return;
            tarik.mulai = true;
            clearTimeout(rapi);
            el.setPointerCapture(e.pointerId);
            el.classList.add('ditarik');
            atur();
        }
        const sisi = dx < 0 ? 1 : -1;
        if (sisi !== tarik.sisi) {
            tarik.sisi = sisi;
            tarik.baru = slide[urut(kini + sisi)];
            bersihkan(slide[kini], tarik.baru);
            letak(tarik.baru, sisi);
        }
        tarik.dx = dx;
        el.style.setProperty('--dx', `${dx}px`);
    }, opsi);
    const lepas = (e) => {
        if (!tarik || e.pointerId !== tarik.id) return;
        const { mulai, dx, sisi, t } = tarik;
        el.classList.remove('ditarik');
        if (!mulai) { tarik = null; return; }
        void el.offsetWidth;
        const cepat = Math.abs(dx) / Math.max(1, e.timeStamp - t) > 0.4 && Math.abs(dx) > 25;
        if (e.type !== 'pointercancel' && (cepat || Math.abs(dx) > el.clientWidth * 0.18)) ke(kini + sisi, sisi);
        else ke(kini);
        tarik = null;
        atur();
    };
    el.addEventListener('pointerup', lepas, opsi);
    el.addEventListener('pointercancel', lepas, opsi);
    el.addEventListener('dragstart', (e) => e.preventDefault(), opsi);

    document.addEventListener('visibilitychange', atur, opsi);
    let diAtas = scrollY < 40;
    addEventListener('scroll', () => { const a = scrollY < 40; if (a !== diAtas) { diAtas = a; atur(); } }, { ...opsi, passive: true });

    atur();
    return () => { clearTimeout(jam); clearTimeout(rapi); batal.abort(); };
}
