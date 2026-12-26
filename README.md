# Situs Yayasan Perguruan Al-Falah

- Situs: https://suseeno.github.io/al-falah/
- Panel admin: https://suseeno.github.io/al-falah/admin/

## Cara kerja

Seluruh isi situs ada di `data.json`. Panel admin mengubah berkas itu, foto di folder `foto/`, dan bagian judul di `index.html` lewat API GitHub, lalu GitHub Pages memperbarui situs.

Masuk ke panel memakai fine-grained personal access token GitHub yang hanya diberi akses ke repo ini, dengan izin **Contents: Read and write**. Token tidak disimpan di repo.

Repo ini publik, jadi draf artikel juga bisa dibaca di `data.json`. Jangan menyimpan data pribadi siswa di sini.

## Mengubah tampilan

Sumbernya ada di `sumber/`. Berkas `app.js` dan `gaya.css` adalah hasil jadinya.

```bash
npm install
npm run build
```
