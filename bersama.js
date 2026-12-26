/** Fungsi yang dipakai situs dan panel admin. */
export const e = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);

const TAG = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'A', 'H2', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'DIV', 'SPAN']);

/** Menyisakan format teks dasar saja; skrip, gaya, dan atribut lain dibuang. */
export function saring(html) {
    const dok = new DOMParser().parseFromString(html || '', 'text/html');
    for (const el of [...dok.body.querySelectorAll('*')]) {
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'SVG', 'svg', 'TEMPLATE', 'MATH', 'math'].includes(el.tagName)) { el.remove(); continue; }
        if (!TAG.has(el.tagName)) { el.replaceWith(...el.childNodes); continue; }
        for (const a of [...el.attributes]) if (!(el.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:)/i.test(a.value))) a.remove();
    }
    return dok.body.innerHTML;
}

/** Bagian <head> yang mengikuti isi pengaturan. Ditulis ulang setiap kali panel menerbitkan perubahan. */
export function meta(s) {
    const judul = `${s.nama} | Pendidikan Berkarakter Islami`;
    return `<!--meta-->
<title>${e(judul)}</title>
<meta name="description" content="${e(s.deskripsi)}">
<meta property="og:type" content="website"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${e(judul)}"><meta property="og:description" content="${e(s.deskripsi)}">${s.mode_contoh ? '\n<meta name="robots" content="noindex, nofollow">' : ''}
<!--/meta-->`;
}
