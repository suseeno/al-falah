/** Gerakan saat kursor diarahkan: kartu miring, tombol tertarik kursor, dan lingkaran penanda. Hanya untuk perangkat bermouse. */
const KARTU = '[data-kelompok] > article, [data-foto]';
/** Bidang yang menyala mengikuti posisi kursor. */
const SOROT = '[data-kelompok] > article, [data-foto], [data-form], [data-rel], [data-buka], #kontak .min-h-80, #keunggulan dl > div, main .rounded-br-\\[7rem\\].bg-mint, aside';
const TOMBOL = 'a.rounded-full, button.rounded-full, #tombol-wa';
const TAUTAN = 'a, button, select, label, summary';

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
            const sudut = Math.hypot(px, py) * Math.min(7, 2100 / kotak.width);
            el.style.rotate = `${(-py).toFixed(3)} ${px.toFixed(3)} 0 ${sudut.toFixed(2)}deg`;
        } else el.style.translate = `${(px * Math.min(8, kotak.width * 0.09)).toFixed(1)}px ${(py * 5).toFixed(1)}px`;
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

    // Lingkaran emas yang mengikuti kursor
    const cincin = document.createElement('div');
    cincin.id = 'cincin';
    cincin.setAttribute('aria-hidden', 'true');
    cincin.innerHTML = '<span>Tarik</span>';
    document.body.append(cincin);
    let cx = 0, cy = 0, jalan = false, sorot = null;
    const ikut = () => {
        cx += (x - cx) * 0.24;
        cy += (y - cy) * 0.24;
        cincin.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        jalan = Math.abs(x - cx) + Math.abs(y - cy) > 0.2;
        if (jalan) requestAnimationFrame(ikut);
    };
    document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        x = e.clientX; y = e.clientY;
        if (!cincin.classList.contains('ada')) { cx = x; cy = y; }
        const s = e.target.closest(SOROT);
        if (s !== sorot) { sorot?.classList.remove('menyala'); sorot = s; s?.classList.add('menyala'); }
        if (s) { const k = s.getBoundingClientRect(); s.style.setProperty('--sx', `${x - k.left}px`); s.style.setProperty('--sy', `${y - k.top}px`); }
        const isian = e.target.closest('input, textarea, select, dialog, iframe'), tautan = e.target.closest(TAUTAN);
        cincin.classList.toggle('ada', !isian);
        cincin.classList.toggle('besar', !!tautan);
        cincin.classList.toggle('tarik', !tautan && !e.target.closest('h1, h2, p') && !!e.target.closest('[data-banner]')?.querySelector('[data-kendali]') && scrollY < 200);
        bingkai ||= requestAnimationFrame(gerak);
        if (!jalan) { jalan = true; requestAnimationFrame(ikut); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { cincin.classList.remove('ada'); lepas(); sorot?.classList.remove('menyala'); sorot = null; });
    document.addEventListener('pointerdown', () => cincin.classList.add('tekan'));
    for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => cincin.classList.remove('tekan'));
}
