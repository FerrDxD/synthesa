# AGENTS.md — Synthesa

Aturan kerja untuk agent di repo ini. Baca ini dulu, lalu dokumen yang relevan.

## Status repo

Repo sudah punya scaffold Vue 3 + Vite (shell halaman dan fondasi style), data konten di `src/data/`, serta tes validasi data. Komponen permainan, `src/fx/`, `src/storage/`, dan composables belum ada. Jangan menganggap bagian yang belum ada sudah diimplementasikan.

## Sumber kebenaran

Tiga dokumen, wewenangnya per topik (bukan hierarki kaku):

| Dokumen | Menang untuk |
| --- | --- |
| `docs/PRD.md` | keputusan produk, fitur, aturan konten/keselamatan |
| `docs/ARCHITECT.md` | stack, struktur repo, tanda tangan modul, aturan arsitektur |
| `docs/DESIGN.md` | token visual, tata letak, komponen, copy, bahasa efek, aksesibilitas |

Jangan mengarang keputusan produk/tampilan. Kalau ada yang belum diputuskan, cek §10 PRD dan tanya pemilik produk.

## Perintah (wajib Bun)

Jangan pakai npm, yarn, atau pnpm. Versi dikunci `bun.lock` dan harus di-commit.

TypeScript dikunci di **`6.0.x`**. Jangan upgrade ke TypeScript 7: `vue-tsc` 3.4 belum mendukungnya (tidak lagi mengekspor `./lib/tsc`) dan `bun run typecheck` akan gagal.

| Skrip | Fungsi |
| --- | --- |
| `bun run dev` | dev server Vite |
| `bun run typecheck` | `vue-tsc --noEmit` |
| `bun run lint` | `biome check .` |
| `bun run format` | `biome check --write .` |
| `bun run test` | semua tes Vitest |
| `bun run validate:data` | hanya `tests/data.test.ts` |
| `bun run check` | typecheck → lint → test → build |

**Definisi "selesai" = `bun run check` lulus semua langkah.** Jangan klaim selesai tanpa menjalankannya.

## Arsitektur yang mengikat

- `src/domain/` dan `src/fx/` = TypeScript murni, **tidak boleh mengimpor `vue`** atau apa pun dari `components/`/`composables/`.
- Hanya `src/storage/store.ts` yang menyentuh `localStorage`; semua akses dibungkus try/catch.
- Hanya **satu** loop `requestAnimationFrame`, dimiliki `Beaker.vue`; berhenti saat idle dan dijeda saat tab tersembunyi.
- Konten diimpor statis dari `src/data/*.json`. **Tidak ada `fetch`** ke jaringan untuk konten, font, ikon, atau gambar.
- Tidak ada `alert()`, `confirm()`, `prompt()`, atau modal. Konfirmasi dibuat inline di halaman.
- State global mutable hanya di `useGameState`, `useReduceMotion`, `useBench`.
- Dependensi runtime **hanya `vue`**. Tanpa Pinia, Vue Router, pustaka UI/CSS/canvas/game/animasi, atau lodash.

## Konten dan data

- Data ada di `src/data/ingredients.json`, `reactions.json`, `missions.json`; divalidasi `tests/data.test.ts`.
- Saat ini **40 bahan, 40 reaksi, 5 misi**. Minimum konten awal: 20 bahan dan 40 reaksi. Durasi efek 2.000–5.000 ms.
- **Id bahan, reaksi, dan misi stabil selamanya** — progres pemain menyimpan id reaksi. Perbaiki isi, jangan ganti id.
- Pasangan reaksi unik tanpa urutan (`[a,b].sort()`). `explanation` maksimal 2 kalimat; `hazard` 1 kalimat.
- Setiap `tag` misi harus dipakai minimal satu reaksi.
- Kunci storage `synthesa:v1` dan `synthesa:settings:v1`. Perubahan bentuk data memakai kunci `v2`, bukan mengubah `v1`.
- Ketidaksesuaian data yang belum dikenal / JSON rusak / error storage → state kosong, tanpa error ke pemain.

### Aturan keselamatan konten (berlaku untuk copy dan visual)

- Tidak ada takaran, suhu, konsentrasi, atau langkah pembuatan — di teks mana pun.
- Bahan hanya rumah tangga umum dan reagen lab sekolah umum; tidak ada prekursor bahan peledak/narkotika/racun/senjata kimia.
- Ledakan digambar kartun; penjelasan menjelaskan *mengapa*, bukan *cara membuat*.
- `hazard` hanya satu kalimat alasan, tanpa instruksi pertolongan pertama.

## UI dan copy

- Semua teks yang dilihat pemain **Bahasa Indonesia**; kode, id, dan nama efek tetap Bahasa Inggris.
- Desain memakai token di `src/styles/tokens.css` (dari DESIGN.md). Jangan ganti nama token; tambah boleh.
- Kelas CSS dan atribut state (`data-phase`, `data-reduce-motion`, `data-selected`, `aria-busy`, `data-new-discovery`) adalah kontrak styling/tes — jangan diganti sembarangan.
- Baseline 320 px tanpa scroll horizontal; target sentuh ≥ 44×44 px; fokus `:focus-visible` selalu terlihat.
- Hormati `prefers-reduced-motion` dan toggle pemain: tanpa `flash`/`shake`, `boom` ≤ 0.4; hasil tetap tampil lengkap.
- Kartu hasil baru muncul **setelah** efek selesai, bukan saat efek mulai.

## Gotcha teknis

- `MAX_PARTICLES = 400`; DPR canvas dibatasi 2; `ResizeObserver` untuk resize.
- `canvas.getContext('2d')` bisa `null` (jsdom) — lewati gambar, jangan lempar error; hasil tetap muncul lewat timer.
- `mix()` dengan bahan sama (`aId === bId`) selalu `none`. `blendHex` merata-ratakan RGB.
- `pickMission` mengembalikan `undefined` bila tidak ada kandidat; jangan simpulkan "semua misi selesai" tanpa memeriksa `completedMissions`.
- `clear()`/`resetState()` harus idempoten dan aman di semua fase.
