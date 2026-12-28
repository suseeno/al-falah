/** Gerakan saat kursor diarahkan: titik dan lingkaran emas, kartu sedikit miring, dan tombol yang tertarik kursor. Hanya untuk perangkat bermouse. */
const KARTU = '[data-kelompok] > article, [data-foto]';
const TOMBOL = 'a.rounded-full, button.rounded-full, #tombol-wa';

export function pasangKursor() {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let el = null, kotak = null, jenis = '', x = 0, y = 0, bingkai = 0;

    const lepas = () => { if (el) { el.style.removeProperty('rotate'); el.style.removeProperty('translate'); el.classList.remove('disorot'); } el = null; };
    const gerak = () => {
        bingkai = 0;
        if (!el) return;
        kotak ??= el.getBoundingClientRect();
        const px = Math.max(-1, Math.min(1, ((x - kotak.left) / kotak.width) * 2 - 1)), py = Math.max(-1, Math.min(1, ((y - kotak.top) / kotak.height) * 2 - 1));
        if (jenis === 'kartu') {
            const sudut = Math.hypot(px, py) * Math.min(4, 1200 / kotak.width);
            el.style.rotate = `${(-py).toFixed(3)} ${px.toFixed(3)} 0 ${sudut.toFixed(2)}deg`;
        } else el.style.translate = `${(px * Math.min(6, kotak.width * 0.07)).toFixed(1)}px ${(py * 4).toFixed(1)}px`;
    };
    document.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const tombol = e.target.closest(TOMBOL), baru = tombol ?? e.target.closest(KARTU);
        if (baru === el) return;
        lepas();
        el = baru;
        jenis = tombol ? 'tombol' : 'kartu';
        kotak = null;
        el?.classList.add('disorot');
    });
    addEventListener('scroll', () => { kotak = null; }, { passive: true });

    // Titik emas tepat di kursor, diikuti lingkaran yang menyusul dan berubah sesuai benda yang disorot.
    const titik = document.createElement('div'), cincin = document.createElement('div');
    titik.id = 'titik'; cincin.id = 'cincin';
    for (const c of [titik, cincin]) { c.setAttribute('aria-hidden', 'true'); document.body.append(c); }
    cincin.innerHTML = '<i></i><span></span>';
    const tulisan = cincin.lastChild;
    let cx = 0, cy = 0, jalan = false;
    const taruh = (c, a, b) => { c.style.transform = `translate3d(${a}px, ${b}px, 0)`; };
    const ikut = () => {
        cx += (x - cx) * 0.2;
        cy += (y - cy) * 0.2;
        taruh(cincin, cx, cy);
        jalan = Math.abs(x - cx) + Math.abs(y - cy) > 0.2;
        if (jalan) requestAnimationFrame(ikut);
    };
    const sesuaikan = (t) => {
        const isian = t.closest('input, textarea, select, dialog, iframe, #pembuka'), galeri = t.closest('[data-foto]');
        const tautan = t.closest('a, button, label, summary'), banner = !tautan && t.closest('[data-banner]')?.querySelector('[data-kendali]') && !t.closest('h1, h2, p');
        // Seluruh kartu berita adalah tautan; tulisan "Baca" hanya muncul di atas fotonya supaya teks tetap terbaca.
        const kartu = t.closest('article a')?.closest('article').querySelector('img')?.getBoundingClientRect();
        const kata = galeri ? 'Lihat' : kartu && y > kartu.top && y < kartu.bottom ? 'Baca' : banner ? 'Geser' : '';
        if (kata) tulisan.textContent = kata;
        const jenisBaru = isian ? '' : kata ? 'ada kata' : tautan ? 'ada besar' : 'ada';
        cincin.className = jenisBaru + (cincin.classList.contains('tekan') ? ' tekan' : '');
        titik.className = jenisBaru;
    };
    document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        x = e.clientX; y = e.clientY;
        if (!cincin.classList.contains('ada')) { cx = x; cy = y; }
        taruh(titik, x, y);
        sesuaikan(e.target);
        bingkai ||= requestAnimationFrame(gerak);
        if (!jalan) { jalan = true; requestAnimationFrame(ikut); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { cincin.className = titik.className = ''; lepas(); });
    document.addEventListener('pointerdown', () => cincin.classList.add('tekan'));
    for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => cincin.classList.remove('tekan'));
}
