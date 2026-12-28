/** Gerakan saat kursor diarahkan: kartu sedikit miring dan tombol bergeser tipis. Hanya untuk perangkat bermouse. */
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
            const sudut = Math.hypot(px, py) * Math.min(2.5, 800 / kotak.width);
            el.style.rotate = `${(-py).toFixed(3)} ${px.toFixed(3)} 0 ${sudut.toFixed(2)}deg`;
        } else el.style.translate = `${(px * Math.min(3, kotak.width * 0.04)).toFixed(1)}px ${(py * 2).toFixed(1)}px`;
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

    document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        x = e.clientX; y = e.clientY;
        bingkai ||= requestAnimationFrame(gerak);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', lepas);
}
