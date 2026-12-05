# Berkontribusi ke Synthesa

Terima kasih sudah tertarik membantu. Synthesa adalah sandbox lab kimia 2D untuk hiburan dan rasa penasaran — bukan panduan praktik laboratorium di dunia nyata.

Sebelum menulis kode, baca dokumen yang relevan:

- `docs/PRD.md` — keputusan produk dan aturan konten/keselamatan;
- `docs/ARCHITECT.md` — stack, struktur repo, dan kontrak modul;
- `docs/DESIGN.md` — token visual, komponen, copy, dan aksesibilitas;
- `AGENTS.md` — aturan kerja untuk agent dan kontributor.

Jika `PRD.md`, `ARCHITECT.md`, dan `DESIGN.md` bertentangan, urutannya: PRD untuk produk, ARCHITECT untuk arsitektur, DESIGN untuk tampilan.

## Prasyarat

- **Bun** sebagai package manager dan penjalan skrip. Jangan memakai npm, yarn, atau pnpm.
- Versi dependensi dikunci `bun.lock`; jangan hapus atau menulis ulang lockfile secara manual.
- **TypeScript `6.0.x`**. Jangan upgrade ke TypeScript 7: `vue-tsc` 3.4 belum mendukungnya dan `bun run typecheck` akan gagal.

## Menyiapkan lingkungan

```bash
git clone https://github.com/FerrDxD/synthesa.git
cd synthesa
bun install
bun run dev
```

Buka URL yang ditampilkan Vite (default `http://localhost:5173`).

## Perintah

| Perintah                | Fungsi                          |
| ----------------------- | ------------------------------- |
| `bun run dev`           | Server pengembangan             |
| `bun run build`         | Cek tipe lalu build ke `dist/`  |
| `bun run preview`       | Pratinjau hasil build           |
| `bun run typecheck`     | `vue-tsc --noEmit`              |
| `bun run lint`          | `biome check .`                 |
| `bun run format`        | Perbaiki format otomatis        |
| `bun run test`          | Semua tes Vitest                |
| `bun run validate:data` | Hanya validasi konten           |
| `bun run check`         | typecheck → lint → test → build |

`bun run check` adalah definisi "selesai". Pull request tidak akan digabung sebelum perintah ini lulus.

## Alur kerja

1. Buat branch dari `main` dengan nama yang jelas, misalnya `feat/kartu-hasil` atau `fix/fokus-tombol`.
2. Tulis perubahan kecil dan terfokus. Hindari mencampur refactor besar dengan fitur baru.
3. Tambah atau perbarui tes untuk perilaku yang berubah.
4. Jalankan `bun run check`.
5. Buka pull request ke `main` dan jelaskan apa yang berubah serta alasannya.

Gunakan [Conventional Commits](https://www.conventionalcommits.org/) untuk pesan commit, misalnya:

```text
feat(bench): tampilkan kartu hasil setelah efek selesai
fix(store): tangani localStorage yang tidak tersedia
docs(readme): tambah langkah mulai cepat
```

## Aturan kode

Aturan ini mengikat dan berasal dari `docs/ARCHITECT.md` serta `AGENTS.md`.

- Vue 3 dengan Composition API dan `<script setup lang="ts">`.
- `src/domain/` dan `src/fx/` adalah TypeScript murni. Keduanya **tidak boleh** mengimpor `vue` atau apa pun dari `components/` dan `composables/`.
- Hanya `src/storage/store.ts` yang boleh menyentuh `localStorage`, dan semua aksesnya dibungkus try/catch.
- Hanya ada **satu** loop `requestAnimationFrame`, dimiliki `Beaker.vue`; hentikan saat idle dan jeda saat tab tersembunyi.
- Konten diimpor statis dari `src/data/*.json`. Tidak ada `fetch` ke jaringan untuk konten, font, ikon, atau gambar.
- Jangan memakai `alert()`, `confirm()`, `prompt()`, atau modal. Konfirmasi dibuat inline di halaman.
- State global mutable hanya di `useGameState`, `useReduceMotion`, dan `useBench`.
- Dependensi runtime hanya `vue`. Jangan menambah Pinia, Vue Router, pustaka UI/CSS/canvas/game/animasi, atau lodash tanpa persetujuan maintainer.
- Token di `src/styles/tokens.css` adalah kontrak: jangan ganti nama token yang ada; menambah boleh.
- Kelas CSS dan atribut state (`data-phase`, `data-reduce-motion`, `data-selected`, `aria-busy`, `data-new-discovery`) adalah kontrak styling dan tes. Jangan menggantinya tanpa alasan kuat.
- Baseline 320 px tanpa scroll horizontal; target sentuh minimal 44 × 44 px; fokus `:focus-visible` selalu terlihat.
- Hormati `prefers-reduced-motion` dan toggle pemain: tanpa `flash`/`shake`, `boom` maksimal 0.4, hasil tetap tampil lengkap.
- Format mengikuti Biome: 2 spasi, kutip tunggal, tanpa titik koma, lebar baris 100. Jalankan `bun run format`.

## Menambah atau mengubah konten

Konten adalah data, bukan kode.

- Bahan ada di `src/data/ingredients.json`, reaksi di `src/data/reactions.json`, misi di `src/data/missions.json`.
- **Id bahan, reaksi, dan misi stabil selamanya.** Progres pemain menyimpan id reaksi. Perbaiki isi yang salah, jangan ganti id.
- Pasangan reaksi unik tanpa memandang urutan (`[a, b].sort()`).
- `explanation` maksimal 2 kalimat. `hazard` tepat 1 kalimat dan hanya berisi alasan, bukan instruksi pertolongan pertama.
- Durasi efek 2.000–5.000 ms; intensitas 0–1.
- `tags` hanya `busa`, `menyala`, `berubah-warna`, `asap`, `ledakan`; setiap tag misi harus dipakai minimal satu reaksi.
- Semua teks yang dilihat pemain berbahasa Indonesia. Kode, id, dan nama efek tetap Bahasa Inggris.
- Tidak ada takaran, suhu, konsentrasi, atau langkah pembuatan di teks maupun visual.
- Bahan hanya rumah tangga umum dan reagen lab sekolah umum; tidak ada prekursor bahan peledak, narkotika, racun, atau senjata kimia.
- Ledakan digambar kartun; penjelasan menjelaskan _mengapa_, bukan _cara membuat_.

Setelah mengubah data, jalankan:

```bash
bun run validate:data
```

## Tes

- Setiap perilaku baru atau perbaikan bug harus punya tes.
- Tes data berada di `tests/data.test.ts` dan menegakkan aturan integritas konten.
- Tes komponen memakai Vitest + `@vue/test-utils` + `jsdom`.
- Jangan melemahkan tes, menambah `@ts-ignore`, atau menghapus assertion hanya agar build hijau.

## Pull request

Sertakan:

- ringkasan perubahan dan alasannya;
- issue terkait, bila ada;
- langkah verifikasi (`bun run check`);
- tangkapan layar atau rekaman untuk perubahan tampilan;
- catatan bila ada keputusan desain atau trade-off yang perlu ditinjau.

Maintainer dapat meminta perubahan. Dengan berpartisipasi, Anda setuju mengikuti `CODE_OF_CONDUCT.md`.

## Pertanyaan

Buka issue biasa untuk pertanyaan, ide fitur, atau laporan bug yang bukan masalah keamanan. Untuk kerentanan, ikuti `SECURITY.md` dan jangan buka issue publik.
