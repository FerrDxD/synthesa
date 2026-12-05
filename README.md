# Synthesa

Sandbox lab kimia 2D: campur dua bahan, lihat efeknya, dan koleksi penemuan. Satu halaman, tanpa akun, tanpa jaringan saat dijalankan.

## Status

Scaffold Vue 3 + Vite + TypeScript. Sudah ada shell halaman, fondasi style, data konten (40 bahan, 40 reaksi, 5 misi), dan tes validasi data. Komponen permainan dan logika permainan menyusul.

TypeScript dikunci di `6.0.x`: `vue-tsc` 3.4 belum mendukung TypeScript 7 (native) yang tidak lagi mengekspor `./lib/tsc`.

## Perintah

Wajib memakai **Bun**.

| Perintah | Fungsi |
| --- | --- |
| `bun install` | Pasang dependensi dari `bun.lock` |
| `bun run dev` | Server pengembangan |
| `bun run typecheck` | `vue-tsc --noEmit` |
| `bun run lint` | `biome check .` |
| `bun run format` | Perbaiki format otomatis |
| `bun run test` | Semua tes Vitest |
| `bun run validate:data` | Hanya validasi konten |
| `bun run check` | typecheck → lint → test → build |

`bun run check` adalah definisi "selesai".

## Dokumen

- `docs/PRD.md` — produk, fitur, aturan konten dan keselamatan.
- `docs/ARCHITECT.md` — stack, struktur, kontrak modul.
- `docs/DESIGN.md` — token visual, tata letak, komponen, copy, aksesibilitas.
- `AGENTS.md` — aturan kerja agent.

## Struktur singkat

- `src/domain/` dan `src/fx/` — TypeScript murni, tanpa Vue.
- `src/storage/store.ts` — satu-satunya pengakses `localStorage`.
- `src/data/*.json` — konten, diimpor statis.
- `src/styles/tokens.css` + `base.css` — token dan fondasi style.
