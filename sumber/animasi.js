/** Gulir halus (Lenis) dan animasi yang mengikuti gulir (GSAP ScrollTrigger). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.75 });

export function buatGulir() {
    const gerak = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = gerak ? new Lenis({ lerp: 0.13, wheelMultiplier: 0.95 }) : null;
    if (lenis) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
    }
    return {
        gerak,
        ke(el, langsung = false) {
            if (lenis) lenis.scrollTo(el, { duration: 0.9, immediate: langsung, force: true });
            else el === 0 ? scrollTo(0, 0) : el.scrollIntoView();
        },
        berhenti: () => lenis?.stop(),
        lanjut: () => lenis?.start(),
        ukurUlang: () => { lenis?.resize(); ScrollTrigger.refresh(); },
    };
}

/** Memasang semua animasi halaman. Mengembalikan fungsi untuk melepasnya. */
export function pasangAnimasi(akar = document) {
    const q = (s) => gsap.utils.toArray(s, akar).filter((e) => akar.contains(e));
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Daftar dan foto muncul pelan saat digulir
        q('[data-kelompok]').forEach((k) => {
            const anak = [...k.children];
            gsap.set(anak, { autoAlpha: 0, y: 22 });
            ScrollTrigger.batch(anak, { start: 'top 92%', once: true, onEnter: (e) => gsap.to(e, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.55, overwrite: true, clearProps: 'transform' }) });
        });
        q('[data-buka]').forEach((el) => gsap.fromTo(el, { autoAlpha: 0, clipPath: 'inset(0% 0% 18% 0%)' }, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, clearProps: 'clipPath', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

        // Angka statistik
        q('[data-hitung]').forEach((el) => {
            const akhir = Number(el.dataset.hitung), n = { v: 0 };
            const tulis = () => { el.textContent = el.dataset.polos ? Math.round(n.v) : Math.round(n.v).toLocaleString('id-ID'); };
            tulis();
            gsap.to(n, { v: akhir, duration: 1.1, ease: 'power2.out', onUpdate: tulis, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        });

        // Foto banner tertinggal sedikit saat halaman digulir
        const banner = akar.querySelector('[data-banner]');
        if (banner) gsap.to(gsap.utils.toArray('[data-hero-latar]', banner), { yPercent: 10, ease: 'none', scrollTrigger: { trigger: banner, start: 'top top', end: 'bottom top', scrub: true } });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
}
