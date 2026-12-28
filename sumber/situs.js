import './gaya.css';
import { amankan } from '../bersama.js';
import { buatGulir, pasangAnimasi } from './animasi.js';
import { pasangIsi, pasangKepala } from './interaksi.js';
import { pasangBanner } from './banner.js';
import { pasangKursor } from './kursor.js';
import * as T from './templat.js';

const isi = document.getElementById('isi');

function pasangForm(s) {
    const form = document.querySelector('[data-form]');
    if (!form) return;
    const salah = (k, t = '') => { form.elements[k].setAttribute('aria-invalid', String(!!t)); form.querySelector(`#e-${k}`).textContent = t; };
    form.addEventListener('input', (ev) => ev.target.getAttribute('aria-invalid') === 'true' && salah(ev.target.name));
    form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const v = Object.fromEntries(new FormData(form));
        const galat = {
            nama: v.nama.trim().length < 3 ? 'Tulis nama lengkap, minimal 3 huruf.' : '',
            topik: v.topik ? '' : 'Pilih keperluan Anda.',
            pesan: v.pesan.trim().length < 10 ? 'Tulis pesan minimal 10 huruf.' : '',
        };
        Object.entries(galat).forEach(([k, t]) => salah(k, t));
        const awal = Object.keys(galat).find((k) => galat[k]);
        if (awal) return form.elements[awal].focus();
        const status = form.querySelector('[role=status]');
        if (!s.whatsapp) { status.textContent = 'Pesan belum terkirim, karena nomor WhatsApp yayasan belum diisi.'; return; }
        window.open(T.wa(s, `Assalamu'alaikum, saya ${v.nama.trim()}.\nKeperluan: ${v.topik}\n\n${v.pesan.trim()}`), '_blank', 'noopener');
        status.textContent = 'WhatsApp dibuka di tab baru. Tekan kirim di sana untuk menyelesaikan.';
    });
}

async function mulai() {
    const r = await (window.dataSitus ?? fetch('data.json', { cache: 'no-cache' }));
    if (!r.ok) throw new Error(r.status);
    const d = amankan(await r.json());
    isi.insertAdjacentHTML('beforebegin', T.kepala(d));
    isi.insertAdjacentHTML('afterend', T.kaki(d));
    const gulir = buatGulir();
    pasangKepala(gulir);
    let kini = null, lepas = () => {}, lepasBanner = () => {};

    const tampil = () => {
        const h = decodeURIComponent(location.hash.slice(1));
        if (h === 'isi') return;
        const a = h.startsWith('artikel-') && T.terbit(d).find((x) => `artikel-${x.slug}` === h);
        const u = h.startsWith('unit-') && d.unit.find((x) => x.tampil && `unit-${x.slug}` === h);
        const [lain, menu, nama] = { 'profil-lengkap': [T.profil, 'profil', 'Profil Yayasan'], 'halaman-pendidikan': [T.pendidikan, 'pendidikan', 'Pendidikan'], 'halaman-galeri': [T.galeri, 'galeri', 'Galeri'], 'halaman-guru': [T.guru, 'guru', 'Tenaga Pendidik'], 'halaman-prestasi': [T.prestasi, 'prestasi', 'Prestasi'], 'semua-berita': [T.berita, 'berita', 'Berita dan Artikel'], 'halaman-kontak': [T.kontak, 'kontak', 'Kontak'], pendaftaran: [T.pendaftaran, '-', 'Informasi Pendaftaran'] }[h] ?? [];
        const hal = a || u || lain ? h : 'beranda';
        const ke = (langsung) => { const el = document.getElementById(h); if (el) gulir.ke(el, langsung); };
        if (hal === kini) return ke(false);
        lepas();
        lepasBanner();
        isi.innerHTML = a ? T.artikel(d, a) : u ? T.unit(d, u) : lain ? lain(d) : T.beranda(d);
        kini = hal;
        isi.removeAttribute('style');
        document.title = hal === 'beranda' ? `${d.set.nama} | Pendidikan Berkarakter Islami` : `${nama ?? isi.querySelector('h1').textContent} | ${d.set.nama}`;
        pasangIsi(gulir);
        pasangForm(d.set);
        document.getElementById('kepala').dataset.halaman = a ? 'berita' : u ? 'pendidikan' : (menu ?? '');
        const hidupkan = (pertama) => {
            // Beranda masuk bertahap: foto mundur perlahan, kendali banner naik, dan menu turun pada kunjungan pertama.
            if (hal === 'beranda' && scrollY < 40) for (const x of [isi.querySelector('[data-banner]'), pertama && document.getElementById('kepala')]) if (x) { x.classList.add('masuk'); setTimeout(() => x.classList.remove('masuk'), 2800); }
            lepasBanner = pasangBanner(gulir.gerak); // Tulisan menunggu sebentar supaya tidak tertutup logo yang sedang terbang ke menu.
            if (pertama) { const jam = setTimeout(() => { lepas = pasangAnimasi(); gulir.ukurUlang(); }, 520); lepas = () => clearTimeout(jam); } else lepas = pasangAnimasi();
        };
        if (window.pembuka) {
            // Animasi halaman baru dimulai saat pembuka memudar.
            const p = window.pembuka;
            window.pembuka = null;
            lepas = lepasBanner = () => {};
            gulir.berhenti();
            p.then(() => { gulir.lanjut(); if (kini === hal) { hidupkan(true); gulir.ukurUlang(); } });
        } else hidupkan();
        gulir.ukurUlang();
        gulir.ke(0, true);
        dispatchEvent(new Event('scroll'));
        if (hal === 'beranda' && h && h !== 'beranda') requestAnimationFrame(() => ke(true));
    };
    document.addEventListener('click', (ev) => { const l = ev.target.closest('a[href^="#"]'); if (l && l.hash === location.hash && !document.getElementById(l.hash.slice(1))) gulir.ke(0); });
    addEventListener('hashchange', tampil);
    addEventListener('popstate', tampil);
    tampil();
    pasangKursor();
    window.situsSiap = true;
}
mulai().catch(() => { document.documentElement.classList.remove('gerak'); isi.innerHTML = '<p style="padding:20vh 8vw;color:#fff;font-size:1.2rem">Halaman gagal dimuat. Periksa koneksi internet, lalu muat ulang.</p>'; });
