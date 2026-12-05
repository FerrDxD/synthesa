<p align="center">
  <img
    src="assets/synthesa-banner.jpeg"
    alt="Synthesa — Offline Chemistry Sandbox"
    width="100%"
  />
</p>

# Synthesa

Sandbox lab kimia 2D di browser: campur dua bahan, lihat efek reaksinya, kumpulkan penemuan, dan ambil misi acak. Satu halaman, tanpa akun, tanpa server, dan tanpa permintaan jaringan saat dijalankan.

## Status

Repo berisi scaffold Vue 3 + Vite + TypeScript:

- shell halaman (`src/App.vue`) dan fondasi style (`src/styles/`);
- konten di `src/data/`: **40 bahan, 40 reaksi, 5 misi**;
- validasi konten di `tests/data.test.ts`.

Komponen permainan (`src/components/`), mesin efek (`src/fx/`), penyimpanan (`src/storage/`), dan composables belum ada. Logika permainan menyusul.

TypeScript dikunci di `6.0.x`: `vue-tsc` 3.4 belum mendukung TypeScript 7 (native) yang tidak lagi mengekspor `./lib/tsc`.

## Mulai cepat

Prasyarat: **Bun**. Repo ini tidak memakai npm, yarn, atau pnpm.

```bash
bun install
bun run dev
```

Buka URL yang ditampilkan Vite (default `http://localhost:5173`).

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `bun install` | Pasang dependensi dari `bun.lock` |
| `bun run dev` | Server pengembangan |
| `bun run build` | Cek tipe lalu build ke `dist/` |
| `bun run preview` | Pratinjau hasil build |
| `bun run typecheck` | `vue-tsc --noEmit` |
| `bun run lint` | `biome check .` |
| `bun run format` | Perbaiki format otomatis |
| `bun run test` | Semua tes Vitest |
| `bun run validate:data` | Hanya validasi konten |
| `bun run check` | typecheck → lint → test → build |

`bun run check` adalah definisi "selesai": semua langkahnya harus lulus.

## Konten dan data

- `src/data/ingredients.json` — 40 bahan: 20 rumah tangga dan 20 reagen lab sekolah.
- `src/data/reactions.json` — 40 reaksi; pasangan bahan unik tanpa memandang urutan.
- `src/data/missions.json` — 5 misi, satu untuk setiap tag (`busa`, `menyala`, `berubah-warna`, `asap`, `ledakan`).

Aturan yang ditegakkan `tests/data.test.ts`:

- id bahan, reaksi, dan misi stabil selamanya — progres pemain menyimpan id reaksi;
- penjelasan maksimal 2 kalimat, `hazard` tepat 1 kalimat;
- durasi efek 2.000–5.000 ms dan intensitas 0–1;
- tanpa takaran, suhu, resep, atau langkah pembuatan di teks mana pun.

Jalankan `bun run validate:data` untuk memeriksa semuanya tanpa menjalankan tes lain.

## Struktur repo

- `src/domain/` — tipe dan logika murni, tanpa Vue.
- `src/fx/` — mesin partikel canvas 2D, tanpa Vue.
- `src/storage/store.ts` — satu-satunya pengakses `localStorage`.
- `src/data/*.json` — konten, diimpor statis.
- `src/styles/tokens.css` + `base.css` — token dan fondasi style.
- `tests/` — tes Vitest.

## Arsitektur singkat

Vue 3 (Composition API, `<script setup lang="ts">`) + Vite + TypeScript `strict`. Efek digambar sendiri di canvas 2D: satu loop `requestAnimationFrame`, maksimal 400 partikel, `devicePixelRatio` dibatasi 2. Konten diimpor statis tanpa `fetch`. Progres dan pengaturan pemain disimpan di `localStorage` dengan kunci `synthesa:v1` dan `synthesa:settings:v1`. Dependensi runtime hanya `vue`.

## Dokumen

- `docs/PRD.md` — produk, fitur, aturan konten dan keselamatan.
- `docs/ARCHITECT.md` — stack, struktur, kontrak modul.
- `docs/DESIGN.md` — token visual, tata letak, komponen, copy, aksesibilitas.
- `AGENTS.md` — aturan kerja agent.

## Kontribusi dan keamanan

- `CONTRIBUTING.md` — cara menyiapkan lingkungan, aturan kode dan konten, serta alur pull request.
- `CODE_OF_CONDUCT.md` — standar perilaku komunitas dan penegakannya.
- `SECURITY.md` — cara melaporkan kerentanan secara privat.

## Lisensi

MIT — lihat `LICENSE`.
