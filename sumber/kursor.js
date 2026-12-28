/** Foto membesar ke arah titik yang ditunjuk kursor. */
export function pasangKursor() {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    document.addEventListener('pointermove', (e) => {
        const el = e.pointerType === 'mouse' && e.target.closest('[data-zoom], .baris');
        const foto = el && (el.matches('[data-zoom]') ? el : el.querySelector('[data-zoom]'));
        if (!foto) return;
        const k = foto.getBoundingClientRect(), persen = (n) => `${Math.max(0, Math.min(100, n * 100)).toFixed(1)}%`;
        foto.style.setProperty('--zx', persen((e.clientX - k.left) / k.width));
        foto.style.setProperty('--zy', persen((e.clientY - k.top) / k.height));
    }, { passive: true });
}
