# Maceré — Arsip Koleksi Parfum & Tracker Maserasi

Personal perfume collection archive, real-time maceration tracker, scent layering & head-to-head comparison studio, and community fragrance marketplace built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Firebase**.

**Live Demo:** https://macere-107b6.web.app

## Fitur Utama

- **Master Katalog 177+ Parfum Nyata** — Lintas kawasan (Eropa, Timur Tengah, Indonesia termasuk 53 varian Mykonos, dan Lainnya) lengkap dengan foto botol asli, piramida *Top / Middle / Base Notes*, estimasi ketahanan, dan *sillage*.
- **Tracker Maserasi Real-Time** — Hitung mundur otomatis hari pematangan, estimasi tanggal siap pakai, panduan perawatan per fase (*Oksigenasi*, *Penyatuan*, *Pendalaman*), serta log perkembangan aroma.
- **Wawasan Lemari Parfum & Scent Calendar** — Komposisi keluarga aroma, estimasi sisa cairan (ml), nilai koleksi, rating pribadi 1–5 bintang, dan kalender riwayat pemakaian harian.
- **Studio Rekomendasi, Layering & Bandingkan 2 Parfum** — *Scent of the Day* berdasarkan suasana, *Custom Layering Builder*, dan perbandingan *head-to-head* antar dua parfum.
- **Bursa Parfum Komunitas** — Jual-beli botol Baru/BNIB, Preloved, dan Decant dengan upload foto asli botol, urutan harga, detail iklan, dan checkout langsung via WhatsApp.
- **Rak Koleksi Publik & Ulasan Komunitas** — Tautan rak koleksi publik (`/kolektor/:uid`) yang dapat dibagikan tanpa login, serta ulasan dan rating komunitas secara *real-time*.

## Tech Stack

- **Frontend:** Vite 6, React 19, TypeScript, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend & Hosting:** Firebase Authentication (Email/Password + Google), Cloud Firestore (Real-Time `onSnapshot` + hardened `firestore.rules`), Firebase Hosting
- **Testing:** Vitest

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env.local
# Isi konfigurasi Firebase pada .env.local
npm run dev
```

## Pengujian & Build

```bash
npm test
npm run build
```
