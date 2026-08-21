# Kendali Kerja — Prototype (Siap Dijalankan)

## Cara Menjalankan (3 Langkah)

```bash
npm install
npm run dev
```

Lalu buka `http://localhost:5173` di browser. Prototype lengkap langsung tampil — bisa langsung dicoba sebagai Owner, ganti-ganti role lewat dropdown, buat organisasi baru lewat Wizard, dst.

## Catatan Jujur Soal Pengujian

Struktur proyek ini (Vite + React + Tailwind) adalah kombinasi paling standar dan umum dipakai — hampir pasti dikenali langsung oleh developer manapun. **Tapi saya perlu transparan**: lingkungan kerja saya tidak punya akses `npm install` sungguhan ke registry publik untuk paket `vite`, jadi saya **tidak bisa menguji `npm install && npm run dev` end-to-end** di sisi saya.

Yang **sudah** saya verifikasi ketat:
- `App.jsx` (kode utama, ~11.000 baris) — dibundling dan dites berulang kali sepanjang proses pembangunan, termasuk dari `src/main.jsx` dalam struktur folder ini persis
- Seluruh alur kerja tiap role, semua tombol, semua form — diuji lewat browser otomatis puluhan kali

Yang **belum** saya verifikasi:
- `npm install` sungguhan dengan versi paket persis seperti tertulis di `package.json`

**Saran konkret**: minta developer jalankan `npm install && npm run dev` di awal pertemuan siang ini — kalau ada error versi paket (kemungkinan kecil, tapi bisa terjadi), itu biasanya tinggal disesuaikan angka versinya di `package.json`, bukan masalah besar.

## Struktur Folder

```
kendali_kerja_project/
├── index.html          — entry point HTML
├── package.json         — daftar dependensi
├── vite.config.js        — konfigurasi build tool
├── tailwind.config.js    — konfigurasi styling
├── postcss.config.js
└── src/
    ├── main.jsx          — titik masuk React
    ├── index.css         — import Tailwind + font
    └── App.jsx           — SELURUH aplikasi (dari file .jsx yang sudah diserahkan sebelumnya)
```

## Setelah Ini Bisa Jalan

Developer bisa mulai kerja sesuai fase di `Checklist_Handoff_Developer.md` — mulai dari mengganti `useState` demi `useState` dengan panggilan API sungguhan, tanpa perlu bongkar struktur file ini.
