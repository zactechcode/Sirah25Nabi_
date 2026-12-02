# Sirah25 Nabi — Platform Edukasi Sejarah 25 Nabi & Book Slide 3D

Website edukasi interaktif sejarah 25 Nabi dan Rasul dalam Islam yang dibangun menggunakan **Vanilla HTML5, CSS3, dan JavaScript (ES6+)** tanpa ketergantungan library atau framework eksternal.

---

## ✨ Fitur Utama

1. **Header & Waktu Realtime (Masehi + Hijriah)**
   * Menampilkan jam digital realtime, tanggal Masehi berbahasa Indonesia, serta tanggal kalender Hijriah.
   * Navigasi responsif dengan tombol menu mobile (`☰`) serta tombol melayang kembali ke atas (`↑`).

2. **Book Slide 3D (Buku Digital Interaktif)**
   * Tampilan dua halaman terbuka bernuansa perkamen klasik lengkap dengan animasi balik halaman 3D (`perspective` & `rotateY`).
   * Mendukung tombol navigasi *Nabi Sebelumnya / Selanjutnya*, indikator posisi (`1/25`), tombol tutup buku, serta navigasi keyboard (`←` / `→`).

3. **Direktori & Katalog 25 Nabi**
   * Menampilkan seluruh 25 Nabi dan Rasul dengan pencarian kata kunci (nama, kaum, atau gelar), filter **★ Rasul Ulul Azmi (5)**, filter **5 Era Sejarah**, dan penghitung jumlah hasil.

4. **Quiz Interaktif 25 Nabi**
   * 10 soal pilihan ganda acak dari bank soal, dilengkapi progress bar, skor realtime, pembahasan materi di setiap soal, serta predikat hasil akhir (*Mumtaz*, *Jayyid Jiddan*, *Jayyid*).

5. **Garis Waktu 5 Era Sejarah**
   * Timeline vertikal kronologis dari Era I hingga Era V dengan tombol chip nabi interaktif untuk langsung membuka buku kisah.

6. **Pohon Silsilah Ringkas 25 Nabi**
   * Bagan alur silsilah nasab dari Nabi Adam A.S. hingga cabang Sayyidina Ismail A.S. (Nabi Muhammad S.A.W.) dan cabang Sayyidina Ishaq A.S. (Bani Israil), yang seluruh kartunya dapat diklik untuk membuka buku kisah.

---

## 📁 Struktur Berkas Proyek

```text
/Sirah25Nabi
│
├── index.html                       # Dokumen utama (HTML5 Semantik)
├── README.md                        # Ringkasan informasi dan panduan menjalankan proyek
├── prd_website_sejarah_25_nabi.md   # Dokumen PRD acuan pengembangan
└── assets/
    ├── css/
    │   └── style.css                # Styling CSS3 murni, tema manuskrip klasik, & animasi 3D
    └── js/
        ├── data.js                  # Database objek 25 Nabi dan Rasul
        └── app.js                   # Logika jam realtime, buku 3D, filter katalog, & quiz
```

---

## 🚀 Cara Menjalankan Website

Karena website ini dibangun secara murni tanpa dependensi eksternal (*Zero Dependencies*):

1. Buka folder proyek `d:\website\Sirah25Nabi` di File Explorer.
2. Klik ganda berkas **`index.html`** untuk langsung membukanya di peramban web modern (Google Chrome, Microsoft Edge, Mozilla Firefox, dll).
3. Anda juga dapat menjalankannya menggunakan ekstensi **Live Server** di VS Code.
