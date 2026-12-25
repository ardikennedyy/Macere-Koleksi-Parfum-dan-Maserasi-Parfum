# Maceré — Design Document

**Date:** 2026-12-25  
**Language:** Indonesian (UI & copy)  
**Target Workspace:** `c:\PROJECT ARDI 2`

---

## 1. Intent & The Why

Pengguna ingin membangun **Maceré**, sebuah aplikasi web pencatat koleksi parfum pribadi dan pelacak proses maserasi (*maceration tracker*) berbahasa Indonesia dengan estetika *warm luxury editorial* yang mirip persis dengan 4 gambar referensi yang diberikan.

Masalah yang diselesaikan:
- Kolektor parfum sering kesulitan memantau parfum mana yang masih dalam proses maserasi (pematangan aroma setelah semprotan pertama) dan mana yang sudah siap pakai.
- Pengguna ingin mencatat perkembangan aroma dari waktu ke waktu (*maceration log*), menyimpan piramida aroma & performa tiap botol, serta mendapat rekomendasi harian (*Scent of the Day*) dan ide *layering* dari koleksi mereka sendiri.
- Data harus tersinkronisasi secara **real-time** di cloud dengan sistem **Login** agar setiap pengguna memiliki koleksi pribadinya masing-masing, serta tersedia **Master Katalog Parfum** yang benar-benar lengkap lintas kawasan (Timur Tengah, Eropa Niche & Designer, Indonesia lokal, dan lainnya) sehingga menambah parfum terasa cepat dan akurat.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- Tampilan visual dan tata letak sangat setia pada 4 referensi desain (**Koleksi**, **Tracker Maserasi**, **Detail Parfum**, **Rekomendasi & Layering**): latar krem hangat (`#FAF8F5`), kartu putih bersih dengan border halus (`#EAE4DC`), aksen terakota/amber (`#A64B17`), tipografi serif editorial untuk judul dan sans-serif bersih untuk teks isi.
- Autentikasi pengguna nyata menggunakan **Firebase Auth** (Email/Password dan Google Sign-In) dengan halaman Login/Register bertema senada.
- Sinkronisasi koleksi, progres maserasi, dan log secara **real-time** menggunakan **Firebase Firestore** (`onSnapshot`).
- **Master Katalog Parfum** di Firestore yang sudah di-*seed* dengan ratusan parfum nyata lintas kategori: **Timur Tengah**, **Eropa (Niche & Designer)**, **Indonesia (Lokal)**, serta **Amerika/Asia lainnya**, lengkap dengan *top/middle/base notes*, keluarga aroma, konsentrasi, performa, dan momen pemakaian. Pengguna juga dapat menambahkan parfum kustom baru kapan saja.
- Semua interaksi berjalan nyata: tambah parfum (pilih dari katalog atau input manual), edit detail/ulasan pribadi, catat log maserasi baru, filter & pencarian instan, perhitungan otomatis hari maserasi & persentase progres, serta rekomendasi *Scent of the Day* + *Pilih Acak* + *Ide Layering*.

### Non-Goals
- Marketplace/e-commerce jual beli parfum atau fitur keranjang belanja.
- Fitur sosial publik (feed publik, komentar antar pengguna, follow/unfollow).
- Scraping langsung ke situs pihak ketiga (seperti Fragrantica) di sisi client.

### Anti-Goals
- Tampilan yang terasa seperti dashboard admin generik (warna biru/abu dingin, tabel kaku, terlalu banyak tombol kecil).
- Aplikasi yang langsung *blank/crash* tanpa penjelasan saat kredensial Firebase di `.env.local` belum diisi.
- Data dummy yang terputus antar halaman (misalnya parfum yang ditambahkan di halaman Koleksi tidak muncul di Tracker Maserasi atau Rekomendasi).

---

## 3. Constraints

- **Stack pilihan pengguna:** Vite + React + Firebase (Firestore Realtime + Firebase Auth).
- **Kredensial Firebase:** Karena Firebase project dibuat langsung oleh pengguna di Firebase Console, aplikasi harus membaca konfigurasi dari variabel lingkungan `VITE_FIREBASE_*` (`.env.local`), disertai panduan setup singkat (`README.md`) dan layar informasi yang ramah jika `.env.local` belum diisi.
- **Keamanan data:** Firestore Security Rules harus membatasi data koleksi dan log agar hanya bisa dibaca/ditulis oleh pemilik akun (`request.auth.uid == userId`).
- **Kualitas visual foto botol:** Semua kartu parfum harus memiliki visual botol bergaya editorial di atas alas batu/travertine yang konsisten seperti referensi, bukan placeholder kotak abu-abu atau gambar rusak.

---

## 4. Approaches Considered

### Approach 1: Next.js (App Router) + Firebase (Firestore Realtime + Auth)
- **Gambaran:** Full-stack framework dengan SSR/App Router, Tailwind CSS, dan Firebase.
- **Trade-off:** Bagus untuk SEO katalog publik dan deployment Vercel, tetapi lebih berat dan kompleks untuk aplikasi koleksi pribadi yang sebagian besar berada di balik login.

### Approach 2: Vite + React (SPA) + Firebase (Firestore Realtime + Auth) — **DIPILIH**
- **Gambaran:** Single Page Application ringan dengan Vite, React, TypeScript, Tailwind CSS, React Router, serta Firebase Auth + Cloud Firestore (`onSnapshot`).
- **Trade-off:** Tidak ada SSR untuk SEO publik, namun jauh lebih cepat, sederhana strukturnya, sangat responsif untuk interaksi real-time di balik login, dan bebas dari batas 2 project aktif Supabase Free.
- **Alasan dipilih:** Dipilih langsung oleh pengguna ("YANG NOMER 2 SAJA") setelah mempertimbangkan kenyamanan Firebase dan kebutuhan login.

### Approach 3: Next.js + Supabase
- **Gambaran:** Postgres + Supabase Auth + Supabase Realtime.
- **Trade-off:** Bisa di-provision otomatis dari workspace, namun terkendala batas 2 project aktif di akun Supabase Free pengguna saat ini (`warung-betawi-arka` dan `sona-music`).

---

## 5. Architecture & Detailed Design

### 5.1. Visual Design System *(Developer Call — grounded in uploaded mockups)*
- **Palet Warna:**
  - Latar halaman: `#FAF8F5` (warm alabaster)
  - Permukaan kartu: `#FFFFFF` dengan border `#EAE5DD`
  - Permukaan sekunder / kotak catatan / chip: `#F5F2EC`
  - Teks utama: `#1E1B18` (espresso charcoal)
  - Teks sekunder / muted: `#6E665E`
  - Aksen primer (CTA, progress bar, tab aktif, label kecil): `#A84A14` (warm terracotta/burnt amber), hover `#8E3D0F`
  - Badge *Siap Pakai*: latar `#E6F5EC`, teks `#1F7A4C`
  - Badge *Maserasi*: latar `#FDF3E3`, teks `#B85D19`
  - Pil filter aktif: latar `#1E1B18`, teks `#FFFFFF` (di Koleksi & Tracker) atau `#A84A14` (di Rekomendasi)
- **Tipografi:**
  - Heading & Logo `Maceré`: **Playfair Display** (Google Fonts)
  - Body, label, badge, navigasi: **Plus Jakarta Sans** / **Inter** (Google Fonts)
- **Visual Botol Parfum:**
  - Kita sediakan set gambar botol parfum studio bergaya editorial (di atas batu travertine hangat, pencahayaan alami) di `public/images/bottles/` yang dikelompokkan berdasarkan warna cairan/karakter aroma (amber gelap, emas hangat, bening segar, smoky woody, dll.) sebagai visual default yang langsung seragam dan mewah, plus dukungan input URL gambar kustom per botol.

### 5.2. Navigasi & Autentikasi
- **Top Navigation Bar** (muncul di semua halaman setelah login):
  - Kiri: Logo serif `Maceré`
  - Tengah: 4 tautan navigasi dengan indikator garis bawah terakota untuk halaman aktif: `Koleksi`, `Tracker Maserasi`, `Detail Parfum`, `Rekomendasi & Layering`
  - Kanan: Tombol `+ Tambah Parfum` + menu profil ringkas (avatar/inisial user + tombol Keluar).
- **Halaman Login / Daftar (`/login`)**:
  - Layout editorial 2-kolom (visual botol parfum hangat di kiri, form masuk/daftar minimalis di kanan) menggunakan Firebase Auth:
    - Login & Register dengan **Email & Password**
    - Tombol **Masuk dengan Google** (`GoogleAuthProvider`)
  - Saat pengguna baru pertama kali mendaftar, sistem dapat menawarkan tombol opsional *"Isi 4 Parfum Contoh"* atau langsung memulai koleksi kosong agar langsung bisa merasakan semua halaman.

### 5.3. Halaman 1: Koleksi (`/`)
- Header: eyebrow `RUANG PENYIMPANAN PRIBADI`, judul `Selamat Datang Kembali, Koleksi Anda`, kotak pencarian (`Cari parfum, brand, atau aroma...`), dan tombol `+ Tambah Parfum`.
- Baris filter pil: `Semua`, `Siap Pakai`, `Maserasi`, `Fresh`, `Sweet`, `Woody` (ditambah filter opsional asal kawasan saat mencari atau di modal katalog: `Timur Tengah`, `Eropa`, `Indonesia`, `Lainnya`).
- Grid 2 kolom (responsif 1 kolom di mobile) kartu parfum:
  - Foto botol persegi berbingkai sudut membulat di kiri
  - Brand (uppercase tracking lebar), judul serif, info ukuran & batch (`100 ml • Batch #24A09`)
  - Badge kanan atas: `Siap Pakai` atau `Maserasi • Hari 14/30`
  - Footer kartu: chip aroma (`Woody • Amber`) di kiri, status (`Matang sempurna` / `16 hari tersisa`) di kanan.
  - Klik kartu membuka halaman **Detail Parfum** (`/parfum/:id`).

### 5.4. Halaman 2: Tracker Maserasi (`/tracker`)
- Header: eyebrow `JURNAL PEMATANGAN`, judul `Tracker Maserasi`, subjudul `Pantau proses pematangan aroma koleksi parfum Anda`, dan kartu ringkasan kanan (`X Parfum Sedang Dimaserasi` / `Y botol siap digunakan`).
- Filter tab: `Semua (N)`, `Sedang Dimaserasi (N)`, `Siap Pakai (N)` + label kanan `Diurutkan berdasarkan sisa waktu terdekat`.
- Daftar kartu horizontal penuh:
  - Foto botol, brand, judul + batch, badge sisa hari (`16 hari lagi` atau `✓ Siap Pakai`).
  - Baris progres: `Progres Maserasi (47%)` di kiri, `Hari ke-14 dari 30` di kanan, serta progress bar berwarna terakota.
  - Meta tanggal: `Mulai: 12 Okt 2024` & `Target: 30 hari`.
  - Kotak `Catatan terbaru: ...` di bagian bawah kartu.
  - Progres dan sisa hari dihitung otomatis secara dinamis dari `macerationStartDate` dan `macerationTargetDays` terhadap tanggal hari ini (dan status otomatis dianggap siap pakai bila mencapai 100% atau ditandai selesai manual).
  - Klik kartu membuka Detail Parfum, atau tombol cepat untuk menambah catatan log.

### 5.5. Halaman 3: Detail Parfum (`/parfum/:id` dan `/detail`)
- Jika pengguna mengklik menu `Detail Parfum` di navbar tanpa memilih botol dulu, otomatis menampilkan botol terakhir yang dilihat atau botol pertama di koleksi.
- Sub-header: tautan `← Kembali ke Koleksi` di kiri, kode batch (`BATCH #MA-2409B`) di kanan, plus tombol aksi Edit / Hapus parfum.
- Layout 2 kolom asimetris (kiri ~36%, kanan ~64%):
  - **Kolom Kiri (Kartu Botol):** badge status (`• SIAP PAKAI` / `• MASERASI`), volume (`100 ml`), foto besar vertikal, brand, nama parfum, pil konsentrasi & volume (`Extrait de Parfum`, `100 ml`), serta baris bawah `USIA MASERASI` (`48 Hari`) & `DIBUKA SEJAK` (`12 Jan 2025`).
  - **Kolom Kanan:**
    1. **Piramida Aroma:** Top Notes (`0 - 15 menit`), Middle Notes (`15 menit - 3 jam`), Base Notes (`3 - 12+ jam`) dalam bentuk pil chip.
    2. **Performa Aroma** & **Momen & Suasana** berdampingan:
       - Performa: bar `Ketahanan (Longevity)` (mis. `9 / 10 (10–12 Jam)`) dan `Jejak Aroma (Sillage)` (mis. `7 / 10 (Moderat – Kuat)`).
       - Momen & Suasana: 4 kotak status (`Siang`, `Malam`, `Indoor`, `Outdoor`) dengan sorotan warna hangat untuk yang cocok.
    3. **Ulasan Pribadi & Log Maserasi:** tombol `+ Catat Log Baru`, kutipan ulasan pribadi (bisa diedit inline/modal), dan daftar kronologis log (`Hari ke-48 — Matang Sempurna`, tanggal, deskripsi).

### 5.6. Halaman 4: Rekomendasi & Layering (`/rekomendasi`)
- Header: eyebrow `KURASI HARIAN`, judul `Rekomendasi & Layering`, deskripsi singkat di kanan.
- Kartu utama **SCENT OF THE DAY — Pilihan Aroma Hari Ini**:
  - Pilihan cuaca/suasana: `Panas`, `Hujan`, `Hangout`, `Formal`.
  - Menampilkan 1 parfum dari koleksi siap pakai pengguna yang paling cocok dengan suasana terpilih (lengkap dengan brand, nama, deskripsi aroma, pil notes, dan foto besar di kanan). Jika koleksi siap pakai belum ada yang cocok, memberi rekomendasi dari Master Katalog dengan penanda khusus.
  - Tombol `Pilih Acak` + teks `Dari X botol siap pakai di koleksi Anda`.
- Seksi **EKSPLORASI AROMA — Ide Layering**:
  - Grid 3 kolom kartu pasangan (`MALAM & ELEGAN`, `SEGAR & BERSIH`, `HANGAT & BEREMPAH`), masing-masing berisi sub-kartu `BASE` dan `TOPPER` berdampingan (foto, brand, nama parfum) serta deskripsi karakter perpaduannya.
  - Memprioritaskan pasangan dari koleksi pengguna sendiri; bila koleksi masih sedikit, melengkapi dengan pasangan terkurasi dari Master Katalog agar seksi ini selalu kaya dan inspiratif.

### 5.7. Modal `+ Tambah Parfum` & Master Katalog Parfum
- Saat klik `+ Tambah Parfum`, muncul modal bersih bertema Maceré dengan 2 mode:
  1. **Cari dari Master Katalog** (default):
     - Pencarian real-time + filter kawasan (**Semua**, **Timur Tengah**, **Eropa**, **Indonesia**, **Lainnya**).
     - Memilih satu parfum langsung mengisi otomatis: Brand, Nama, Kawasan, Konsentrasi, Keluarga Aroma, Top/Middle/Base Notes, Longevity, Sillage, Momen/Cuaca, Deskripsi, dan Gambar.
     - Pengguna tinggal melengkapi detail botol miliknya: Volume (ml), Kode Batch, Status (`Siap Pakai` / `Sedang Maserasi`), Tanggal Mulai/Buka, Target Hari Maserasi (mis. 14, 30, 45, 60 hari), dan catatan awal.
  2. **Input Parfum Baru (Kustom)**:
     - Untuk parfum rilisan baru atau indie yang belum ada di katalog.
     - Opsi centang *"Simpan juga ke Master Katalog bersama"* agar pengguna lain / penambahan berikutnya bisa langsung menemukannya.
- **Cakupan Master Katalog Awal (Seed Data):**
  - Minimal **120+ parfum nyata** yang terkurasi akurat mencakup:
    - **Timur Tengah (~35+ parfum):** Lattafa (Khamrah, Asad, Yara, Bade'e Al Oud Oud for Glory, Fakhar, Nebras, Maahir Legacy, Eclaire), Armaf (Club de Nuit Intense Man, Sillage, Untold), Afnan (9PM, Supremacy Not Only Intense, Turathi Blue), Rasasi (Hawas, La Yuqawam), Amouage (Reflection Man, Interlude Man, Guidance), Al Haramain (Detour Noir, Amber Oud Gold), Swiss Arabian (Shaghaf Oud), Nishane (Hacivat, Ani).
    - **Eropa — Niche & Designer (~50+ parfum):** Le Labo (Santal 33, Another 13, Thé Noir 29), Maison Francis Kurkdjian (Grand Soir, Baccarat Rouge 540, Aqua Universalis Forte, Gentle Fluidity Silver), Byredo (Bal d'Afrique, Blanche, Gypsy Water, Mojave Ghost), Diptyque (Tam Dao, Eau Duelle, Orphéon, Fleur de Peau), Maison Margiela (By the Fireplace, Jazz Club, Lazy Sunday Morning), Xerjoff (Naxos 1861, Erba Pura, Torino21), Creed (Aventus, Green Irish Tweed, Silver Mountain Water), Tom Ford (Oud Wood, Tobacco Vanille, Lost Cherry, Ombré Leather), Jo Malone (Wood Sage & Sea Salt, English Pear & Freesia), Parfums de Marly (Layton, Althaïr, Delina), Dior (Sauvage Elixir, Dior Homme Intense), Chanel (Bleu de Chanel, Coco Mademoiselle), YSL (Y EDP, Libre Intense, Babycat), Giorgio Armani (Acqua di Giò Parfum, Stronger With You Intensely), Jean Paul Gaultier (Le Male Elixir), Initio (Side Effect).
    - **Indonesia — Brand Lokal (~35+ parfum):** HMNS (Orgasm, Alpha, Farhampton, Darker Shade of Orgasm, Unpatched, Essence of the Sun, Untitled Humans), Mykonos (California Club, Matcha Latte, Sansa, Moroccan Vanilla, Slow Living, Aphrodite, Utopia), Saff & Co. (S.O.T.B, Ostara, Loui, Cascavel, Ilios, Solaris, Omnia), Alchemist (Powder Room, Got My Mojo Back, Pink Laundry, Home Garden, Out West), Project 1945 (Sunda Kelapa, Princess of Java, Waters of Maluku, Fields of Ubud, Bambu Runcing), Onix (Fwb, Mexicola, Senoparty, Jack), Kahf (Humbling Forest, Revered Oud, Saffron Oud), Mine. Perfumery (Ethereal, Narcissus), Hint (Resonate, Epitome), Oullu (Zephyr, Arcana).
    - **Amerika & Asia Lainnya (~10+ parfum):** Glossier You, DedCool Milk, DS & Durga Debaser, Kilian Angels' Share, Issey Miyake L'Eau d'Issey, Kenzo Homme, J-Scent Roasted Green Tea.
  - Master Katalog tersimpan di Firestore (`perfume_catalog`) dan otomatis di-*seed* satu kali jika koleksi katalog masih kosong (atau via tombol sinkronisasi admin/script), serta tetap memiliki *fallback* katalog lokal bawaan saat pencarian instan agar super responsif.

---

## 6. Firestore Data Model & Security Rules

### Collections
1. **`perfume_catalog/{catalogId}`** (Global Master Katalog)
   - `brand`, `name`, `region` (`Timur Tengah` | `Eropa` | `Indonesia` | `Lainnya`), `country`, `concentration`, `aromaFamily` (`Fresh` | `Sweet` | `Woody` | `Oriental` | `Floral`), `aromaTags` (string[]), `topNotes` (string[]), `middleNotes` (string[]), `baseNotes` (string[]), `longevityScore` (1–10), `longevityLabel`, `sillageScore` (1–10), `sillageLabel`, `moments` (`{ siang, malam, indoor, outdoor }`), `weatherTags` (`Panas` | `Hujan` | `Hangout` | `Formal`[]), `description`, `imageUrl`, `createdBy`, `createdAt`.
2. **`users/{uid}/collection/{itemId}`** (Koleksi Pribadi Pengguna — Real-time `onSnapshot`)
   - Menyalin metadata inti dari katalog (agar tahan perubahan & cepat dirender) ditambah field personal: `catalogId`, `volumeMl`, `batchCode`, `status` (`siap_pakai` | `maserasi`), `macerationStartDate` (ISO date), `macerationTargetDays` (number), `personalReview` (string), `latestLogNote` (string), `latestLogDate` (string), `createdAt`, `updatedAt`.
3. **`users/{uid}/collection/{itemId}/logs/{logId}`** (Riwayat Log Maserasi — Real-time `onSnapshot`)
   - `dayNumber` (number), `title` (string, mis. "Fase Penyatuan"), `note` (string), `loggedAt` (ISO date), `createdAt`.

### Security Rules (`firestore.rules`)
- `perfume_catalog`: `allow read: if request.auth != null;` dan `allow create: if request.auth != null;` (mencegah modifikasi/hapus sembarangan oleh user lain).
- `users/{uid}/{document=**}`: `allow read, write: if request.auth != null && request.auth.uid == uid;`.

---

## 7. What's Left to the Builder

- Pemilihan struktur folder internal React (`src/components`, `src/pages`, `src/hooks`, `src/lib`, `src/data`), custom hooks untuk `onSnapshot`, serta library ikon (`lucide-react`).
- Detail implementasi animasi transisi halus, state loading skeleton, toast notifikasi, dan validasi form.
- Generasi aset gambar studio botol parfum untuk `public/images/bottles/` yang seragam dengan nuansa warna referensi.
- Penulisan file `firestore.rules`, `.env.example`, dan panduan setup Firebase di `README.md`.
