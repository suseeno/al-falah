/** Gulir halus (Lenis) dan animasi yang mengikuti gulir (GSAP ScrollTrigger). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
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
        // Judul naik baris demi baris
        q('[data-judul]').forEach((el) => {
            SplitText.create(el, {
                type: 'lines,words', mask: 'lines', autoSplit: true, wordsClass: 'kata',
                onSplit: (s) => {
                    gsap.set(el, { visibility: 'visible' });
                    // Setelah tampil, topeng baris dilepas supaya kata boleh terangkat saat disorot.
                    return gsap.from(s.lines, { onComplete: () => s.masks.forEach((m) => { m.style.overflow = 'visible'; }), yPercent: 105, duration: 0.8, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
                },
            });
        });

        // Teks dan kelompok kartu
        q('[data-muncul]').forEach((el) => gsap.fromTo(el, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, clearProps: 'transform', delay: Number(el.dataset.muncul) || 0, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
        q('[data-kelompok]').forEach((k) => {
            const anak = [...k.children];
            gsap.set(anak, { autoAlpha: 0, y: 60 });
            ScrollTrigger.batch(anak, { start: 'top 90%', once: true, onEnter: (e) => gsap.to(e, { autoAlpha: 1, y: 0, stagger: 0.07, overwrite: true, clearProps: 'transform' }) });
        });

        // Foto terbuka dari bawah lalu bergeser pelan
        q('[data-buka]').forEach((el) => {
            const img = el.querySelector('img');
            gsap.set(el, { visibility: 'visible' });
            gsap.from(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
            gsap.fromTo(img, { scale: 1.18, yPercent: -6 }, { scale: 1.18, yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // Bintang berputar mengikuti gulir
        q('[data-putar]').forEach((el) => gsap.fromTo(el, { rotation: -40 }, { rotation: Number(el.dataset.putar) || 90, ease: 'none', scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top bottom', end: 'bottom top', scrub: 1 } }));

        // Visi terbaca kata demi kata
        q('[data-baca]').forEach((el) => {
            const s = SplitText.create(el, { type: 'words' });
            gsap.fromTo(s.words, { opacity: 0.2 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: 0.6 } });
        });

        // Angka statistik
        q('[data-hitung]').forEach((el) => {
            const akhir = Number(el.dataset.hitung), n = { v: 0 };
            const tulis = () => { el.textContent = el.dataset.polos ? Math.round(n.v) : Math.round(n.v).toLocaleString('id-ID'); };
            tulis();
            gsap.to(n, { v: akhir, duration: 2, ease: 'power2.out', onUpdate: tulis, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        });

        // Garis kemajuan membaca
        gsap.fromTo('#kemajuan', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    });

    // Hero: layar lebar melewati gerbang menuju halaman sekolah
    const hero = akar.querySelector('[data-hero]');
    if (hero) {
        const [latar, selasar, gelap, teks] = ['latar', 'selasar', 'gelap', 'teks'].map((n) => gsap.utils.toArray(`[data-hero-${n}]`, hero));
        mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
            const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: 0.8, anticipatePin: 1 } });
            tl.to(teks, { yPercent: -35, autoAlpha: 0, duration: 0.4 }, 0).to(gelap, { autoAlpha: 0, duration: 0.7 }, 0.1);
            const kendali = hero.querySelector('[data-kendali]');
            if (kendali) tl.to(kendali, { autoAlpha: 0, duration: 0.2 }, 0);
            if (selasar.length) tl.to(selasar, { scale: 4.2, duration: 1, ease: 'power1.in' }, 0).to(selasar, { autoAlpha: 0, duration: 0.2 }, 0.8);
            tl.fromTo(latar, { scale: 1 }, { scale: 1.22, duration: 1 }, 0);
        });
        mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1023px)', () => {
            const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
            gsap.to(latar, { yPercent: 14, ease: 'none', scrollTrigger: st });
            if (selasar.length) gsap.to(selasar, { scale: 1.35, ease: 'none', scrollTrigger: { ...st } });
            gsap.to(teks, { yPercent: 18, opacity: 0.2, ease: 'none', scrollTrigger: { ...st } });
        });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
}
