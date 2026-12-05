# PRD — Synthesa

*Nama proyek: Synthesa (sandbox lab kimia). Draf 2, 5 Desember 2026.*

Catatan membaca: keputusan yang diambil pemilik produk ditulis apa adanya. Hal yang diisi Claude sebagai proposal ditandai **(usulan)** dan boleh diubah. Seluruh usulan di draf ini disetujui pemilik produk pada 5 Desember 2026.

## 1. Maksud dan alasan

Web sandbox laboratorium kimia di browser. Pengguna mencampur bahan A dengan bahan B lalu melihat apa yang terjadi, dengan efek visual yang dramatis dan memuaskan: warna berubah, asap, gelembung, busa meluap, menyala dalam gelap, bahkan ledakan. Rasanya seperti Little Alchemy versi lab kimia.

Dasar sainsnya tetap benar, tetapi yang diutamakan adalah rasa penasaran, eksplorasi, dan trial-and-error yang bikin ketagihan. Penjelasan sains hanya pemanis singkat setelah efek visual muncul.

## 2. Pengguna

Siapa saja yang penasaran dengan pertanyaan: gimana kalau bahan A dicampur bahan B? Tidak perlu latar belakang kimia.

(usulan) Banyak pengguna akan membuka dari HP, jadi web dirancang mobile-first.

## 3. Tujuan, bukan-tujuan, anti-tujuan

**Tujuan**

- Pengguna merasa sedang bermain di sandbox lab yang seru, bukan belajar.
- Setiap campuran memberi hasil visual yang menarik, termasuk campuran yang gagal bereaksi.
- Ada alasan untuk terus mencoba: koleksi reaksi dan misi.
- Sains dasar yang ditampilkan tidak menyesatkan.

**Bukan-tujuan** (usulan)

- Bukan alat belajar sesuai kurikulum.
- Bukan simulator kimia akurat (tidak menghitung stoikiometri, suhu, atau konsentrasi).
- Tidak ada akun, multiplayer, atau papan peringkat di versi awal.
- Tidak menjadi panduan praktik di dunia nyata.

**Anti-tujuan (dari pemilik produk)** Web dianggap gagal jika terasa seperti aplikasi belajar sekolah yang kaku: teks teori panjang, rumus kimia rumit, atau antarmuka membosankan seperti lembar kerja praktikum. Keseruan visual dan rasa penasaran harus selalu menang atas penjelasan.

## 4. Alur inti

1. Pengguna membuka halaman dan langsung berada di meja lab. Tanpa login dan tanpa tutorial panjang.
2. Pengguna memilih bahan dari rak, bahan masuk ke gelas. Lalu memilih bahan kedua.
3. Reaksi berlangsung: efek visual dimainkan beberapa detik (usulan: 2 sampai 5 detik).
4. Setelah efek, muncul nama hasil dan penjelasan sains singkat.
5. Jika reaksi baru, otomatis tercatat di buku catatan ilmuwan dengan penanda penemuan baru.
6. Kapan saja, pengguna bisa mengambil misi acak sebagai target.

## 5. Fitur

### 5.1 Meja lab dan pencampuran

Rak bahan, gelas atau tabung bergaya kartun dilihat dari samping, dan cairan sebagai lapisan warna yang bercampur. Tombol untuk mengosongkan gelas dan mulai lagi harus selalu mudah dijangkau.

### 5.2 Mesin efek

Pustaka efek kecil yang bisa dipakai ulang, digambar sebagai partikel di canvas 2D (usulan daftar awal): ganti warna, gelembung, asap, uap, busa meluap, percikan, kilatan, ledakan kartun, menyala dalam gelap, getar layar, pengendapan. Setiap efek punya parameter seperti warna, intensitas, dan durasi.

### 5.3 Reaksi yang dikurasi manual (disetujui pemilik produk)

Setiap kombinasi bahan punya hasil yang ditulis satu per satu, bukan dihitung oleh mesin kimia. Satu entri reaksi berisi:

- dua bahan (urutan tidak berpengaruh)
- nama hasil, rumus opsional
- daftar efek beserta parameternya
- warna akhir cairan
- penjelasan sains singkat (usulan: maksimal 2 kalimat)
- tag untuk misi, misalnya menyala, busa, ledakan, berubah warna
- penanda jika kombinasinya berbahaya di dunia nyata

Contoh entri (ilustrasi): soda kue + cuka. Hasil: busa meluap, gas karbon dioksida. Efek: gelembung dan busa meluap. Tag: busa. Penjelasan: asam dan basa bertemu dan melepaskan gas, itulah yang mendorong busanya naik.

### 5.4 Kombinasi tanpa reaksi (disetujui pemilik produk)

Tetap memberi respons kecil, misalnya tidak terjadi apa-apa tapi tercampur rata, supaya coba-coba yang gagal tidak terasa sia-sia. (usulan) Tidak dicatat sebagai penemuan, tetapi pengguna tidak dihukum.

### 5.5 Buku catatan ilmuwan

Koleksi semua reaksi yang sudah ditemukan, lengkap dengan hasil, efek, dan penjelasan singkat. (usulan) Menampilkan progres, misalnya ditemukan 12 dari 80, dengan siluet untuk yang belum ditemukan.

### 5.6 Misi acak

Target ringan yang muncul saat pengguna bingung, misalnya buat larutan yang menyala dalam gelap, atau bikin reaksi yang busanya meluap. Mode bebas tetap ada dan misi bersifat pelengkap. (usulan) Misi bisa dilewati atau diganti, tanpa batas waktu dan tanpa penalti. Setiap tag misi harus punya minimal satu reaksi yang bisa ditemukan.

### 5.7 Catatan keselamatan (usulan)

Kombinasi yang berbahaya di dunia nyata, misalnya pemutih dengan amonia, tetap menampilkan efek visual tetapi disertai catatan singkat jangan dicoba di rumah dan alasannya dalam satu kalimat.

### 5.8 Penyimpanan lokal (disetujui pemilik produk: tanpa akun)

Buku catatan dan progres misi disimpan di browser pengguna. (usulan) Ada tombol reset dan pemberitahuan kecil bahwa data bisa hilang jika data browser dibersihkan.

## 6. Isi konten awal (usulan)

- Puluhan bahan sehari-hari dan bahan lab yang aman.
- Puluhan sampai sekitar seratus reaksi pada peluncuran awal, ditambah bertahap.
- Semua data ditulis manual dan disimpan sebagai berkas data terpisah dari kode, supaya menambah reaksi cukup dengan mengisi data.
- Daftar akhir bahan dan reaksi disusun saat pembangunan, mengikuti aturan di bagian 7.

## 7. Aturan konten dan keselamatan (usulan)

Sandbox campur apa saja mudah berubah menjadi resep jika tidak dibatasi sejak awal, jadi aturan ini berlaku untuk semua konten:

- Web menampilkan apa yang terjadi secara visual, tidak menjadi panduan dunia nyata: tidak ada takaran presisi, suhu, atau langkah cara membuat sesuatu.
- Bahan terbatas pada bahan rumah tangga umum dan bahan laboratorium sekolah yang umum. Tidak memasukkan bahan yang menjadi prekursor utama bahan peledak, narkotika, racun, atau senjata kimia.
- Efek ledakan digambar bergaya kartun dan tidak menyiratkan cara membuat bahan peledak.
- Penjelasan sains menerangkan mengapa reaksi terjadi, bukan bagaimana mereplikasinya.

## 8. Pendekatan

Tiga pendekatan dipertimbangkan:

- **A. 2D bergaya kartun dengan mesin partikel di canvas (dipilih pemilik produk).** Ringan, lancar di HP kelas menengah ke bawah, tercepat dibuat, efek bisa dipakai ulang. Kekurangannya kesan wow ledakan tidak setinggi 3D.
- **B. 3D dengan Three.js.** Paling mengesankan tetapi berat di perangkat lemah, jauh lebih lama dibuat, dan tiap efek lebih rumit. Berisiko untuk target pengguna yang luas di HP.
- **C. Animasi CSS atau SVG dibuat tangan per reaksi.** Sederhana di awal, tetapi tidak skalabel untuk ratusan reaksi dan efeknya kurang dramatis.

Keputusan teknis turunan (usulan):

- Situs statis tanpa backend. Tidak ada server dan tidak ada akun.
- Satu halaman yang langsung bisa dipakai.
- Rendering di canvas 2D. Pemilihan pustaka (misalnya PixiJS atau canvas murni) diserahkan ke pembangun.
- Data reaksi dan bahan dalam format JSON, progres di localStorage.
- Mobile-first, target lancar di HP kelas menengah.
- Aksesibilitas: opsi mengurangi kilatan dan getar, dan menghormati pengaturan kurangi gerakan dari sistem, karena efek kilatan bisa mengganggu sebagian orang.

## 9. Ukuran keberhasilan (usulan)

- Pemain baru melihat reaksi pertamanya dalam waktu kurang dari 10 detik tanpa membaca apa pun.
- Penjelasan sains tidak pernah lebih dari 2 kalimat dan selalu muncul setelah efek visual.
- Tidak ada layar yang terasa seperti lembar kerja praktikum.
- Pengguna cenderung mencoba banyak kombinasi dalam satu sesi, dan misi membantu saat buntu.

## 10. Keputusan lanjutan dan yang masih terbuka

- **Diputuskan:** nama proyek Synthesa.
- **Diputuskan:** bahasa antarmuka Bahasa Indonesia.
- **Diputuskan:** versi awal dua bahan per campuran, hasil campuran tidak menjadi bahan baru.
- **Diputuskan:** arah visual kartun ceria. Tata letak dan palet warna rinci dirancang di tahap perancangan tampilan.
- **Masih terbuka:** suara dan efek audio.
- **Masih terbuka:** hosting dan cara rilis.

## 11. Diserahkan ke pembangun

Struktur kode, pustaka render, bentuk tepat berkas data, cara membuat sistem partikel, skema penyimpanan di browser, daftar akhir bahan dan reaksi, serta detail tampilan teknis lain yang tidak bertentangan dengan dokumen ini.
