# DESIGN.md — Synthesa

*Sistem tampilan, token visual, dan bahasa efek untuk sandbox lab kimia 2D.*

**Versi:** 1.0 · **Tanggal:** 5 Desember 2026 · **Status:** mengikat untuk implementasi tampilan.

**Dokumen terkait**

- `docs/PRD.md`: apa yang dibangun dan kenapa.
- `docs/ARCHITECT.md`: arsitektur, stack, struktur data, dan kontrak modul.
- `docs/DESIGN.md`: dokumen ini. Tampilan, token visual, gaya efek, copy, dan kontrak UI.

Jika ada pertentangan: **PRD menang untuk keputusan produk**, **ARCHITECT.md menang untuk arsitektur dan stack**, dan **dokumen ini menang untuk tampilan, token, copy, serta gaya efek**. Catatan lama yang menyebut `vanilla-ts` bersifat historis; stack yang mengikat adalah **Vue 3 + Vite + TypeScript** dari `ARCHITECT.md`.

---

## 0. Ringkasan keputusan

- Satu halaman, mobile-first, tanpa login, tanpa dialog saat halaman dibuka.
- Dua ketukan bahan = satu campuran. Efek berjalan 2.000–5.000 ms; hasil dan penjelasan baru muncul setelah efek selesai.
- Arah visual: **meja lab kartun yang hidup** — krem hangat, navy dalam untuk panggung, teal sebagai warna aksi, kuning sebagai aksen, coral untuk aksen berani, dan merah tua khusus bahaya.
- Semua teks antarmuka Bahasa Indonesia. Kode, id, dan nama efek tetap Bahasa Inggris.
- Font sistem; tanpa font atau gambar dari jaringan. Logo dan ikon berupa SVG inline.
- Target aksesibilitas WCAG 2.2 AA; `prefers-reduced-motion` dan toggle pemain sama-sama dihormati.
- Efek digambar di canvas 2D. Maksimal 400 partikel hidup, satu loop `requestAnimationFrame`, DPR dibatasi 2.
- Konten adalah data JSON yang divalidasi tes. Tidak ada takaran, suhu, atau langkah pembuatan di teks maupun visual.
- Token, nama efek, id konten, dan kunci penyimpanan adalah **kontrak stabil**. Perubahan dilakukan secara aditif.

---

## 1. Arah dan prinsip

### 1.1 Konsep

Synthesa terasa seperti **mainan lab yang bagus**, bukan dashboard, bukan lembar kerja, dan bukan simulator kimia. Halaman terang dan ramah; panggung gelas dibuat lebih dalam agar warna, gelembung, dan cahaya terlihat dramatis. Bentuknya bulat dan chunky, tetapi tata letaknya tenang dan mudah dipindai.

**Rasa yang dituju:** penasaran, ceria, agak nakal, memuaskan saat bereaksi.

**Rasa yang dihindari:** steril, seperti alat medis, seperti aplikasi belajar sekolah, seperti template SaaS.

### 1.2 Prinsip antarmuka

1. **Main dulu, baca kemudian.** Pemain baru harus bisa melihat reaksi pertama dalam < 10 detik tanpa membaca apa pun selain satu baris petunjuk.
2. **Efek adalah puncak.** Penjelasan sains adalah hadiah setelah efek, bukan syarat sebelum bermain.
3. **Setiap ketukan punya respons.** Campuran tanpa reaksi tetap memberi perubahan warna dan kartu kecil; tidak ada jalan buntu.
4. **Satu sistem, bukan hiasan per layar.** Semua kartu, tombol, badge, dan panel memakai token yang sama.
5. **Aman sejak desain.** Tidak ada takaran, suhu, langkah, atau visual yang bisa dibaca sebagai instruksi. Kombinasi berbahaya tetap kartun, tetapi selalu diberi catatan.
6. **320 px adalah baseline.** Bukan pengecualian, bukan mode darurat.
7. **Aksesibilitas bukan mode tambahan.** Fokus, kontras, target sentuh, dan kurangi gerakan melekat pada komponen default.

### 1.3 Anti-pola

Jangan gunakan:

- gradient ungu-biru generik, glassmorphism, atau kartu transparan;
- ikon garis tipis 1 px, emoji sebagai ikon, atau ilustrasi stok;
- teks teori panjang, rumus reaksi, tabel periodik, atau angka takaran;
- tanda ukur pada gelas, label volume, termometer, atau angka suhu;
- modal tutorial, `alert()`, `confirm()`, `prompt()`, atau dialog saat load;
- scroll horizontal halaman, teks berukuran < 12 px, atau target sentuh < 44 × 44 px;
- animasi yang mengabaikan `prefers-reduced-motion`;
- flash lebih dari 2 pulsa per efek atau lebih dari 3 kilatan dalam 1 detik;
- warna sebagai satu-satunya penanda status.

---

## 2. Identitas visual

### 2.1 Logo dan wordmark

- Wordmark: **Synthesa**, huruf kapital di awal, tanpa tagline di header.
- Logo: labu bulat/Erlenmeyer sederhana di dalam kotak membulat 32 × 32 px, dengan satu gelembung kecil. SVG inline, `currentColor`, bukan gambar eksternal.
- Warna wordmark: `--color-primary-strong`; aksen logo kuning.
- Di mobile, brand setinggi 28–32 px; di desktop 32–36 px.
- Logo tidak boleh menjadi satu-satunya penanda halaman; wordmark selalu ada.
- Link brand menuju meja lab: `aria-label="Synthesa, ke meja lab"`.

### 2.2 Bentuk dan material

- Sudut membulat: kartu 20–24 px, tombol 12–16 px, chip/pil 999 px.
- Garis tepi kartu 1 px lembut; kontrol interaktif memakai 2 px dan warna yang lebih kuat.
- Bayangan lembut dan hangat, bukan hitam pekat. Tombol terasa “bisa ditekan” lewat bayangan bawah tipis dan gerak 1 px saat aktif.
- Gelas kimia: garis navy 5–6 px, satu kilau vertikal, dasar membulat, **tanpa garis ukur atau angka**.
- Panggung efek: navy dengan gradien radial; bukan hitam pekat, bukan kaca.
- Tidak ada tekstur foto, noise berat, atau bayangan realistis.

### 2.3 Palet warna

Warna dipakai berdasarkan peran, bukan berdasarkan nama warna. Nilai kontras di bawah diukur pada pasangan yang benar-benar dipakai untuk teks.

| Token | Nilai | Pemakaian | Kontras |
| --- | --- | --- | --- |
| `--color-bg` | `#FFF7E8` | latar halaman | — |
| `--color-surface` | `#FFFFFF` | kartu, panel | — |
| `--color-surface-soft` | `#FFF1D6` | kartu sekunder, chip | — |
| `--color-ink` | `#1B1F3B` | teks utama di permukaan terang | 15,10:1 di `--color-bg` |
| `--color-ink-muted` | `#555B78` | teks sekunder | 6,66:1 di putih; 6,25:1 di `--color-bg` |
| `--color-ink-subtle` | `#6B7189` | caption, metadata | 4,83:1 di putih |
| `--color-border` | `#DED6C6` | garis kartu | dekoratif |
| `--color-border-strong` | `#1B1F3B` | garis kontrol aktif | — |
| `--color-primary` | `#0E7C72` | isian tombol utama, aksen | putih 5,07:1 |
| `--color-primary-strong` | `#095B54` | teks tautan, hover, ikon | putih 7,97:1 |
| `--color-primary-soft` | `#DDF7F2` | latar terpilih, chip | teks `--color-primary-strong` 7,08:1 |
| `--color-accent` | `#F4B942` | badge, sorotan | teks ink 9,09:1 |
| `--color-accent-soft` | `#FFF1C2` | latar misi/badge | teks `--color-accent-ink` 6,63:1 |
| `--color-accent-ink` | `#7A4A00` | teks di aksen | 6,63:1 |
| `--color-coral` | `#E4572E` | dekorasi, bukan teks kecil | — |
| `--color-danger` | `#B4233C` | bahaya, reset | putih 6,47:1; di `--color-danger-soft` 5,55:1 |
| `--color-danger-soft` | `#FFE8EC` | latar catatan bahaya | — |
| `--color-success` | `#0F7A4E` | misi selesai, penemuan | di `--color-success-soft` 4,75:1 |
| `--color-success-soft` | `#E2F6EA` | latar status selesai | — |
| `--color-focus` | `#1D4ED8` | outline fokus di permukaan terang | 6,29:1 di `--color-bg` |
| `--color-focus-on-dark` | `#FFD166` | outline fokus di panggung | 13,05:1 di `#0B1026` |
| `--color-stage-1` | `#0B1026` | panggung, sisi gelap | — |
| `--color-stage-2` | `#1A2450` | panggung, sisi terang | — |
| `--color-on-stage` | `#F8FAFC` | teks di panggung | 17,98:1 |
| `--color-on-stage-muted` | `#C9D2F0` | teks sekunder di panggung | 12,51:1 |
| `--color-disabled-bg` | `#EFEBE2` | tombol nonaktif | — |
| `--color-disabled-ink` | `#5F6680` | teks nonaktif | 4,77:1 |

**Aturan warna data:** `Ingredient.color`, `Reaction.resultColor`, dan `EffectSpec.color` adalah warna visual, bukan warna teks. Warna tersebut boleh sangat terang atau sangat gelap; jangan pernah memakainya sebagai latar teks tanpa menghitung kontras. Swatch selalu diberi garis navy 2 px agar tetap terlihat di latar krem.

### 2.4 Tipografi

Font sistem, tanpa permintaan jaringan:

```css
--font-sans: "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system,
  BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
--font-display: "Segoe UI Variable Display", "Segoe UI", ui-rounded,
  system-ui, sans-serif;
--font-mono: "Cascadia Mono", "SFMono-Regular", Consolas, monospace;
```

| Peran | Ukuran | Berat | Line-height | Catatan |
| --- | --- | --- | --- | --- |
| Judul halaman / brand display | `clamp(2rem, 6vw, 2.75rem)` | 800 | 1,05 | tracking `-0.02em` |
| Judul kartu hasil / misi | `clamp(1.375rem, 4vw, 1.75rem)` | 800 | 1,15 | tracking `-0.01em` |
| Subjudul / label bagian | `1.125rem` | 700 | 1,3 | — |
| Body / penjelasan | `1rem` | 400 | 1,55 | maksimal 60ch |
| Label tombol / bahan | `0.875rem` | 700 | 1,25 | minimal 14 px |
| Caption / metadata | `0.75rem` | 600 | 1,35 | hanya badge/caption, bukan body |
| Formula | `0.875rem` | 600 | 1,2 | `--font-mono` |

Aturan:

- Teks body tidak lebih kecil dari 16 px; label tombol tidak lebih kecil dari 14 px.
- Jangan memakai ALL CAPS untuk kalimat. ALL CAPS hanya untuk label badge maksimal 2 kata.
- `overflow-wrap: anywhere` untuk `resultName`, `formula`, dan nama bahan yang panjang.
- Nama bahan di rak boleh dipotong maksimal 2 baris dengan `line-clamp`; `aria-label` tetap memuat nama lengkap.
- Penjelasan sains memakai lebar maksimal 60ch; jangan membuat baris sangat panjang di desktop.
- Angka dalam copy memakai format Indonesia sederhana (`Ditemukan 1 dari 2`), tanpa pemisah ribuan yang tidak perlu.

### 2.5 Spasi, radius, garis, dan bayangan

Skala spasi 4 px:

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--space-1` | `0.25rem` | jarak ikon–teks |
| `--space-2` | `0.5rem` | gap chip, padding kecil |
| `--space-3` | `0.75rem` | gap kontrol |
| `--space-4` | `1rem` | padding kartu mobile |
| `--space-5` | `1.5rem` | padding kartu desktop |
| `--space-6` | `2rem` | jarak antar bagian |
| `--space-7` | `3rem` | jarak besar desktop |
| `--space-8` | `4rem` | ruang napas halaman |

| Token | Nilai |
| --- | --- |
| `--radius-xs` | `0.5rem` |
| `--radius-sm` | `0.75rem` |
| `--radius-md` | `1rem` |
| `--radius-lg` | `1.5rem` |
| `--radius-pill` | `999px` |

| Token | Nilai |
| --- | --- |
| `--border-subtle` | `1px solid var(--color-border)` |
| `--border-strong` | `2px solid var(--color-border-strong)` |
| `--border-focus` | `3px solid var(--color-focus)` |
| `--shadow-sm` | `0 1px 2px rgba(27, 31, 59, 0.08)` |
| `--shadow-card` | `0 12px 28px rgba(27, 31, 59, 0.10)` |
| `--shadow-pop` | `0 18px 44px rgba(27, 31, 59, 0.16)` |
| `--shadow-button` | `0 3px 0 rgba(27, 31, 59, 0.18)` |
| `--shadow-glow` | `0 0 28px rgba(244, 185, 66, 0.42)` |

Bayangan tidak boleh dipakai untuk menggantikan garis pada kontrol yang dapat difokuskan.

### 2.6 Ikonografi

- Ikon 24 × 24 px, `viewBox="0 0 24 24"`, stroke 2 px, ujung dan sambungan membulat.
- Warna ikon mengikuti `currentColor`; jangan membuat ikon berwarna-warni kecuali logo.
- Ikon dekoratif memakai `aria-hidden="true"`.
- Ikon yang berdiri sendiri sebagai tombol wajib punya `aria-label`.
- Ikon yang dipakai: labu, buku catatan, bendera misi, segitiga bahaya, centang, silang, pengaturan/slider, panah, tempat sampah.
- Jangan memakai emoji sebagai ikon atau penanda status.
- Swatch bahan adalah lingkaran 24 px dengan garis 2 px; bukan ikon kategori.

### 2.7 Gerak

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--duration-fast` | `120ms` | hover, tekan, fade badge |
| `--duration-base` | `220ms` | munculnya kartu, isi gelas |
| `--duration-slow` | `420ms` | transisi panel |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | masuk dan keluar |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | gerak dua arah |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | badge penemuan, tekan tombol |

Aturan:

- Animasi UI hanya properti `transform` dan `opacity`, kecuali perubahan warna cairan.
- Efek reaksi memakai durasi data (2.000–5.000 ms), bukan token UI.
- Jangan memakai animasi tak terbatas pada elemen yang mengganggu (kilau, denyut, getar) kecuali bagian dari efek reaksi yang sedang berjalan.
- Getar hanya pada panggung, tidak pernah pada seluruh halaman.
- Saat `reduceMotion` aktif: tidak ada `flash`, tidak ada `shake`, `boom` dibatasi, dan transisi UI mendekati instan. Hasil tetap muncul lengkap.

---

## 3. Token CSS

`src/styles/tokens.css` hanya berisi custom properties di `:root` dan atribut tema. Tidak ada aturan komponen di sini.

```css
:root {
  color-scheme: light;

  /* Permukaan */
  --color-bg: #fff7e8;
  --color-surface: #ffffff;
  --color-surface-soft: #fff1d6;
  --color-surface-raised: #ffffff;
  --color-border: #ded6c6;
  --color-border-strong: #1b1f3b;

  /* Teks */
  --color-ink: #1b1f3b;
  --color-ink-muted: #555b78;
  --color-ink-subtle: #6b7189;

  /* Aksi */
  --color-primary: #0e7c72;
  --color-primary-strong: #095b54;
  --color-primary-soft: #ddf7f2;
  --color-accent: #f4b942;
  --color-accent-soft: #fff1c2;
  --color-accent-ink: #7a4a00;
  --color-coral: #e4572e;

  /* Status */
  --color-danger: #b4233c;
  --color-danger-soft: #ffe8ec;
  --color-success: #0f7a4e;
  --color-success-soft: #e2f6ea;
  --color-focus: #1d4ed8;
  --color-focus-on-dark: #ffd166;
  --color-disabled-bg: #efebe2;
  --color-disabled-ink: #5f6680;

  /* Panggung */
  --color-stage-1: #0b1026;
  --color-stage-2: #1a2450;
  --color-on-stage: #f8fafc;
  --color-on-stage-muted: #c9d2f0;

  /* Gradien dan pola */
  --gradient-page: linear-gradient(180deg, #fff7e8 0%, #fff1d6 100%);
  --gradient-stage: radial-gradient(
    120% 90% at 50% 18%,
    var(--color-stage-2) 0%,
    var(--color-stage-1) 72%
  );
  --gradient-primary: linear-gradient(180deg, #0b6b62 0%, #0e7c72 100%);
  --pattern-dots: radial-gradient(
    circle,
    rgba(27, 31, 59, 0.055) 1px,
    transparent 1.2px
  );

  /* Tipografi */
  --font-sans: "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system,
    BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
  --font-display: "Segoe UI Variable Display", "Segoe UI", ui-rounded,
    system-ui, sans-serif;
  --font-mono: "Cascadia Mono", "SFMono-Regular", Consolas, monospace;

  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.375rem;
  --text-2xl: 1.75rem;
  --text-3xl: clamp(2rem, 6vw, 2.75rem);

  --weight-regular: 400;
  --weight-semibold: 600;
  --weight-bold: 700;
  --weight-black: 800;

  --leading-tight: 1.05;
  --leading-snug: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.55;

  /* Spasi */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --space-7: 3rem;
  --space-8: 4rem;
  --page-gutter: clamp(1rem, 4vw, 2rem);
  --page-max: 70rem;

  /* Bentuk */
  --radius-xs: 0.5rem;
  --radius-sm: 0.75rem;
  --radius-md: 1rem;
  --radius-lg: 1.5rem;
  --radius-pill: 999px;
  --border-subtle: 1px solid var(--color-border);
  --border-strong: 2px solid var(--color-border-strong);
  --border-focus: 3px solid var(--color-focus);
  --shadow-sm: 0 1px 2px rgba(27, 31, 59, 0.08);
  --shadow-card: 0 12px 28px rgba(27, 31, 59, 0.1);
  --shadow-pop: 0 18px 44px rgba(27, 31, 59, 0.16);
  --shadow-button: 0 3px 0 rgba(27, 31, 59, 0.18);
  --shadow-glow: 0 0 28px rgba(244, 185, 66, 0.42);

  /* Ukuran dan gerak */
  --tap-min: 2.75rem;
  --beaker-stage-min: 13rem;
  --beaker-stage-max: 20rem;
  --duration-fast: 120ms;
  --duration-base: 220ms;
  --duration-slow: 420ms;
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Lapisan */
  --z-stage: 0;
  --z-liquid: 1;
  --z-fx: 2;
  --z-glass: 3;
  --z-ui: 10;
  --z-toast: 20;
}
```

Aturan reduced-motion global:

```css
:root[data-reduce-motion="true"] *,
:root[data-reduce-motion="true"] *::before,
:root[data-reduce-motion="true"] *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}

@media (prefers-reduced-motion: reduce) {
  :root:not([data-reduce-motion="false"]) *,
  :root:not([data-reduce-motion="false"]) *::before,
  :root:not([data-reduce-motion="false"]) *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

`data-reduce-motion` diatur oleh `useReduceMotion` pada elemen `<html>`. Efektif = `override ?? matchMedia('(prefers-reduced-motion: reduce)').matches`. Jika pemain memilih `false`, preferensi sistem boleh di-override; jika tidak ada override, sistem yang menentukan.

---

## 4. Tata letak

### 4.1 Shell halaman

- `html[lang="id"]`, `body` berlatar `--gradient-page` dengan pola titik halus `--pattern-dots` (ukuran 16 px, opasitas rendah).
- Lebar konten maksimal `--page-max` (1.120 px), gutter `--page-gutter`.
- `padding-bottom` memakai `max(var(--space-6), env(safe-area-inset-bottom))`.
- Header setinggi 56 px di mobile, 72 px di desktop; bukan sticky di mobile.
- Tidak ada scroll horizontal. Gunakan `min-width: 0`, `minmax(0, 1fr)`, dan `overflow-wrap: anywhere`; `overflow-x: clip` hanya jaring pengaman, bukan solusi tata letak.
- State meja tidak disimpan; setelah reload, gelas kosong, buku catatan dan pengaturan dimuat dari localStorage.

Meta halaman:

```html
<html lang="id">
  <title>Synthesa — Lab Kimia Sandbox</title>
  <meta name="theme-color" content="#FFF7E8" />
  <meta
    name="description"
    content="Sandbox lab kimia 2D: campur dua bahan, lihat reaksinya, dan koleksi penemuan."
  />
</html>
```

### 4.2 Urutan mobile (default)

DOM dan urutan visual sama:

1. **Header** — brand.
2. **BenchCard** — panggung, slot bahan, tombol Kosongkan, petunjuk.
3. **ResultDock** — kosong saat belum ada hasil; kartu hasil muncul setelah efek.
4. **MissionCard** — misi aktif atau keadaan semua misi selesai.
5. **Shelf** — rak bahan.
6. **NotebookPanel** — `<details>` buku catatan.
7. **SettingsPanel** — `<details>` pengaturan.
8. **Footer** — catatan singkat bahwa ini bukan panduan praktik.

Alasan: pemain melihat gelas dan rak sedekat mungkin; misi adalah pemandu setelah kebutuhan dasar terlihat. Notebook dan pengaturan adalah sekunder.

### 4.3 Wireframe mobile

```text
┌──────────────────────────────────┐
│  [logo] Synthesa                 │  header 56
├──────────────────────────────────┤
│  Meja lab              [Kosongkan]│
│  ┌────────────────────────────┐  │
│  │        panggung navy       │  │
│  │          ╭──────╮          │  │
│  │          │ gelas│          │  │
│  │          ╰──────╯          │  │
│  └────────────────────────────┘  │
│  [1 Soda kue] [2 Cuka]           │
│  Ketuk dua bahan untuk mencampur.│
├──────────────────────────────────┤
│  Hasil (muncul setelah efek)     │
├──────────────────────────────────┤
│  Misi: Bikin busa meluap [Lewati]│
├──────────────────────────────────┤
│  Rak bahan                       │
│  [Soda] [Cuka] [Air]             │
│  [Garam] [Gula] [Minyak] ...     │
├──────────────────────────────────┤
│  ▸ Buku catatan — 0 dari 60      │
├──────────────────────────────────┤
│  ▸ Pengaturan                    │
├──────────────────────────────────┤
│  Bukan panduan praktik...        │
└──────────────────────────────────┘
```

Wireframe ini bukan spesifikasi teks; copy final ada di §7. Lebar kotak hanya ilustrasi dan tidak menentukan ukuran sebenarnya.

### 4.4 Breakpoint

| Rentang | Perilaku |
| --- | --- |
| 320–479 px | 1 kolom; gutter 16 px; rak 3 kolom minimum 84 px; panggung minimal 208 px |
| 480–767 px | 1 kolom; gutter 20 px; rak 4 kolom; panggung mengikuti lebar |
| 768–959 px | 1 kolom terpusat maksimal 720 px; rak 4–5 kolom; panggung lebih tinggi |
| ≥ 960 px | 2 kolom: kiri bench + result, kanan misi + rak + notebook + pengaturan; gutter 32 px; gap 24 px |

Desktop:

```text
┌────────────────────────────────────────────────────────────┐
│ [logo] Synthesa                                            │
├───────────────────────────────┬────────────────────────────┤
│  Meja lab          [Kosongkan]│  Misi ...          [Lewati]│
│  ┌─────────────────────────┐  │                            │
│  │       panggung navy     │  │  Rak bahan                 │
│  │         ╭──────╮        │  │  [Soda] [Cuka] [Air] ...   │
│  │         │ gelas│        │  │                            │
│  │         ╰──────╯        │  │  ▸ Buku catatan            │
│  └─────────────────────────┘  │  ▸ Pengaturan              │
│  [1 Soda kue] [2 Cuka]        │                            │
│  Ketuk dua bahan...          │                            │
│  ┌─────────────────────────┐  │                            │
│  │ Hasil                   │  │                            │
│  └─────────────────────────┘  │                            │
├───────────────────────────────┴────────────────────────────┤
│ Bukan panduan praktik di dunia nyata.                      │
└────────────────────────────────────────────────────────────┘
```

Pada desktop, kolom kiri boleh `position: sticky; top: 24px; align-self: start` agar efek tetap terlihat saat pemain menelusuri rak. Di mobile, jangan sticky.

### 4.5 Perilaku saat mencampur di layar kecil

Saat bahan kedua diketuk:

- Jika panggung tidak terlihat setidaknya 50%, panggung di-scroll ke tampilan dengan `block: 'nearest'`.
- `behavior` = `'auto'` saat `reduceMotion`, selain itu `'smooth'`.
- Setelah efek selesai, jika kartu hasil berada di luar viewport, kartu di-scroll ke tampilan dengan cara yang sama.
- Jangan menggeser fokus keyboard hanya karena hasil muncul; gunakan live region untuk mengumumkan hasil.

Ini menjaga efek tetap terlihat meskipun pemain mengetuk bahan dari bagian bawah rak.

### 4.6 Aturan 320 px

- Tidak ada elemen dengan lebar tetap > 288 px.
- Rak memakai `grid-template-columns: repeat(auto-fill, minmax(5.25rem, 1fr))`; 3 kolom pada 320 px.
- Tombol bahan minimal 44 px tinggi; label 2 baris maksimal.
- Header, tombol Kosongkan, dan chip slot tidak boleh memaksa baris melebar; gunakan `flex-wrap`.
- Kartu hasil dan nama reaksi panjang memakai `overflow-wrap: anywhere`.
- Panggung tidak boleh lebih pendek dari 208 px agar efek masih terbaca.
- Tidak ada `overflow-x: auto` pada body.

---

## 5. Komponen

### 5.1 Kontrak visual umum

Semua komponen mengikuti aturan berikut:

- Permukaan: `--color-surface`, `--border-subtle`, `--radius-lg`, `--shadow-card`.
- Kontrol: minimal `--tap-min` (44 px) di kedua sumbu; jarak antar target minimal 8 px.
- Fokus: `:focus-visible { outline: var(--border-focus); outline-offset: 3px; }`; di panggung memakai `--color-focus-on-dark`.
- Hover hanya peningkatan; jangan menyembunyikan informasi penting di hover.
- Status tidak boleh disampaikan hanya lewat warna. Gunakan teks, ikon, bentuk, atau `aria-*`.
- Teks yang tampil kepada pemain berasal dari komponen atau data, bukan dari `src/domain/`.
- Komponen tidak menyentuh `localStorage` dan tidak memuat logika pencampuran.

Atribut state yang distandarkan:

| Atribut | Nilai | Dipakai pada |
| --- | --- | --- |
| `data-phase` | `idle`, `filling`, `playing`, `showing` | root BenchCard |
| `data-reduce-motion` | `true`, `false` | `<html>` |
| `data-selected` | `1`, `2`, `1 2` | tombol bahan |
| `aria-busy` | `true` saat `playing` | panggung/bench |
| `data-new-discovery` | `true` | kartu hasil |
| `aria-checked` / `checked` | `true`, `false` | toggle kurangi gerakan |

Kelas dasar yang dipakai tes dan styling:

`app-shell`, `app-header`, `bench-card`, `beaker-stage`, `beaker`, `beaker-liquid`, `beaker-fx`, `beaker-glass`, `slot-list`, `slot-chip`, `bench-clear`, `shelf-grid`, `ingredient-button`, `ingredient-swatch`, `ingredient-name`, `ingredient-badge`, `result-dock`, `result-card`, `result-card--none`, `result-formula`, `result-hazard`, `result-new`, `mission-card`, `mission-skip`, `notebook-panel`, `notebook-progress`, `notebook-list`, `notebook-item`, `notebook-unknown`, `settings-panel`, `settings-toggle`, `settings-reset-confirm`, `sr-only`.

### 5.2 Header

- Brand kiri: logo 32 px + wordmark. Tinggi 56 px mobile, 72 px desktop.
- Tidak ada menu, burger, atau CTA besar. Halaman ini satu layar.
- Di desktop, header tidak perlu navigasi. Jika tautan teks ditambahkan, tautan harus membuka panel terkait (`<details open>`), bukan hanya menggulir ke panel yang masih tertutup.
- Jangan menaruh tombol reset di header.

### 5.3 BenchCard dan Beaker

Root BenchCard memakai `id="bench"` agar tautan brand dapat kembali ke meja lab.

**Anatomi**

```text
bench-card
├─ header: "Meja lab" + tombol "Kosongkan"
├─ beaker-stage (navy, radius 20, overflow clip)
│  ├─ beaker (CSS)
│  │  ├─ beaker-liquid (warna bahan/campuran)
│  │  └─ beaker-glass (garis, kilau)
│  └─ canvas.beaker-fx (transparan, pointer-events none)
├─ slot-list (2 chip)
└─ hint / status line
```

**Ukuran**

- Panggung: `min-height: clamp(13rem, 58vw, 20rem)`; lebar 100%; radius 20 px.
- Gelas: lebar `min(58%, 15rem)`, tinggi ±72% panggung; posisi horizontal center, dasar 16 px dari bawah.
- Canvas: mengisi panggung; backing store `cssSize × min(devicePixelRatio, 2)`.
- Tidak ada garis ukur, angka volume, termometer, atau label suhu pada gelas.

**Cairan**

- Kosong: gelas transparan dengan kilau tipis.
- Satu slot: cairan naik ke sekitar 30% tinggi gelas, warna bahan.
- Dua slot: cairan naik ke sekitar 46% tinggi gelas, warna hasil reaksi atau `blendColor`.
- Perubahan warna memakai transisi 220 ms (instan saat `reduceMotion`).
- `colorShift` mengubah warna cairan selama durasi efek; tidak perlu partikel.
- Gelembung dan endapan digambar di dalam area gelas; asap, uap, busa, percikan, dan ledakan boleh meluap ke panggung tetapi tetap terpotong oleh panggung.

**Tombol Kosongkan**

- Gaya sekunder: latar putih, garis 2 px, teks `--color-ink`, ikon tetes.
- Teks terlihat: **Kosongkan**; `aria-label="Kosongkan gelas dan mulai lagi"`.
- Nonaktif saat `idle`; aktif saat `filling`, `playing`, dan `showing`.
- Saat `playing`, tombol tetap dapat difokuskan dan ditekan; ini adalah satu-satunya kontrol yang membatalkan efek.
- Saat ditekan di tengah efek: batalkan timer, hentikan partikel, kosongkan slot, hapus kartu hasil, kembali ke `idle`. Tidak ada kartu basi.

**Slot bahan**

- Dua chip berjajar, `flex-wrap`, tinggi minimal 36 px (bukan target utama; target utama adalah tombol rak).
- Kosong: garis putus-putus, teks **Bahan pertama** / **Bahan kedua**.
- Terisi: swatch 16 px + nama bahan + nomor kecil 1/2.
- Saat `filling`, slot kedua mendapat garis `--color-primary`; jangan memakai animasi denyut saat `reduceMotion`.
- Saat `playing`, kedua chip tetap terlihat; panggung `aria-busy="true"`.

**Status line**

- `idle`/`filling`: **Ketuk dua bahan untuk mencampurnya.**
- `playing`: **Reaksi sedang berlangsung…**
- `showing`: kembali ke petunjuk.
- Satu baris, 14 px, `--color-ink-muted`, tinggi tetap agar tidak menggeser tata letak.

**Perilaku fase**

| Fase | Rak | Kosongkan | Hasil | Catatan |
| --- | --- | --- | --- | --- |
| `idle` | aktif | nonaktif | tidak ada | gelas kosong |
| `filling` | aktif | aktif | tidak ada | satu slot terisi |
| `playing` | nonaktif | aktif | tidak ada | efek berjalan; ketukan diabaikan |
| `showing` | aktif | aktif | terlihat | ketukan bahan berikutnya memulai campuran baru |

Saat `showing`, ketukan bahan pertama menghapus kartu hasil lama dan mengisi slot 1; ini mempercepat eksplorasi. Jika pemain ingin berhenti, Kosongkan tetap tersedia.

**Canvas dan performa**

- Hanya satu loop `requestAnimationFrame`, dimiliki `Beaker.vue`.
- Loop berhenti saat tidak ada partikel/efek dan saat komponen dilepas.
- Saat tab tersembunyi, loop dijeda; sisa durasi efek dilanjutkan saat tab kembali.
- `canvas.getContext('2d')` bisa `null` (jsdom/perangkat tanpa canvas); gambar dilewati tanpa error, tetapi hasil tetap muncul setelah timer.
- `ResizeObserver` mengatur ulang ukuran canvas; DPR dibatasi 2.
- Jangan menggambar teks di canvas. Semua teks hasil ada di DOM.

### 5.4 ResultDock dan ResultCard

- `ResultDock` adalah wadah di bawah bench; tidak menampilkan placeholder saat kosong.
- Kartu hasil muncul **hanya setelah** `totalDurationMs` selesai, bukan saat efek mulai.
- Enter: fade + translateY(8px) 220 ms; `reduceMotion` → langsung.
- `ResultCard` bukan `aria-live`; pengumuman dilakukan oleh satu live region global agar tidak dobel.
- Setelah kartu hasil tampil (pada tick yang sama), baru panggil `submitOutcome`; jangan mencatat penemuan atau menyelesaikan misi saat efek masih berjalan.

**Reaksi**

```text
result-card
├─ result-new "Penemuan baru!" (opsional)
├─ h2 resultName
├─ chip formula (opsional)
├─ p explanation
├─ effect badges (label Indonesia)
└─ result-hazard (opsional)
```

- `resultColor` dipakai sebagai bar 8 px di atas kartu dan warna cairan; bukan latar teks. Beri bar garis tipis `--color-border` agar warna yang sangat terang tetap terlihat.
- `resultName` 22–28 px, 800, `overflow-wrap: anywhere`.
- `formula` memakai `--font-mono`, chip `--color-primary-soft`, teks `--color-primary-strong`.
- `explanation` 16 px, maksimal 2 kalimat dari data.
- Efek ditampilkan sebagai badge label Indonesia, bukan nama internal.
- `hazard`: callout `--color-danger-soft`, garis `--color-danger`, ikon segitiga, teks tebal **Jangan dicoba di rumah.** lalu satu kalimat alasan dari data. Jangan menambahkan pertolongan pertama atau cara penanganan.
- Penemuan baru memakai badge `--color-accent-soft` / `--color-accent-ink` dengan ikon bintang/centang dan teks **Penemuan baru!**.

**Tanpa reaksi**

- Kartu lebih tenang: `--color-surface-soft`, tanpa badge penemuan.
- Teks utama: **Tidak terjadi apa-apa, tapi tercampur rata.**
- Swatch `blendColor` 24 px; jangan menampilkan penjelasan sains palsu.
- Tidak masuk buku catatan dan tidak memengaruhi misi.

**Label efek Indonesia**

| Efek internal | Label tampil |
| --- | --- |
| `colorShift` | perubahan warna |
| `bubbles` | gelembung |
| `smoke` | asap |
| `steam` | uap |
| `foam` | busa |
| `sparks` | percikan |
| `flash` | kilatan |
| `boom` | ledakan |
| `glow` | menyala |
| `shake` | getaran |
| `sediment` | endapan |

### 5.5 Shelf

- Judul bagian: **Rak bahan**.
- Grid responsif; 3 kolom pada 320 px, 4–6 kolom di layar lebih lebar.
- Tombol bahan:
  - latar putih, garis 2 px `--color-border`, radius 14 px, padding 8 px;
  - swatch 24 px di atas, nama 14 px/700 di bawah, maksimal 2 baris;
  - minimal 72 px tinggi dan 84 px lebar;
  - `aria-label="Pilih {name}"`; nama lengkap tetap tersedia meski visual terpotong.
- Hover: naik 1 px, garis `--color-primary`, bayangan kartu.
- Aktif/tekan: turun 1 px, bayangan tombol hilang.
- Terpilih: latar `--color-primary-soft`, garis `--color-primary`; badge nomor slot `1`, `2`, atau `1 2` di kanan atas. Badge memberi `aria-label` “Dipakai di slot 1”, “Dipakai di slot 2”, atau “Dipakai di slot 1 dan 2”; `aria-label` tombol ikut menyebut slot yang terpakai.
- Nonaktif saat `playing`: `disabled`, latar `--color-disabled-bg`, teks `--color-disabled-ink`, tanpa hover; jangan hanya mengandalkan opacity rendah.
- Fokus keyboard: outline 3 px `--color-focus`, offset 2 px.
- Jangan mengelompokkan bahan dengan tab/filter di versi awal; semua bahan terlihat dalam satu grid.

### 5.6 MissionCard

- Kartu `--color-accent-soft`, garis 2 px `--color-accent`, radius 16 px, padding 12–16 px.
- Label kecil **Misi** (12 px, 700, `--color-accent-ink`), teks misi 16 px/700, tombol **Lewati** sekunder.
- Tanpa timer, tanpa penalti, tanpa progress bar misi.
- Saat hasil reaksi memenuhi tag misi, tandai selesai setelah hasil tampil, lalu pilih misi berikutnya; jangan menandai saat efek mulai.
- Perubahan misi diumumkan lewat live region global, bukan `aria-live` kedua di kartu.
- Jika semua misi selesai: latar `--color-success-soft`, teks **Semua misi selesai. Bebas bereksperimen!**, tombol Lewati disembunyikan.
- Jika pemain melewati misi terakhir yang tersisa tetapi belum selesai: jangan tampilkan keadaan “semua selesai”. Pertahankan misi saat ini dan tampilkan catatan kecil **Belum ada misi lain. Coba misi ini dulu.**
- Tombol Lewati: `aria-label="Lewati misi ini"`; setelah ditekan, fokus tetap di tombol; misi baru diumumkan lewat live region.

### 5.7 NotebookPanel

- `<details>` native, `id="notebook"`, dengan summary setinggi minimal 56 px.
- Summary: ikon buku, **Buku catatan ilmuwan**, progress `Ditemukan {n} dari {total}`, chevron.
- Di mobile tertutup secara default; di desktop boleh terbuka, tetapi jangan memaksa.
- Progress bar 8 px dengan `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="{total}"`, `aria-valuenow="{n}"`, label **Progres penemuan**.
- Daftar item:
  - reaksi ditemukan: `resultName`, chip formula opsional, badge efek Indonesia, penjelasan 2 kalimat, catatan bahaya ringkas bila ada;
  - belum ditemukan: kartu siluet dengan **???**, garis putus-putus, `aria-label="Belum ditemukan"`; jangan bocorkan nama;
  - urutan mengikuti urutan `reactions.json` agar stabil.
- Buku catatan kosong: **Belum ada penemuan. Coba campur dua bahan!** dengan ikon labu kecil.
- Jangan memakai `localStorage` di komponen; data datang dari props.
- Jika daftar panjang (> 40 item), gunakan `content-visibility: auto` dan `contain-intrinsic-size` pada item; jangan menambah pustaka virtual scroll.
- Hitung `n` hanya dari id yang ada di `reactions`; id asing diabaikan untuk tampilan dan progress.

### 5.8 SettingsPanel

- `<details>` native, `id="settings"`, summary **Pengaturan** minimal 56 px.
- Toggle **Kurangi kilatan dan getar**:
  - kontrol native atau `button role="switch"` dengan `aria-checked`;
  - label terlihat, status jelas lewat posisi knop dan teks bantu **Aktif** / **Nonaktif**;
  - mengubah `data-reduce-motion` di `<html>` dan menyimpan preferensi di `synthesa:settings:v1`;
  - jika `localStorage` gagal, toggle tetap bekerja untuk sesi ini tanpa error.
- Catatan penyimpanan: **Data bisa hilang jika data browser dibersihkan.** 12–14 px, muted.
- Reset:
  - tombol **Reset progres** gaya danger-outline;
  - klik pertama **tidak** menghapus apa pun; tampilkan konfirmasi inline di dalam panel;
  - teks konfirmasi: **Hapus semua penemuan dan progres misi?**;
  - tombol **Ya, hapus** (danger) dan **Batal** (sekunder);
  - fokus berpindah ke **Batal** saat konfirmasi muncul; Batal mengembalikan fokus ke **Reset progres**;
  - setelah konfirmasi, reset hanya `NotebookState`; pengaturan tidak dihapus;
  - jangan memakai `confirm()` atau modal.
- Setelah reset: buku catatan kosong, misi dipilih ulang dari kandidat yang valid, live region mengumumkan **Progres dihapus.**

### 5.9 Live region dan footer

- Satu live region global: `<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">`.
- Urutan pengumuman:
  1. saat bahan kedua diketuk: **Reaksi sedang berlangsung.**
  2. saat hasil muncul: ringkasan hasil (nama, penjelasan, bahaya bila ada, penemuan baru).
  3. jika misi selesai: **Misi selesai!** lalu misi berikutnya atau keadaan semua selesai.
  4. saat reset: **Progres dihapus.**
- Jangan mengumumkan setiap partikel atau perubahan visual.
- Footer: **Sandbox untuk rasa penasaran. Bukan panduan praktik di dunia nyata.** 12–14 px, muted, di bawah panel pengaturan.

---

## 6. Bahasa efek

### 6.1 Prinsip

- Efek adalah bagian dari hadiah; hasil tidak boleh muncul sebelum efek selesai.
- Gaya: bulat, cerah, lembut, kartun. Bukan api realistis, bukan asap beracun realistis, bukan simulasi ledakan.
- Durasi total = durasi efek terpanjang, dijepit 2.000–5.000 ms.
- Semua efek mulai dari `t = 0`; efek beruntun (misalnya percikan) boleh diulang di dalam jendela durasi.
- Warna efek: `EffectSpec.color` → `resultColor` → warna cairan, berurutan.
- Intensitas 0–1 memengaruhi jumlah, ukuran, jarak, dan opasitas; jangan mengubah durasi di luar jendela data.
- Tidak ada efek yang menutupi seluruh layar kecuali `flash` di dalam panggung.
- Tidak ada partikel di luar panggung; panggung memotong luapan.

### 6.2 Tabel efek

| Efek | Visual | Partikel/origin | Gerak | Reduced motion |
| --- | --- | --- | --- | --- |
| `colorShift` | cairan berubah warna, kilau melintas | tidak ada | crossfade 2–5 s | crossfade saja, tanpa kilau |
| `bubbles` | gelembung bulat dengan kilau, naik dan pecah di permukaan | 18–60; dasar/tepi cairan | naik dengan goyangan sinus, pecah | jumlah lebih sedikit, goyangan pelan |
| `smoke` | gumpalan lembut membesar dan memudar | 14–36; permukaan cairan | naik, melebar, melayang | lebih sedikit, tanpa dorongan cepat |
| `steam` | uap tipis transparan, cepat menghilang | 10–28; permukaan | naik cepat, memudar | fade pelan tanpa naik cepat |
| `foam` | tumpukan bulatan di bibir gelas, meluap ke luar | 20–50; bibir gelas | tumbuh lalu turun perlahan | tutup busa statis dengan fade |
| `sparks` | garis/titik pendek menyebar radial | 16–44; permukaan | menyebar, gravitasi, memudar | satu burst lembut, tanpa kilatan |
| `flash` | kilau radial di panggung | overlay panggung | 1–2 pulsa, 120–220 ms, opasitas ≤ 0,45 | dibuang |
| `boom` | cincin membesar + pecahan bintang kartun | 1–3 cincin, 12–30 pecahan | radius 40–140 px, 350–700 ms | satu cincin lembut, intensitas ≤ 0,4 |
| `glow` | halo aditif di sekitar cairan | tidak ada | denyut 1,2–1,8 s | glow statis |
| `shake` | panggung bergeser kecil | transform panggung | amplitudo 2–6 px, 3 siklus, 600–900 ms | tidak ada |
| `sediment` | butiran turun dan mengendap | 20–60; dalam cairan | jatuh, melambat, menetap | fade pelan, tanpa jatuh cepat |

### 6.3 Perencanaan efek

`planEffects(specs, { reduceMotion })`:

- `reduceMotion: true`:
  - buang `flash` dan `shake`;
  - `boom.intensity = min(intensity, 0.4)`;
  - kalikan intensitas `sparks` dengan 0.5, `smoke`/`steam` dengan 0.7, `bubbles` dengan 0.8;
  - jangan mengubah `durationMs` di luar jepitan 2.000–5.000.
- `reduceMotion: false`: kembalikan specs setelah normalisasi/clamp.
- `totalDurationMs = clamp(max(durationMs), 2000, 5000)`.
- Jika reaksi tidak punya efek, gunakan `colorShift` intensitas 0.35 selama 2.000 ms.
- Jika campuran tanpa reaksi, gunakan `colorShift` intensitas 0.25 selama 2.000 ms ke `blendColor`.
- `spawnParticles` tidak pernah mengembalikan > 400 partikel; total partikel hidup di panggung juga ≤ 400. Jika penuh, buang partikel tertua lebih dulu.
- `stepParticles` membuang partikel dengan `life <= 0`.
- `drawParticles` memakai bentuk bulat/lembut; additive blending hanya untuk `glow` dan `sparks`, bukan untuk semua efek.

### 6.4 Peta intensitas

| Intensitas | Kesan | Contoh |
| --- | --- | --- |
| 0,1–0,3 | halus | perubahan warna tipis, sedikit gelembung |
| 0,4–0,6 | jelas | busa sedang, asap terlihat |
| 0,7–0,9 | dramatis | ledakan kartun besar, banyak percikan |
| 1,0 | puncak | efek paling ramai, tetap ≤ 400 partikel |

Contoh pemetaan:

- `flash` opasitas = `0.12 + 0.30 × intensity`, maksimal 0,45.
- `boom` radius = `40 + 100 × intensity` px.
- `shake` amplitudo = `2 + 4 × intensity` px.
- `bubbles` jumlah = `round(18 + 42 × intensity)`.
- `foam` jumlah = `round(20 + 30 × intensity)`.

### 6.5 Lapisan dan koordinat

- Koordinat canvas mengikuti CSS px panggung; backing store diskalakan `min(DPR, 2)`.
- Origin partikel: tengah permukaan cairan, lalu dipetakan ke koordinat canvas.
- Urutan gambar: latar panggung → cairan (CSS) → partikel dalam gelas → garis/kilau gelas → luapan → flash.
- Efek dalam gelas (`bubbles`, `sediment`) dipotong ke bentuk dalam gelas; efek luapan (`foam`, `smoke`, `steam`, `sparks`, `boom`) dipotong ke panggung.
- `canvas` memiliki `pointer-events: none` dan `aria-hidden="true"`.
- Jangan menggambar teks di canvas.

### 6.6 Keamanan visual

- Ledakan: cincin, bintang, dan gumpalan warna; tanpa api realistis, tanpa asap hitam pekat, tanpa pecahan kaca.
- Asap/uap: warna cerah atau netral; jangan menyerupai gas beracun atau instruksi.
- Tidak ada visual yang menunjukkan cara membuat bahan peledak, bahan kimia berbahaya, atau reaksi berbahaya.
- `hazard` tetap ditampilkan sebagai teks; efek tidak boleh menggantikan catatan keselamatan.
- Tidak ada takaran, suhu, tekanan, atau langkah di efek, badge, atau copy.

---

## 7. Copy antarmuka

Semua copy tampil Bahasa Indonesia. Nada: singkat, ramah, sedikit bersemangat, tidak menggurui. Tanda seru hanya untuk penemuan, misi selesai, dan ajakan ramah di keadaan kosong.

| Kunci | Teks | Catatan |
| --- | --- | --- |
| `app.name` | Synthesa | wordmark |
| `bench.title` | Meja lab | judul kartu |
| `bench.hint` | Ketuk dua bahan untuk mencampurnya. | satu baris; tampil saat idle, filling, dan showing |
| `bench.playing` | Reaksi sedang berlangsung… | status saat efek |
| `bench.clear` | Kosongkan | tombol |
| `bench.clearAria` | Kosongkan gelas dan mulai lagi | aria-label |
| `slot.empty1` | Bahan pertama | slot kosong |
| `slot.empty2` | Bahan kedua | slot kosong |
| `shelf.title` | Rak bahan | judul bagian |
| `shelf.pickAria` | Pilih {name} | aria-label tombol bahan; tambahkan slot jika terpilih |
| `result.new` | Penemuan baru! | badge |
| `result.hazard` | Jangan dicoba di rumah. | diikuti `hazard` dari data |
| `result.none` | Tidak terjadi apa-apa, tapi tercampur rata. | tanpa reaksi |
| `mission.title` | Misi | label |
| `mission.skip` | Lewati | tombol |
| `mission.skipAria` | Lewati misi ini | aria-label |
| `mission.complete` | Misi selesai! | status |
| `mission.allDone` | Semua misi selesai. Bebas bereksperimen! | keadaan kosong |
| `mission.noAlternative` | Belum ada misi lain. Coba misi ini dulu. | saat skip tidak punya kandidat |
| `notebook.title` | Buku catatan ilmuwan | summary |
| `notebook.progress` | Ditemukan {n} dari {total} | progress |
| `notebook.empty` | Belum ada penemuan. Coba campur dua bahan! | keadaan kosong |
| `notebook.unknown` | ??? | reaksi belum ditemukan |
| `notebook.unknownAria` | Belum ditemukan | aria-label item siluet |
| `notebook.progressAria` | Progres penemuan | aria-label progressbar |
| `settings.title` | Pengaturan | summary |
| `settings.reduceMotion` | Kurangi kilatan dan getar | label toggle |
| `settings.reduceMotionOn` | Aktif | status toggle |
| `settings.reduceMotionOff` | Nonaktif | status toggle |
| `settings.storageNote` | Data bisa hilang jika data browser dibersihkan. | catatan |
| `settings.reset` | Reset progres | tombol |
| `settings.resetConfirm` | Hapus semua penemuan dan progres misi? | konfirmasi inline |
| `settings.resetYes` | Ya, hapus | tombol danger |
| `settings.resetCancel` | Batal | tombol sekunder |
| `settings.resetDone` | Progres dihapus. | live region |
| `footer.safety` | Sandbox untuk rasa penasaran. Bukan panduan praktik di dunia nyata. | footer |
| `a11y.reactionStarted` | Reaksi sedang berlangsung. | live region |
| `a11y.canvas` | — | canvas `aria-hidden="true"` |

Aturan copy:

- Jangan memakai “Klik” untuk aksi sentuh; gunakan “Ketuk”.
- Jangan memakai “User”, “Player”, “Level”, “Achievement”, atau istilah game berbahasa Inggris.
- Jangan menulis “Cara membuat”, “Resep”, “Langkah”, “Takaran”, “Suhu”, atau angka gram/ml/°C.
- Jangan menulis penjelasan lebih dari 2 kalimat; itu tugas data, dan tes data yang menjaga.
- Jangan menampilkan nama efek internal (`colorShift`, `boom`) kepada pemain.
- Jangan menampilkan tag mentah (`busa`, `berubah-warna`) sebagai copy misi; misi memakai `text` dari data.
- Formula boleh ditampilkan sebagai chip; jangan menambahkan persamaan reaksi atau perhitungan.
- `hazard` selalu satu kalimat alasan; jangan menambahkan instruksi penanganan.

---

## 8. Aksesibilitas

Target: **WCAG 2.2 AA** untuk halaman dan komponen.

### 8.1 Kontras dan warna

- Semua teks body memenuhi ≥ 4,5:1; teks besar ≥ 3:1.
- Nilai kontras pada tabel palet sudah diukur; jangan mengubah token tanpa menghitung ulang.
- `Ingredient.color` dan `resultColor` hanya untuk isian visual; jangan dipakai sebagai latar teks.
- Status tidak boleh hanya warna: penemuan baru punya teks, misi selesai punya teks, bahan terpilih punya badge nomor, bahaya punya ikon + teks.
- Mode `forced-colors` harus tetap menampilkan garis, fokus, dan ikon; jangan mengandalkan background-image untuk informasi.

### 8.2 Keyboard dan fokus

- Semua kontrol memakai elemen native (`button`, `summary`, `input`) atau role yang setara.
- Urutan fokus mengikuti urutan visual: bench → hasil (jika ada) → misi → rak → buku catatan → pengaturan.
- `:focus-visible` selalu terlihat; jangan menghapus outline tanpa pengganti.
- Tidak ada focus trap; tidak ada modal.
- `details`/`summary` dapat dibuka dengan Enter/Space; jangan menimpa perilaku native.
- Tombol nonaktif memakai `disabled`, bukan hanya `pointer-events: none`.
- Saat konfirmasi reset muncul, fokus pindah ke **Batal**; saat Batal ditekan, fokus kembali ke **Reset progres**.

### 8.3 Target sentuh dan zoom

- Semua target minimal 44 × 44 px; jarak minimal 8 px.
- Tombol rak minimal 84 × 72 px, tetapi area sentuh efektif tetap ≥ 44 px.
- Layout harus bertahan pada zoom 200% dan lebar CSS 320 px tanpa scroll horizontal.
- Teks tidak boleh terpotong permanen; nama bahan yang terpotong punya `aria-label` lengkap.

### 8.4 Pembaca layar

- Satu `<h1>` tersembunyi atau wordmark sebagai heading halaman: **Synthesa**.
- Setiap bagian punya heading h2/h3 yang masuk akal.
- Canvas `aria-hidden="true"`; hasil dan status disampaikan lewat teks.
- Satu live region global, `role="status"`, `aria-live="polite"`, `aria-atomic="true"`.
- Progress buku catatan memakai `role="progressbar"` dengan nilai yang benar.
- Tombol bahan memakai `aria-label="Pilih {name}"`, bukan hanya teks yang mungkin terpotong.
- Tombol Kosongkan dan Lewati punya label yang jelas.
- Jangan mengumumkan partikel, getaran, atau perubahan visual secara berulang.

### 8.5 Gerak dan fotosensitivitas

- `flash`: maksimal 2 pulsa per efek, opasitas ≤ 0,45, jarak antar pulsa ≥ 250 ms, tidak lebih dari 3 kilatan dalam 1 detik.
- `shake`: hanya panggung, amplitudo ≤ 6 px, maksimal 3 siklus.
- `reduceMotion` menghapus `flash` dan `shake`; `boom` ≤ 0,4; efek lain dikurangi.
- `prefers-reduced-motion` adalah default; toggle pemain dapat menimpa, tetapi sistem tetap menjadi nilai awal.
- Tidak ada autoplay audio. Audio belum termasuk versi awal.

### 8.6 Kesalahan dan pemulihan

- `localStorage` tidak tersedia/rusak: app tetap berjalan dengan state kosong; jangan menampilkan error toast.
- `canvas.getContext` null: lewati gambar; timer hasil tetap berjalan.
- Data JSON tidak valid: dicegah oleh tes build, bukan ditangani diam-diam di runtime.
- Reset selalu butuh konfirmasi inline; tidak ada aksi destruktif satu klik.
- Jika misi tidak punya alternatif saat dilewati, jangan tampilkan keadaan “semua selesai” secara palsu.

---

## 9. Kontrak antarmuka dan evolusi

Bagian ini melengkapi `ARCHITECT.md`; tanda tangan fungsi dan props tetap mengikuti dokumen itu.

### 9.1 Permukaan publik yang stabil

| Permukaan | Kontrak |
| --- | --- |
| Token CSS | Nama token di `tokens.css` stabil. Menambah token boleh; mengganti nama adalah breaking change. |
| Nama efek | `EffectName` adalah registry tertutup. Menambah efek wajib memperbarui dokumen ini, tes fx, dan pemetaan reduced-motion. |
| Id konten | `Ingredient.id`, `Reaction.id`, `Mission.id` stabil selamanya; progres pemain menyimpan id reaksi. |
| Kunci storage | `synthesa:v1` dan `synthesa:settings:v1`. Perubahan bentuk data memakai kunci `v2`, bukan mengubah `v1`. |
| Komponen | Props/emits mengikuti `ARCHITECT.md` §6.7. Komponen tidak menambah akses langsung ke storage. |
| Atribut state | `data-phase`, `data-reduce-motion`, `data-selected`, `aria-busy`, `data-new-discovery` dipakai untuk styling/tes dan tidak diganti sembarangan. |
| Copy | Teks pemain berbahasa Indonesia; teks dinamis dari data, teks tetap dari komponen. |

### 9.2 Perubahan aditif

- Field baru di JSON harus opsional dan punya fallback visual.
- Efek baru harus punya: label Indonesia, gaya visual, perilaku reduced-motion, batas partikel, dan tes.
- Token baru boleh ditambahkan; token lama tidak dihapus tanpa migrasi.
- Jangan mengubah arti field lama (`a`, `b`, `resultName`, `resultColor`, `effects`, `tags`, `hazard`).
- Jangan mengganti id untuk “memperbaiki” konten; perbaiki isinya, id tetap.
- Jangan menambah dependensi runtime selain Vue; efek tetap canvas buatan sendiri.

### 9.3 Validasi di batas

- JSON konten divalidasi `tests/data.test.ts` sebelum rilis: referensi bahan, pasangan unik, durasi 2.000–5.000 ms, penjelasan ≤ 2 kalimat, hazard 1 kalimat, tag misi punya reaksi, minimal 20 bahan dan 40 reaksi.
- Saat memuat `NotebookState`/`Settings`, bentuk tidak dikenal/JSON rusak/error storage → state kosong/default, tanpa melempar error.
- `discovered` dan `completedMissions` yang tidak dikenal diabaikan untuk tampilan; progress tidak boleh melebihi total.
- `EffectSpec.intensity` di-clamp 0..1; `durationMs` di-clamp 2.000..5.000; nama efek tidak dikenal dilewati, bukan crash.
- `canvas.getContext` null → lewati gambar.
- `matchMedia` tidak tersedia → anggap `false` (kecuali override pemain).

### 9.4 Idempotensi dan state

- `clear()` aman dipanggil di semua fase; membersihkan timer, partikel, slot, dan hasil.
- `recordMix` hanya menambah reaksi baru sekali; memanggil ulang tidak menduplikasi.
- `completeMission` idempoten; menyelesaikan misi yang sama dua kali tidak mengubah state.
- `resetState` aman dipanggil berulang; hanya progres, bukan pengaturan.
- `pickMission` mengembalikan `undefined` hanya jika tidak ada kandidat; UI tidak boleh menyimpulkan “semua selesai” tanpa memeriksa `completedMissions`.
- Ketukan saat `playing` diabaikan; ketukan saat `showing` memulai campuran baru; Kosongkan selalu menang.

### 9.5 Performa

- Maksimal 400 partikel hidup; `MAX_PARTICLES` tidak boleh dilampaui.
- Satu loop `requestAnimationFrame`; berhenti saat tidak ada efek.
- DPR maksimal 2; canvas di-resize lewat `ResizeObserver`.
- Animasi UI hanya `transform`/`opacity`; jangan menganimasikan `width`, `height`, `top`, atau `left` kecuali terpaksa.
- Buku catatan panjang memakai `content-visibility: auto`; tanpa pustaka virtual scroll.
- Tidak ada `fetch` ke jaringan untuk konten, font, ikon, atau gambar.

---

## 10. QA dan definisi selesai

### 10.1 Checklist visual

- [ ] Pada 320 px tidak ada scroll horizontal; rak 3 kolom; teks tidak meluber.
- [ ] Pemain baru bisa mencampur dua bahan dan melihat reaksi pertama < 10 detik tanpa membaca selain petunjuk.
- [ ] Tidak ada dialog, modal, atau overlay saat halaman dibuka.
- [ ] Hasil dan penjelasan muncul hanya setelah efek selesai, bukan saat efek mulai.
- [ ] Efek terlihat di panggung; tidak ada teks yang menutupi efek.
- [ ] Kartu hasil menampilkan nama, formula (jika ada), penjelasan, badge efek, dan catatan bahaya (jika ada).
- [ ] Campuran tanpa reaksi menampilkan **Tidak terjadi apa-apa, tapi tercampur rata.** dan tidak masuk buku catatan.
- [ ] Buku catatan kosong menampilkan **Belum ada penemuan. Coba campur dua bahan!**
- [ ] Semua misi selesai menampilkan **Semua misi selesai. Bebas bereksperimen!**
- [ ] Reset menampilkan konfirmasi inline; tidak ada `confirm()`.
- [ ] Tidak ada garis ukur, angka volume, suhu, takaran, atau langkah pembuatan di UI.
- [ ] Footer mengingatkan bahwa ini bukan panduan praktik.

### 10.2 Checklist aksesibilitas

- [ ] Semua target sentuh ≥ 44 × 44 px.
- [ ] Fokus keyboard terlihat di permukaan terang dan panggung.
- [ ] Semua teks memenuhi kontras; token tidak diubah tanpa hitung ulang.
- [ ] `prefers-reduced-motion` dan toggle menghasilkan efek tanpa `flash`/`shake`.
- [ ] `reduceMotion` tetap menampilkan hasil, penjelasan, dan catatan bahaya.
- [ ] Canvas `aria-hidden`; hasil diumumkan lewat live region.
- [ ] Progress buku catatan punya `role="progressbar"` dan nilai yang benar.
- [ ] Reset tidak menghapus pengaturan; fokus kembali ke tombol semula.
- [ ] Layout bertahan pada zoom 200% dan lebar 320 px.
- [ ] Tidak ada status yang hanya dibedakan lewat warna.

### 10.3 Checklist performa dan ketahanan

- [ ] Maksimal 400 partikel; tidak ada kebocoran partikel setelah Kosongkan.
- [ ] Satu loop `requestAnimationFrame`; berhenti saat idle.
- [ ] Canvas tidak error saat `getContext` null.
- [ ] localStorage rusak/tidak tersedia: app tetap bisa dimainkan dengan state kosong.
- [ ] Menekan Kosongkan di tengah efek membersihkan timer dan tidak memunculkan hasil basi.
- [ ] Ketukan berulang saat efek berjalan tidak memulai efek ganda.
- [ ] Tab tersembunyi tidak meninggalkan loop berjalan.
- [ ] `bun run check` lulus (typecheck, lint, test, build).

### 10.4 Skenario manual minimum

1. Buka 320 px; ketuk soda kue dan cuka; pastikan efek busa berjalan, hasil muncul setelah efek, dan tidak ada scroll horizontal.
2. Ketuk Kosongkan di tengah efek; pastikan tidak ada kartu hasil dan gelas kembali kosong.
3. Ketuk dua bahan cepat berkali-kali; pastikan hanya satu efek berjalan dan tidak ada hasil ganda.
4. Aktifkan **Kurangi kilatan dan getar**; ulangi reaksi `flash`/`shake`; pastikan tidak ada kilatan/getar dan hasil tetap lengkap.
5. Kosongkan buku catatan; pastikan teks kosong muncul.
6. Selesaikan semua misi; pastikan kartu misi menampilkan keadaan selesai tanpa rusak.
7. Buka mode privat/penyimpanan penuh; pastikan app tetap berjalan tanpa error.
8. Perbesar halaman 200%; pastikan tidak ada teks terpotong atau scroll horizontal.
9. Buka halaman dengan `canvas.getContext` null (jsdom); pastikan tidak ada error dan hasil tetap muncul.

---

## 11. Di luar cakupan versi awal

- Audio dan efek suara: belum dirancang. Jika ditambahkan, harus opsional, punya mute, tidak autoplay, dan tidak boleh menjadi satu-satunya penanda hasil.
- Mode gelap penuh: belum ada. Panggung sudah gelap, tetapi halaman tetap terang.
- Font display kustom: belum ada; sistem font dipakai agar tidak menambah aset jaringan.
- PWA/offline: belum ada.
- Hosting dan rilis: mengikuti `ARCHITECT.md`; bukan keputusan desain.
- Halaman galeri, profil, leaderboard, akun, atau multiplayer: bukan bagian produk.

---

## 12. Riwayat dokumen

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0 | 5 Desember 2026 | Dokumen awal: arah visual, token, layout, komponen, efek, aksesibilitas, copy, kontrak, QA. |
