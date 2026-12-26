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

## Keamanan

- Situs ini tidak punya server, database, atau halaman masuk dengan kata sandi, jadi satu-satunya jalan mengubahnya adalah lewat akun GitHub pemilik atau token yang diberi izin.
- Content Security Policy di `index.html` dan `admin/index.html` melarang skrip dari luar dan skrip sisipan. Jangan menambahkan `<script>` langsung di HTML.
- Isi `data.json` diperiksa oleh `amankan()` dan `saring()` di `bersama.js` sebelum ditampilkan.
- Panel hanya menerima fine-grained token, menolak dibuka di dalam situs lain, dan keluar otomatis setelah 20 menit.

### Kalau situs diubah orang lain

1. Cabut semua token di https://github.com/settings/personal-access-tokens, ganti kata sandi GitHub, dan aktifkan verifikasi dua langkah.
2. Buka https://github.com/suseeno/al-falah/commits/main dan cari perubahan yang tidak dikenal.
3. Kembalikan dengan `git revert <kode-commit>`, lalu push. Semua versi lama tersimpan di riwayat.
