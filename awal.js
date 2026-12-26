/** Dijalankan paling awal, sebelum halaman digambar. Dipisah dari HTML supaya skrip sisipan bisa dilarang total. */
window.dataSitus = fetch('data.json', { cache: 'no-cache' });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('gerak');
    setTimeout(() => window.situsSiap || document.documentElement.classList.remove('gerak'), 12000);
}
