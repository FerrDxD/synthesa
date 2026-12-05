# Kebijakan Keamanan

Synthesa adalah situs statis satu halaman: tanpa server, tanpa akun, tanpa database, dan tanpa permintaan jaringan saat dijalankan. Meski begitu, laporan keamanan tetap kami terima dengan serius.

## Versi yang didukung

Proyek ini belum punya rilis stabil. Perbaikan keamanan hanya diterapkan ke branch `main`.

| Versi                 | Didukung |
| --------------------- | -------- |
| `main` (HEAD)         | Ya       |
| Commit atau fork lama | Tidak    |

## Melaporkan kerentanan

**Jangan buka issue publik untuk masalah keamanan.**

Gunakan pelaporan privat GitHub:

1. Buka `https://github.com/FerrDxD/synthesa/security/advisories/new`.
2. Pilih **Report a vulnerability**.
3. Isi detail laporan.

Jika pelaporan privat tidak tersedia, hubungi maintainer [@FerrDxD](https://github.com/FerrDxD) secara privat melalui GitHub. Jangan mengirim detail kerentanan ke issue, diskusi, atau pull request publik.

Sertakan sebanyak mungkin dari ini:

- deskripsi masalah dan dampaknya;
- langkah reproduksi yang jelas;
- versi, commit, atau branch yang terdampak;
- bukti konsep (tanpa data pribadi atau rahasia);
- saran perbaikan bila ada.

Kami akan berusaha mengonfirmasi laporan dalam 7 hari dan memberi tahu status penanganannya. Ini proyek yang dikelola secara sukarela, jadi tidak ada jaminan waktu perbaikan atau program bounty.

## Cakupan

**Termasuk:**

- Cross-site scripting (XSS) atau injeksi HTML/atribut dari konten, data pemain, atau input;
- penggunaan `v-html` atau penyisipan DOM yang tidak aman;
- konten JSON yang bisa merusak state atau memicu error yang tidak tertangani;
- masalah pada penanganan `localStorage` (data rusak, kuota penuh, mode privat) yang berujung pada crash;
- kebocoran rahasia, token, atau kredensial yang ter-commit;
- kerentanan rantai pasok pada dependensi atau skrip build;
- konfigurasi build atau hosting yang membuka jalan bagi serangan.

**Tidak termasuk:**

- serangan yang membutuhkan akses fisik ke perangkat atau perangkat yang sudah dikuasai penyerang;
- Denial of Service pada perangkat atau browser pengguna sendiri;
- laporan hasil pemindai otomatis tanpa bukti dampak;
- masalah pada dependensi yang sudah dilaporkan ke proyek hulu (tetap beri tahu kami bila dampaknya sampai ke Synthesa);
- ketidaktepatan sains atau saran konten — laporkan sebagai issue biasa, bukan laporan keamanan.

## Prinsip keamanan proyek

- Situs statis; tidak ada server, akun, atau database.
- Konten diimpor statis dari `src/data/*.json` dan divalidasi `tests/data.test.ts`. Tidak ada `fetch` ke jaringan saat runtime.
- Hanya `src/storage/store.ts` yang menyentuh `localStorage`, dan semua aksesnya dibungkus try/catch.
- Tidak ada `alert()`, `confirm()`, atau `prompt()`; konfirmasi dibuat di dalam halaman.
- Dependensi runtime hanya `vue`. Dependensi baru harus disetujui maintainer.
- Teks pemain dirender sebagai teks, bukan HTML mentah.

## Safe harbor

Kami menganggap riset keamanan dengan niat baik sebagai aktivitas yang sah. Mohon:

- hanya menguji pada salinan milik sendiri;
- tidak mengakses, mengubah, atau menyebarkan data orang lain;
- tidak mengganggu layanan atau pengguna lain;
- tidak mengeksploitasi kerentanan lebih jauh dari yang diperlukan untuk membuktikannya;
- beri kami waktu wajar untuk memperbaiki sebelum publikasi.

## Kredit

Bila Anda mau, kami akan mencantumkan nama atau tautan Anda di catatan perbaikan setelah laporan ditangani.
