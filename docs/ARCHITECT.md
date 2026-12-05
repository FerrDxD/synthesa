# ARCHITECT.md — Synthesa

> Dokumen ini ditulis untuk AI pelaksana. Isinya keputusan arsitektur, bukan saran. Jika ada yang tidak jelas atau bertabrakan dengan `PRD.md`, `PRD.md` dan pemilik produk yang menang.

**Dokumen terkait**

- `docs/PRD.md`: apa yang dibangun dan kenapa.
- `docs/DESIGN.md`: tampilan, token visual, dan gaya efek.
- `AGENTS.md` di akar repo: aturan kerja untuk agent, termasuk kapan harus berhenti dan bertanya.

Dokumen ini hanya membahas cara perangkat lunaknya disusun. Aturan kerja agent dan keputusan tampilan tidak dibahas di sini.

---

## 1. Gambaran singkat

Synthesa adalah web sandbox lab kimia 2D. Pemain mencampur dua bahan, melihat efek partikel di canvas, mengoleksi reaksi di buku catatan, dan mengambil misi acak.

Prinsip arsitektur:

1. **Situs statis satu halaman.** Tanpa server, tanpa akun, tanpa database sungguhan, tanpa permintaan jaringan saat dijalankan.
2. **Logika game murni terpisah dari Vue.** Folder `src/domain/` dan `src/fx/` tidak boleh mengimpor `vue`.
3. **Konten adalah data.** Bahan, reaksi, dan misi hidup di berkas JSON yang divalidasi oleh tes. Menambah reaksi berarti mengisi data, bukan menulis kode.
4. **Satu-satunya state yang bertahan** adalah progres pemain dan pengaturan di localStorage, dan hanya modul `src/storage/` yang boleh menyentuhnya.

---

## 2. Stack

| Peran | Pilihan |
| --- | --- |
| Package manager dan penjalan skrip | **Bun** |
| Framework antarmuka | **Vue 3**, Composition API, `<script setup lang="ts">` |
| Build dan dev server | **Vite** dengan `@vitejs/plugin-vue` |
| Bahasa | **TypeScript** dengan `strict: true` |
| Rendering efek | **Canvas 2D** buatan sendiri (`src/fx/`) |
| Tes | **Vitest** dengan `@vue/test-utils` dan `jsdom` |
| Lint dan format | **Biome** |
| Gaya | **CSS biasa** dengan custom properties (token dari `docs/DESIGN.md`) |

Yang **tidak** dipakai, dan tidak boleh ditambahkan tanpa persetujuan pemilik produk: Pinia, Vue Router, pustaka UI, pustaka canvas atau game (PixiJS, Phaser, Three.js), kerangka CSS (Tailwind dan sejenisnya), lodash, serta pustaka animasi.

---

## 3. Dependensi dan instalasi

Gunakan versi stabil terbaru saat `bun add`. Versi dikunci oleh `bun.lock`, yang harus ikut di-commit. Jangan memakai npm, yarn, atau pnpm di repo ini.

```bash
bun create vite synthesa --template vue-ts
cd synthesa
bun install
bun add -d vitest @vue/test-utils jsdom @biomejs/biome
```

Hasil akhir yang harus ada di `package.json`:

- `dependencies`: hanya `vue`.
- `devDependencies`: `vite`, `@vitejs/plugin-vue`, `typescript`, `vue-tsc`, `vitest`, `@vue/test-utils`, `jsdom`, `@biomejs/biome`.

Konfigurasi wajib:

- `vite.config.ts`: plugin Vue, `base: '/'`, dan `test: { environment: 'jsdom' }`.
- `tsconfig.json`: `strict: true`.
- `biome.json`: pemformatan dan lint standar Biome.

### Skrip `package.json`

| Skrip | Perintah | Fungsi |
| --- | --- | --- |
| `dev` | `vite` | Server pengembangan |
| `build` | `vue-tsc --noEmit && vite build` | Cek tipe lalu build ke `dist/` |
| `preview` | `vite preview` | Pratinjau hasil build |
| `typecheck` | `vue-tsc --noEmit` | Cek tipe saja |
| `lint` | `biome check .` | Lint dan cek format |
| `format` | `biome check --write .` | Perbaiki format otomatis |
| `test` | `vitest run` | Semua tes |
| `validate:data` | `vitest run tests/data.test.ts` | Hanya validasi konten |
| `check` | `bun run typecheck && bun run lint && bun run test && bun run build` | Gerbang kualitas penuh |

`bun run check` adalah satu-satunya definisi "kode siap": semua langkahnya harus lulus.

---

## 4. Struktur repo

```
synthesa/
├─ README.md                 petunjuk singkat dan penunjuk ke docs/
├─ AGENTS.md                 aturan kerja agent (ditulis terpisah)
├─ docs/
│  ├─ PRD.md
│  ├─ ARCHITECT.md           dokumen ini
│  └─ DESIGN.md              (ditulis terpisah)
├─ package.json  bun.lock  vite.config.ts  tsconfig.json  biome.json
├─ index.html
├─ src/
│  ├─ main.ts                memasang App
│  ├─ App.vue                tata letak halaman, merangkai komponen
│  ├─ components/
│  │  ├─ Shelf.vue           rak bahan
│  │  ├─ Beaker.vue          gelas dan canvas efek
│  │  ├─ ResultCard.vue      kartu hasil
│  │  ├─ NotebookPanel.vue   buku catatan ilmuwan
│  │  ├─ MissionCard.vue     misi aktif
│  │  └─ SettingsPanel.vue   kurangi gerakan, reset progres
│  ├─ composables/
│  │  ├─ useBench.ts         mesin status satu siklus campuran
│  │  ├─ useGameState.ts     progres, misi, penemuan
│  │  └─ useReduceMotion.ts  preferensi kurangi gerakan
│  ├─ domain/                TS murni, tanpa Vue
│  │  ├─ types.ts
│  │  ├─ mix.ts
│  │  ├─ notebook.ts
│  │  └─ missions.ts
│  ├─ fx/                    TS murni + Canvas 2D, tanpa Vue
│  │  ├─ effects.ts
│  │  └─ particles.ts
│  ├─ storage/
│  │  └─ store.ts            satu-satunya pengakses localStorage
│  ├─ data/
│  │  ├─ ingredients.json
│  │  ├─ reactions.json
│  │  └─ missions.json
│  └─ styles/
│     ├─ tokens.css          variabel dari docs/DESIGN.md
│     └─ base.css
└─ tests/                    cermin struktur src/
   ├─ data.test.ts
   ├─ mix.test.ts
   ├─ notebook.test.ts
   ├─ missions.test.ts
   ├─ store.test.ts
   ├─ fx.test.ts
   └─ components/
```

---

## 5. Struktur data

Synthesa tidak memiliki database sungguhan. "Database" di proyek ini adalah dua hal: konten permanen (tiga berkas JSON) dan data pemain di localStorage.

### 5.1 Tipe (`src/domain/types.ts`)

```ts
export type EffectName =
  | 'colorShift' | 'bubbles' | 'smoke' | 'steam' | 'foam'
  | 'sparks' | 'flash' | 'boom' | 'glow' | 'shake' | 'sediment';

export interface EffectSpec {
  name: EffectName;
  intensity: number;      // 0..1
  color?: string;         // hex, opsional
  durationMs: number;     // 2000..5000
}

export interface Ingredient {
  id: string;             // kebab-case, unik, stabil
  name: string;           // nama tampil, Bahasa Indonesia
  color: string;          // hex
  category: 'rumah-tangga' | 'lab-sekolah';
}

export interface Reaction {
  id: string;             // kebab-case, unik, STABIL selamanya
  a: string;              // id Ingredient
  b: string;              // id Ingredient
  resultName: string;
  formula?: string;
  resultColor: string;    // hex
  effects: EffectSpec[];
  explanation: string;    // maksimal 2 kalimat
  tags: string[];         // dipakai misi: 'busa', 'menyala', 'berubah-warna', 'asap', 'ledakan'
  hazard?: string;        // satu kalimat: alasan jangan dicoba di rumah
}

export interface Mission { id: string; text: string; tag: string }

export type MixOutcome =
  | { kind: 'reaction'; reaction: Reaction }
  | { kind: 'none'; blendColor: string };

export interface NotebookState { discovered: string[]; completedMissions: string[] }
export interface Settings { reduceMotion: boolean | null }  // null = ikuti sistem
```

### 5.2 Contoh isi konten

`ingredients.json`:

```json
[
  { "id": "soda-kue", "name": "Soda kue", "color": "#f5f5f0", "category": "rumah-tangga" },
  { "id": "cuka", "name": "Cuka", "color": "#e8f1d4", "category": "rumah-tangga" }
]
```

`reactions.json`:

```json
[
  {
    "id": "soda-kue-cuka",
    "a": "soda-kue",
    "b": "cuka",
    "resultName": "Busa karbon dioksida",
    "formula": "CO₂",
    "resultColor": "#f3f7ea",
    "effects": [
      { "name": "bubbles", "intensity": 0.8, "durationMs": 3500 },
      { "name": "foam", "intensity": 0.9, "color": "#ffffff", "durationMs": 4000 }
    ],
    "explanation": "Asam dan basa bertemu dan melepaskan gas. Gas itulah yang mendorong busanya naik.",
    "tags": ["busa"]
  }
]
```

`missions.json`:

```json
[
  { "id": "misi-busa", "text": "Bikin reaksi yang busanya meluap", "tag": "busa" }
]
```

### 5.3 Aturan integritas data (ditegakkan oleh `tests/data.test.ts`)

1. Setiap `a` dan `b` di reaksi merujuk id bahan yang ada.
2. Pasangan bahan unik tanpa memandang urutan (`[a, b].sort().join('|')` tidak boleh ganda).
3. Semua `id` unik dalam berkasnya dan berformat kebab-case.
4. `explanation` maksimal 2 kalimat dan tidak memuat takaran, suhu, atau kata cara membuat, resep, langkah.
5. `durationMs` setiap efek antara 2000 dan 5000.
6. `hazard`, bila ada, satu kalimat.
7. Setiap `Ingredient` punya `category` yang valid.
8. Setiap `tag` misi dipakai oleh minimal satu reaksi.
9. Jumlah minimal konten awal: 20 bahan dan 40 reaksi.

**Aturan id:** id reaksi dan id bahan **tidak boleh pernah diganti** setelah dirilis, karena progres pemain menyimpan id reaksi. Mengganti id membuat penemuan pemain lama hilang. Reaksi yang salah ditulis diperbaiki isinya, bukan id-nya.

### 5.4 Data pemain di localStorage

| Kunci | Bentuk | Isi |
| --- | --- | --- |
| `synthesa:v1` | `NotebookState` | `{ "discovered": ["soda-kue-cuka"], "completedMissions": ["misi-busa"] }` |
| `synthesa:settings:v1` | `Settings` | `{ "reduceMotion": null }` |

Aturan:

- Pengaturan disimpan di kunci terpisah supaya mereset progres tidak menghapus pengaturan.
- Bentuk yang tidak dikenali, JSON rusak, atau error dari `localStorage` (mode privat, kuota penuh) selalu berujung pada state kosong tanpa melempar error ke pemain.
- Perubahan bentuk data di masa depan memakai kunci baru (`v2`), bukan mengubah `v1`.

---

## 6. Modul dan antarmukanya

Tanda tangan di bawah adalah kontrak. Implementasi boleh bebas selama tanda tangan dan perilakunya sama.

### 6.1 `src/domain/mix.ts`

```ts
export function mix(
  ingredients: Ingredient[], reactions: Reaction[], aId: string, bId: string,
): MixOutcome;
export function blendHex(c1: string, c2: string): string;
```

- Urutan `aId` dan `bId` tidak berpengaruh.
- `aId === bId` selalu menghasilkan `{ kind: 'none', blendColor: warna bahan itu }`.
- Pasangan tanpa reaksi menghasilkan `{ kind: 'none', blendColor: blendHex(...) }`.
- `blendHex` merata-ratakan kanal RGB dan membulatkan: `blendHex('#ff0000', '#0000ff') === '#800080'`.

### 6.2 `src/domain/notebook.ts`

```ts
export function emptyState(): NotebookState;
export function recordMix(
  state: NotebookState, outcome: MixOutcome,
): { state: NotebookState; isNewDiscovery: boolean };
export function completeMission(state: NotebookState, missionId: string): NotebookState;
```

- Semua fungsi murni dan tidak mengubah argumen.
- Hanya `kind: 'reaction'` yang dicatat; `none` tidak mengubah state.

### 6.3 `src/domain/missions.ts`

```ts
export function pickMission(
  missions: Mission[], state: NotebookState, rng: () => number, skipId?: string,
): Mission | undefined;
export function isMissionMet(mission: Mission, outcome: MixOutcome): boolean;
```

- `pickMission` hanya memilih misi yang belum selesai dan bukan `skipId`; tanpa kandidat mengembalikan `undefined`.
- `isMissionMet` benar bila `outcome.kind === 'reaction'` dan `reaction.tags` memuat `mission.tag`.

### 6.4 `src/fx/` (efek)

```ts
export const MAX_PARTICLES = 400;
export interface Particle {
  kind: EffectName; x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
}
export interface FxOptions { reduceMotion: boolean }

export function planEffects(specs: EffectSpec[], opts: FxOptions): EffectSpec[];
export function totalDurationMs(specs: EffectSpec[]): number;
export function spawnParticles(
  spec: EffectSpec, origin: { x: number; y: number }, rng: () => number,
): Particle[];
export function stepParticles(ps: Particle[], dtMs: number): Particle[];
export function drawParticles(ctx: CanvasRenderingContext2D, ps: Particle[]): void;
```

- `planEffects` dengan `reduceMotion: true` membuang `flash` dan `shake`, dan membatasi intensitas `boom` maksimal 0.4.
- `totalDurationMs` mengembalikan durasi efek terpanjang, dijepit ke 2000..5000.
- `spawnParticles` tidak pernah mengembalikan lebih dari `MAX_PARTICLES`.
- `stepParticles` membuang partikel yang umurnya habis.
- `drawParticles` memakai satu gaya gambar bulat dan berwarna cerah; bentuk rinci mengikuti `docs/DESIGN.md`.

### 6.5 `src/storage/store.ts`

```ts
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function loadState(storage: Store): NotebookState;
export function saveState(storage: Store, state: NotebookState): void;
export function resetState(storage: Store): NotebookState;
export function loadSettings(storage: Store): Settings;
export function saveSettings(storage: Store, settings: Settings): void;
```

Semua pembacaan dan penulisan dibungkus try/catch. Fungsi-fungsi ini menerima `storage` sebagai argumen supaya bisa diuji dengan penyimpanan palsu.

### 6.6 `src/composables/`

```ts
// useGameState.ts: satu-satunya pemilik NotebookState dan misi aktif
export function useGameState(): {
  state: Readonly<Ref<NotebookState>>;
  currentMission: Readonly<Ref<Mission | undefined>>;
  submitOutcome(outcome: MixOutcome): { isNewDiscovery: boolean; missionCompleted: boolean };
  skipMission(): void;
  reset(): void;
};

// useReduceMotion.ts: gabungan preferensi sistem dan override pemain
export function useReduceMotion(): {
  reduceMotion: Readonly<Ref<boolean>>;
  override: Readonly<Ref<boolean | null>>;
  setOverride(value: boolean | null): void;
};

// useBench.ts: mesin status satu siklus campuran
export type BenchPhase = 'idle' | 'filling' | 'playing' | 'showing';
export function useBench(deps: {
  ingredients: Ingredient[]; reactions: Reaction[];
  reduceMotion: () => boolean;
  onOutcome: (outcome: MixOutcome) => void;
}): {
  phase: Readonly<Ref<BenchPhase>>;
  slots: Readonly<Ref<[string | null, string | null]>>;
  outcome: Readonly<Ref<MixOutcome | null>>;
  pick(ingredientId: string): void;   // diabaikan bila phase === 'playing'
  clear(): void;                      // membatalkan efek dan membersihkan timer
};
```

### 6.7 Komponen

| Komponen | Props | Emits | Tanggung jawab |
| --- | --- | --- | --- |
| `Shelf.vue` | `ingredients: Ingredient[]`, `disabled: boolean` | `pick(id: string)` | Tombol bahan, aria-label berisi nama bahan |
| `Beaker.vue` | `slots`, `outcome`, `phase`, `reduceMotion` | `finished` | Memiliki `<canvas>` dan satu loop `requestAnimationFrame` |
| `ResultCard.vue` | `outcome: MixOutcome`, `isNewDiscovery: boolean` | none | Nama hasil, penjelasan, catatan bahaya, atau respons tanpa reaksi |
| `NotebookPanel.vue` | `reactions: Reaction[]`, `state: NotebookState` | none | `Ditemukan n dari total`, siluet `???` untuk yang belum |
| `MissionCard.vue` | `mission: Mission \| undefined` | `skip` | Misi aktif, atau `Semua misi selesai. Bebas bereksperimen!` |
| `SettingsPanel.vue` | `reduceMotion: boolean` | `toggleReduceMotion`, `reset` | Toggle kurangi kilatan dan getar, reset dengan konfirmasi di dalam halaman |

Komponen tidak boleh menyentuh `localStorage`, dan tidak boleh memuat logika pencampuran. Mereka hanya menampilkan state dan meneruskan peristiwa.

---

## 7. Aturan arsitektur yang tidak boleh dilanggar

1. `src/domain/` dan `src/fx/` tidak mengimpor `vue` atau apa pun dari `src/components/` dan `src/composables/`.
2. Hanya `src/storage/` yang memanggil `localStorage`. Semua panggilannya dibungkus try/catch.
3. Hanya ada **satu** loop `requestAnimationFrame` untuk efek, dimiliki `Beaker.vue`. Loop dihentikan saat komponen dilepas dan dijeda saat tab tersembunyi (`visibilitychange`).
4. Tidak ada `alert()`, `confirm()`, atau `prompt()`. Konfirmasi dibuat di dalam halaman.
5. Konten (bahan, reaksi, misi) diimpor statis dari `src/data/*.json`. Tidak ada `fetch` ke jaringan dalam kode aplikasi.
6. Tidak ada state global mutable di luar `useGameState`, `useReduceMotion`, dan `useBench`.
7. Teks yang tampil kepada pemain berbahasa Indonesia dan tidak ditulis keras di dalam logika domain; teks antarmuka hidup di komponen atau di data.
8. Tidak ada konten yang memuat takaran, suhu, atau langkah pembuatan, dan bahan terbatas pada bahan rumah tangga umum dan reagen lab sekolah yang umum.

---

## 8. Alur

### 8.1 Pemuatan awal

```mermaid
flowchart TD
  A["Halaman dibuka"] --> B["Impor statis ingredients, reactions, missions"]
  B --> C["loadState dari localStorage"]
  C --> D{"Data valid?"}
  D -- "ya" --> E["Pakai state pemain"]
  D -- "tidak atau error" --> F["Pakai state kosong"]
  E --> G["loadSettings dan baca prefers-reduced-motion"]
  F --> G
  G --> H["pickMission"]
  H --> I["Render meja lab, buku catatan, kartu misi"]
```

### 8.2 Satu siklus campuran

```mermaid
flowchart TD
  A["Pemain mengetuk bahan"] --> B{"phase = playing?"}
  B -- "ya" --> Z["Abaikan ketukan"]
  B -- "tidak" --> C{"Slot 1 kosong?"}
  C -- "ya" --> D["Isi slot 1"]
  C -- "tidak" --> E["Isi slot 2"]
  E --> F["mix: cari reaksi"]
  F --> G{"Ada reaksi?"}
  G -- "ya" --> H["planEffects dengan reduceMotion"]
  G -- "tidak" --> I["Efek colorShift ringan ke blendColor"]
  H --> J["phase = playing, putar efek 2 sampai 5 detik"]
  I --> J
  J --> K["phase = showing, tampilkan ResultCard"]
  K --> L["onOutcome ke useGameState.submitOutcome"]
  M["Tombol Kosongkan"] --> N["Batalkan efek, bersihkan timer dan partikel, kosongkan slot, phase = idle"]
```

### 8.3 Progres, penemuan, dan misi

```mermaid
flowchart TD
  A["submitOutcome(outcome)"] --> B{"outcome.kind = reaction?"}
  B -- "tidak" --> Z["State tidak berubah"]
  B -- "ya" --> C{"Reaksi sudah ada di discovered?"}
  C -- "belum" --> D["Tambah ke discovered, isNewDiscovery = true"]
  C -- "sudah" --> E["isNewDiscovery = false"]
  D --> F{"isMissionMet?"}
  E --> F
  F -- "ya" --> G["completeMission lalu pickMission berikutnya"]
  F -- "tidak" --> H["Misi tetap"]
  G --> I["saveState"]
  H --> I
```

---

## 9. Kasus tepi yang harus ditangani

| Kondisi | Perilaku yang diharapkan | Tempat tesnya |
| --- | --- | --- |
| Bahan dicampur dengan dirinya sendiri | Hasil `none`, tidak ada error | `tests/mix.test.ts` |
| Ketukan bahan saat efek berjalan | Diabaikan, hasil tidak ganda | `tests/components/` (`useBench`) |
| `Kosongkan` di tengah efek, atau campur berulang cepat | Efek, timer, dan partikel lama dibersihkan, tidak ada kartu hasil basi | `tests/components/` (`useBench`), `tests/fx.test.ts` |
| localStorage tidak tersedia atau isinya rusak | App tetap jalan dengan state kosong, tanpa error | `tests/store.test.ts` |
| `prefers-reduced-motion` atau override pemain aktif | Tidak ada `flash` dan `shake`, reaksi tetap tampil lengkap | `tests/fx.test.ts`, `tests/components/` |
| Buku catatan kosong, atau semua misi selesai | Teks keadaan kosong yang ramah, tidak ada panel rusak | `tests/components/` |
| Lebar layar 320 px | Tidak ada scroll horizontal | Verifikasi manual |
| `canvas.getContext` bernilai `null` (jsdom, atau perangkat tanpa canvas) | Menggambar dilewati tanpa error | `tests/components/` |

---

## 10. Performa dan kompatibilitas

- Mobile-first; target lancar di HP kelas menengah.
- `MAX_PARTICLES = 400` per ledakan efek; jangan melewatinya.
- Resolusi canvas memakai `devicePixelRatio` dengan batas atas 2.
- Satu loop gambar; berhenti saat tidak ada efek yang berjalan.
- Tidak ada pustaka render, jadi ukuran bundel harus tetap kecil; jangan menambah dependensi runtime selain `vue`.

---

## 11. Build dan rilis

- `bun run build` menghasilkan folder `dist/` berisi situs statis.
- Hasil build tidak bergantung pada layanan hosting tertentu dan bisa diunggah ke hosting statis mana pun. `base: '/'`.
- Tanpa variabel lingkungan, tanpa rahasia, tanpa dukungan offline atau PWA di versi awal.
- Langkah rilis ke layanan tertentu tidak ditulis di sini; ditambahkan setelah pemilik produk memilih tempatnya.

---

## 12. Asal keputusan

**Diputuskan pemilik produk**

- Dokumen untuk AI pelaksana; package manager **bun**.
- Tanpa server dan tanpa akun; progres di browser; satu halaman yang langsung bisa dipakai.
- Efek 2D bergaya kartun dengan mesin partikel di canvas.
- Stack antarmuka **Vue 3 + Vite + TypeScript**.
- Struktur repo, ditambah folder `docs/` untuk dokumentasi.
- Reaksi ditulis oleh gabungan AI pelaksana dan pemilik produk.
- Aturan kerja agent ditulis terpisah di `AGENTS.md`.

**Usulan Claude (belum ditinjau satu per satu oleh pemilik produk)**

- Daftar dependensi dev: `vitest`, `@vue/test-utils`, `jsdom`, `@biomejs/biome`.
- Skema data bahan, reaksi, dan misi; kunci `synthesa:v1` dan `synthesa:settings:v1`; aturan id stabil.
- Komposabel `useBench`, `useGameState`, `useReduceMotion` sebagai pembagian tanggung jawab.
- Efek `colorShift` ringan selama minimal 2000 ms untuk pasangan tanpa reaksi.
- Angka performa: `MAX_PARTICLES = 400`, batas `devicePixelRatio` 2.
- Batas minimum konten awal: 20 bahan dan 40 reaksi.
- Tanpa dukungan offline atau PWA di versi awal.
