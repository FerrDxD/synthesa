# MILESTONES.md — Synthesa

Pelacak kemajuan. Tiap **milestone** (`M1`, `M2`, …) dipecah jadi **task** bernomor (`M1.1`, `M1.2`, …). Tandai `[x]` saat task selesai *dan* verifikasinya lulus. Urutan disarankan, bukan kontrak keras.

## Titik awal (sudah selesai)

Dari state repo saat ini:

- **Dokumen**: `docs/PRD.md`, `docs/ARCHITECT.md`, `docs/DESIGN.md`, `AGENTS.md`.
- **Fondasi style**: `src/styles/tokens.css` (88 token, set = `docs/DESIGN.md` §3) + `src/styles/base.css` (reset, tipografi, fokus, `app-shell`, `surface`, `sr-only`, reduced-motion, forced-colors). Dirapikan agar `biome check` bersih. *Catatan*: `noImportantStyles` masih memberi warning di `base.css` (lihat M7.1).
- **Scaffold**: `package.json`, `bun.lock`, `vite.config.ts`, `tsconfig.json` (`strict`), `biome.json`, `index.html`, `src/main.ts`, `src/App.vue` (shell minimal), `README.md`. Runtime hanya `vue`. TypeScript dikunci `6.0.x`.
- **Data konten**: `src/data/ingredients.json` (40), `reactions.json` (40), `missions.json` (5, satu per tag). Id stabil; tanpa takaran/suhu/langkah; tag misi tiapnya dipakai ≥1 reaksi.
- **Domain**: `src/domain/types.ts` (`EffectName`, `EffectSpec`, `Ingredient`, `Reaction`, `Mission`, `MixOutcome`, `NotebookState`, `Settings`) sesuai `ARCHITECT.md` §5.1.
- **Tes**: `tests/data.test.ts` (12, integritas konten) + `tests/app.test.ts`. `bun run check` (typecheck → lint → test → build) lulus.

**Belum ada**: komponen permainan, `src/domain/mix|notebook|missions`, `src/fx/`, `src/storage/`, `src/composables/`, tes unit domain/fx/store, wiring `App.vue`, QA akhir.

**Definisi selesai tiap task**: perubahan konsisten dengan `ARCHITECT.md`, copy Bahasa Indonesia, tidak melanggar `docs/DESIGN.md`, tes relevan ditambahkan, dan **`bun run check` lulus** (`bun run validate:data` tetap lulus).

**Perintah**: hanya **Bun**. Jangan upgrade TypeScript ke 7 (`vue-tsc` belum mendukung `./lib/tsc`).

---

## Milestone 1 — Modul domain murni (`src/domain/`)

Fungsi murni, tanpa `vue`, tanpa `localStorage`, tidak mengubah argumen. Kontrak: `ARCHITECT.md` §6.1–6.3. Tes cermin `tests/mix.test.ts`, `tests/notebook.test.ts`, `tests/missions.test.ts`.

- [x] **M1.1 `src/domain/mix.ts`**
  `mix(ingredients, reactions, aId, bId)`, `blendHex(c1, c2)`. Urutan `aId`/`bId` tidak berpengaruh; pasangan dicari `[a,b].sort()`; `aId === bId` → `{ kind:'none', blendColor: warna bahan itu }`; pasangan tak dikenal → `{ kind:'none', blendColor: blendHex(...) }`; `blendHex` merata-ratakan RGB & membulatkan (`#ff0000`+`#0000ff` → `#800080`). Tes `tests/mix.test.ts`.
- [x] **M1.2 `src/domain/notebook.ts`**
  `emptyState()`, `recordMix(state, outcome)`, `completeMission(state, missionId)`. `kind:'none'` tidak mengubah state; hanya reaksi dicatat; `isNewDiscovery` benar hanya bila id reaksi baru; tidak mutasi input. Tes `tests/notebook.test.ts`.
- [x] **M1.3 `src/domain/missions.ts`**
  `pickMission(missions, state, rng, skipId?)`, `isMissionMet(mission, outcome)`. Hanya misi belum selesai & bukan `skipId`; kandidat kosong → `undefined`; `rng` disuntikkan; `isMissionMet` benar bila `kind:'reaction'` & `reaction.tags` memuat `mission.tag`. **Jangan menyimpulkan "semua misi selesai" tanpa memeriksa `completedMissions`.** Tes `tests/missions.test.ts`.
- [x] **M1.4** Pastikan `src/domain/` tidak mengimpor `vue`/`components/`/`composables/`; `bun run check` lulus.

## Milestone 2 — Mesin efek `src/fx/`

TypeScript murni + Canvas 2D, tanpa `vue`. Kontrak `ARCHITECT.md` §6.4; gaya `docs/DESIGN.md` §6. `MAX_PARTICLES = 400`. Tes `tests/fx.test.ts`.

- [x] **M2.1 `src/fx/effects.ts`**
  `planEffects(specs, opts)`, `totalDurationMs(specs)`. `reduceMotion: true` membuang `flash` & `shake`, membatasi `boom` intensitas ≤ 0.4, hasil tetap tampil lengkap; `totalDurationMs` = efek terpanjang, dijepit 2000..5000; pasangan tanpa reaksi memakai efek `colorShift` ringan ≥ 2000 ms.
- [x] **M2.2 `src/fx/particles.ts`**
  `Particle`, `FxOptions`, `spawnParticles(spec, origin, rng)`, `stepParticles(ps, dtMs)`, `drawParticles(ctx, ps)`. `spawnParticles` ≤ `MAX_PARTICLES`; `stepParticles` membuang umur habis; `drawParticles` satu gaya bulat berwarna cerah, **tidak menggambar teks**; `rng` disuntikkan.
- [x] **M2.3** Keamanan visual + no-text + bulat/lembut + additive hanya `glow`/`sparks` + `ctx` `null`/gagal → lewati gambar tanpa melempar (hasil tetap tampil lewat timer); tanpa asap hitam pekat/api realistis/pecahan kaca (`docs/DESIGN.md` §6.6). `drawParticles` tidak menggambar urutan adegan; **urutan gambar** (latar panggung → cairan → partikel dalam gelas → garis/kilau → luapan → flash) & **kliping gelas vs panggung** (`DESIGN.md` §6.5) ditegakkan pemanggil **Beaker (M5.2)**; sumber `docs/DESIGN.md` tidak diubah.
- [ ] **M2.4** Tes reduced-motion (`flash`/`shake` dibuang, `boom` ≤ 0.4), `MAX_PARTICLES`, partikel kedaluwarsa, canvas `null`; `bun run check` lulus.

## Milestone 3 — Persistensi `src/storage/store.ts`

Satu-satunya pengakses `localStorage`; semua baca/tulis `try/catch`. Kontrak `ARCHITECT.md` §6.5, §5.4. Tes `tests/store.test.ts` dengan penyimpanan palsu.

- [x] **M3.1** `type Store = Pick<Storage,'getItem'|'setItem'|'removeItem'>`; `loadState`, `saveState`, `resetState`. Kunci **`synthesa:v1`** (`NotebookState`). `resetState` idempoten, aman di semua fase, membersihkan progres; state meja *tidak* disimpan.
- [x] **M3.2** `loadSettings`, `saveSettings`. Kunci **`synthesa:settings:v1`** (`{ reduceMotion: boolean|null }`, `null` = ikuti sistem); terpisah dari progres; reset progres tidak menghapus pengaturan.
- [x] **M3.3** Bentuk tak dikenali / JSON rusak / error storage (mode privat, kuota penuh) → state kosong tanpa error ke pemain; perubahan bentuk kelak memakai `v2`, bukan mengubah `v1`. `bun run check` lulus.

## Milestone 4 — Composables (`src/composables/`)

Hanya `useGameState`, `useReduceMotion`, `useBench` boleh memegang state global mutable. Kontrak `ARCHITECT.md` §6.6. Komponen **tidak** menyentuh `localStorage` & tidak memuat logika pencampuran. Tes `tests/components/`.

- [x] **M4.1 `useBench.ts`** mesin `idle → filling → playing → showing`
  `pick`, `clear`. `pick` diabaikan saat `phase === 'playing'`; dua slot `[string|null, string|null]`; `mix` menghitung `MixOutcome`; `planEffects` dengan `reduceMotion()`; durasi `totalDurationMs`; **hasil tampil setelah efek selesai** (`phase = 'showing'`, kartu hasil tidak muncul saat efek mulai); `onOutcome(outcome)` dipanggil; `clear()` membatalkan efek + membersihkan timer & partikel + mengosongkan slot + `phase='idle'`, **idempoten & aman di semua fase**; ketukan cepat tidak menghasilkan kartu basi. Efek pasangan tanpa reaksi `colorShift` ringan ≥ 2000 ms.
- [x] **M4.2 `useGameState.ts`**
  `state`, `currentMission`, `submitOutcome`, `skipMission`, `reset`. `submitOutcome` hanya memproses `kind:'reaction'`; `isNewDiscovery`; `isMissionMet` → `completeMission` → `pickMission` berikutnya; `skipMission` memilih kandidat lain tanpa penalti (`mission.noAlternative` bila tidak ada); `reset` membersihkan progres (bukan pengaturan); simpan via `storage/store`.
- [x] **M4.3 `useReduceMotion.ts`**
  `reduceMotion`, `override`, `setOverride`. Efektif = `override ?? matchMedia('(prefers-reduced-motion: reduce)').matches`; `override` disimpan `synthesa:settings:v1`; `setOverride(false)` boleh menimpa sistem; tanpa override sistem menentukan; set `data-reduce-motion` `'true'|'false'` di `<html>`. `prefers-reduced-motion` = default awal.
- [x] **M4.4** Tes `tests/components/` untuk kasus tepi `ARCHITECT.md` §9; `bun run check` lulus.

## Milestone 5 — Komponen UI (`src/components/`)

Bahasa Indonesia; kelas CSS & atribut state `docs/DESIGN.md` §5 kontrak (tidak diganti): `app-shell`, `app-header`, `bench-card`, `beaker-stage`, `beaker`, `beaker-liquid`, `beaker-fx`, `beaker-glass`, `slot-list`, `slot-chip`, `bench-clear`, `shelf-grid`, `ingredient-button`, `ingredient-swatch`, `ingredient-name`, `ingredient-badge`, `result-dock`, `result-card`, `result-card--none`, `result-formula`, `result-hazard`, `result-new`, `mission-card`, `mission-skip`, `notebook-panel`, `notebook-progress`, `notebook-list`, `notebook-item`, `notebook-unknown`, `settings-panel`, `settings-toggle`, `settings-reset-confirm`, `sr-only`. `data-phase`, `data-selected`, `aria-busy`, `data-new-discovery`, `aria-checked`. Kontrak props/emits `ARCHITECT.md` §6.7. Tes `tests/components/`. Teks tidak ditulis keras di `src/domain/`. Copy `docs/DESIGN.md` §7.

- [x] **M5.1 `Shelf.vue`** `ingredients`, `disabled` → `pick(id)`. `shelf-grid` `repeat(auto-fill, minmax(5.25rem,1fr))`; `ingredient-button` ≥ 44 px; swatch 2 px navy; nama ≤ 2 baris; aria-label `Pilih {name}` (+slot bila terpilih); `data-selected`. FigCraft `IngredientButton`.
- [x] **M5.2 `Beaker.vue`** `slots`, `outcome`, `phase`, `reduceMotion` → `finished`. **Satu-satunya** `<canvas>` & **satu** loop `requestAnimationFrame`; henti saat idle; jeda `visibilitychange`; DPR `min(DPR,2)`; `ResizeObserver`; `MAX_PARTICLES` 400; `pointer-events:none`, `aria-hidden`, tanpa teks di canvas; `getContext('2d')` `null` → lewati gambar, hasil tetap lewat timer; panggung `--gradient-stage`, navy, radius 20, `overflow` clip, min 208 px; `aria-busy` saat `playing`. Hasil tetap tampil lewat timer (useBench M4.1).
- [x] **M5.3 `ResultCard.vue`** `outcome`, `isNewDiscovery`. Nama hasil, `explanation` ≤ 2 kalimat, `hazard` + `Jangan dicoba di rumah.`, `formula` chip, `Penemuan baru!`, `result-card--none` + `Tidak terjadi apa-apa, tapi tercampur rata.`; tampil setelah efek; tidak menampilkan nama efek internal/tag mentah; `overflow-wrap:anywhere`. `data-new-discovery`. FigCraft `ResultCard` (ResultBar, Hairline, Formula, NewBadge, Hazard).
- [x] **M5.4 `MissionCard.vue`** `mission|undefined` → `skip`. `Misi`, `Lewati`/`Lewati misi ini`, `Misi selesai!`, `Semua misi selesai. Bebas bereksperimen!`, `Belum ada misi lain. Coba misi ini dulu.`; tanpa penalti/waktu; tidak menampilkan tag mentah. FigCraft `MissionCard`.
- [x] **M5.5 `NotebookPanel.vue`** `reactions`, `state`. `<details>`; `Buku catatan ilmuwan`; `Ditemukan {n} dari {total}` (progressbar aria-valuenow/min/max); `???` untuk yang belum; kosong `Belum ada penemuan. Coba campur dua bahan!`; NotebookItem. FigCraft `NotebookPanel`.
- [x] **M5.6 `SettingsPanel.vue`** `reduceMotion` → `toggleReduceMotion`, `reset`. `<details>`; `Pengaturan`; `Kurangi kilatan dan getar`; `Aktif`/`Nonaktif` + `aria-checked`; `Data bisa hilang jika data browser dibersihkan.`; `Reset progres`; konfirmasi inline `Hapus semua penemuan dan progres misi?` + `Ya, hapus`/`Batal`; `Progres dihapus.` (live region). **Tidak ada** `alert()`/`confirm()`/`prompt()`/modal. FigCraft `SettingsPanel`.
- [x] **M5.7 Bench shell** ada di `App.vue` placeholder (`id="bench"`, `Kosongkan`, slot kosong, hint); wiring komposabel = M6.
- [x] **M5.8** Tidak melanggar `docs/DESIGN.md` §5.1; `bun run check` lulus.

## Milestone 6 — Tata letak & perakitan `App.vue`

`docs/DESIGN.md` §4; mobile-first 320 px tanpa scroll horizontal; bahasa `id`.

- [x] **M6.1** Urutan DOM = urutan visual: Header → BenchCard → ResultDock → MissionCard → Shelf → NotebookPanel → SettingsPanel → Footer. Header brand logo SVG 32 + wordmark `Synthesa` h1, aria-label `Synthesa, ke meja lab` → `#bench`, tanpa menu/CTA reset, 56 px mobile / 72 px desktop. Footer `Sandbox untuk rasa penasaran. Bukan panduan praktik di dunia nyata.`. `app-shell`.
- [x] **M6.2** Breakpoint 320 / 480 / 768 / 960; desktop 2 kolom + kiri `sticky top:24px`; `gutter`/`gap` token; `min-width:0`, `minmax(0,1fr)`, `overflow-wrap:anywhere`, `flex-wrap`; tidak ada elemen lebar tetap > 288 px; tidak ada `overflow-x:auto` body; `overflow-x:clip` hanya jaring pengaman.
- [x] **M6.3** Perilaku `docs/DESIGN.md` §4.5: saat bahan kedua, panggung ≥50% terlihat → `scrollIntoView({block:'nearest', behavior})`; `behavior='auto'` bila reduceMotion; setelah efek kartu hasil di-scroll bila di luar viewport; **tidak** memindahkan fokus keyboard; umumkan hasil via live region.
- [x] **M6.4** Konten diimpor statis dari `src/data/*.json`; **tidak ada `fetch`**; `pickMission` + `loadState` alur `ARCHITECT.md` §8.1; satu siklus `ARCHITECT.md` §8.2/8.3. Tidak ada `localStorage` di luar `src/storage/`.
- [x] **M6.5** Live region global tunggal `<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">`; `a11y.reactionStarted` `Reaksi sedang berlangsung.`; halaman `<html lang="id">`, meta `docs/DESIGN.md` §4.1; **satu** `<h1>`.
- [x] **M6.6** `bun run check` lulus.

## Milestone 7 — Kualitas, aksesibilitas, QA

`docs/DESIGN.md` §10–11; `ARCHITECT.md` §9–10; `AGENTS.md`.

- [x] **M7.1 Lint bersih** Tambah `overrides` Biome `includes: ["src/styles/base.css"]` → `complexity.noImportantStyles: "off"` (pola `sr-only`/reduced-motion memerlukan `!important`; `[hidden]`). Tidak mematikan aturan global. `bun run lint` bersih.
- [x] **M7.2 320 px** Tidak ada scroll horizontal; target sentuh ≥ 44×44 px; jarak antar target ≥ 8 px; rak ≥ 3 kolom; panggung ≥ 208 px; header/Kosongkan/chip `flex-wrap`. Verifikasi manual + otomatis.
- [x] **M7.3 Aksesibilitas WCAG 2.2 AA** `:focus-visible` `3px solid var(--border-focus)` offset 3, `--color-focus-on-dark` di panggung, forced-colors; kontras `docs/DESIGN.md` §2.3; status tidak hanya lewat warna; keyboard penuh; `aria-*`; teks Indonesia.
- [x] **M7.4 Reduced motion** `prefers-reduced-motion` default + `data-reduce-motion` toggle; tanpa `flash`/`shake`, `boom` ≤ 0.4; `scroll-behavior:auto`; efek tetap lengkap; aturan global `docs/DESIGN.md` §3.
- [x] **M7.5 Kasus tepi `ARCHITECT.md` §9** bahan dengan dirinya sendiri; ketukan saat efek; `Kosongkan` tengah efek; localStorage rusak; reduced-motion; notebook kosong / semua misi selesai; 320 px; canvas `null`. `clear()`/`resetState()` idempoten.
- [x] **M7.6** Tidak ada `alert`/`confirm`/`prompt`/modal; konten tidak melanggar `docs/PRD.md`/`docs/DESIGN.md` keselamatan; **`bun run check` lulus**; `bun run validate:data` lulus.
