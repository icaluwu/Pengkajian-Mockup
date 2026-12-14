# SIMRS Minimalis — Modul Pengkajian Keperawatan Gawat Darurat

Contoh implementasi **salah satu fitur SIMRS (Sistem Informasi Manajemen Rumah Sakit)** yang dibuat
secara **minimalis**: pendataan **Pengkajian Keperawatan Gawat Darurat (IGD)** mengacu pada formulir
**RSPAD Gatot Soebroto — Rev.VI/I/2020/RM-004a.2**.

Aplikasi ini dirancang untuk **dijalankan di komputer lokal (localhost)** saja. Tidak ada layanan
cloud, tidak ada akun, dan tidak ada data yang keluar dari mesin Anda — seluruh rekam medis
disimpan pada satu berkas **SQLite** di dalam folder proyek.

Dibangun dengan **Framework SvelteKit** (Svelte 5 + TypeScript) dan **SQLite** melalui
`better-sqlite3`, serta **Tailwind CSS** untuk antarmuka yang ringan dan ramah perangkat mobile.

---

## Author

| Nama | Peran |
| --- | --- |
| **Teuku Vaickal Rizki Irdian** | Author |
| **Awan Reksaditya** | Author |

---

## Fitur

- **Formulir 5 langkah (wizard)** — Primary Survey (ABCD), Pengkajian Nyeri, Secondary Survey &
  Riwayat Psikososial-Spiritual, Pengkajian Fungsi / Risiko Jatuh (skala morse) / Nutrisi (IMT
  otomatis), Masalah Keperawatan & Tujuan Terukur, sampai Rencana Keperawatan dan pengesahan.
- **Mode "Lihat Semua Bagian"** — menampilkan seluruh langkah sekaligus dalam satu halaman panjang.
- **Tombol "Isi Contoh Data"** — mengisi seluruh langkah 1–5 dengan data contoh yang konsisten, aman
  dipakai berkali-kali (tidak menumpuk centang) dan tidak menghapus isian manual Anda.
- **Peta tubuh interaktif (SVG)** untuk menandai lokasi temuan pada secondary survey.
- **Tanda tangan digital** memakai `<canvas>` (mendukung mouse maupun sentuhan jari).
- **Riwayat data** dengan pencarian berdasarkan nama, No. RM, atau diagnosa — tampil sebagai tabel di
  layar lebar dan sebagai daftar kartu di layar kecil.
- **Dokumen 3 halaman siap cetak** (`Cetak / PDF`) yang meniru tata letak formulir asli.
- **Responsif & minimalis** — tombol besar, target sentuh minimal 44px, navigasi langkah ringkas, dan
  bilah tombol yang menempel di bawah layar saat dipakai di ponsel.
- **Validasi ganda** — di sisi klien (HTML5 + Svelte) dan di sisi server (SvelteKit Form Actions).
- **Query SQL parameterized** (`better-sqlite3` prepared statements) untuk mencegah SQL Injection.

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | [SvelteKit 3](https://svelte.dev/docs/kit) + [Svelte 5 (runes)](https://svelte.dev/docs/svelte/what-are-runes) |
| Bahasa | TypeScript |
| Basis data | SQLite via [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) (mode WAL) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Build tool | Vite |
| Adapter | `@sveltejs/adapter-node` |
| Data form | SvelteKit **Form Actions** + `use:enhance` |

---

## Persyaratan

- **Node.js 20 LTS** atau lebih baru
- **npm** (sudah termasuk dalam Node.js)
- Windows, macOS, atau Linux

> `better-sqlite3` adalah modul native. Untuk Node.js versi umum, npm akan mengunduh *prebuilt binary*
> sehingga tidak perlu compiler. Bila proses instalasi gagal karena kompilasi, pasang *build tools*
> (Windows: `npm install --global windows-build-tools` atau Visual Studio Build Tools; Linux/macOS:
> `python3`, `make`, `g++`).

---

## Menjalankan di Lokal (dev-ready)

```bash
# 1. Clone repositori
git clone <url-repositori-anda>
cd maganghub-tugas-awal

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev
```

Buka **http://localhost:5173** di peramban.

Tidak ada langkah migrasi basis data yang perlu dijalankan: saat aplikasi pertama kali diakses, folder
`data/` dan berkas `data/erm_igd.sqlite` **dibuat otomatis** beserta skemanya.

### Perintah lain

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan (hot reload) di port `5173` |
| `npm run build` | Membangun aplikasi untuk produksi ke folder `build/` |
| `npm run preview` | Melihat hasil build produksi secara lokal |
| `npm run check` | Menjalankan `svelte-check` (pemeriksaan tipe & aksesibilitas) |

Menjalankan versi produksi:

```bash
npm run build
node build
```

---

## Basis Data

- Lokasi berkas: `data/erm_igd.sqlite` (+ berkas WAL `-wal` / `-shm`)
- Tabel: `pengkajian_igd`, dengan kolom JSON untuk data berulang seperti
  `secondary_body_markers`, `masalah_keperawatan`, `tujuan_terukur`, dan `rencana_keperawatan`.
- Seluruh akses data ada di [`src/lib/server/db.ts`](src/lib/server/db.ts) dan bersifat
  *synchronous* + *prepared statement*.

Folder `data/` **sengaja tidak diikutsertakan ke Git** (lihat `.gitignore`) supaya setiap orang yang
melakukan clone memulai dengan basis data kosong miliknya sendiri. Untuk mereset data, cukup hentikan
server lalu hapus folder `data/`.

---

## Logo

Logo aplikasi dibaca dari `static/logo.png` (aset resmi) dan akan otomatis jatuh ke
`static/logo.svg` bila berkas PNG belum tersedia. Untuk memakai berkas logo resmi, cukup simpan
gambar tersebut sebagai:

```
static/logo.png
```

Logo yang sama dipakai pada header aplikasi, header dokumen cetak, dan favicon peramban
(`static/favicon.svg` untuk ikon vektor).

---

## Struktur Proyek

```
.
├── src
│   ├── app.css                          # Tailwind + gaya global (chip, slider nyeri, aturan cetak)
│   ├── app.html                         # Kerangka HTML, favicon, meta viewport mobile
│   ├── lib
│   │   ├── components
│   │   │   ├── AppHeader.svelte         # Header + logo + navigasi
│   │   │   ├── PengkajianForm.svelte    # Formulir 5 langkah (wizard)
│   │   │   └── PengkajianDokumen.svelte # Tampilan dokumen 3 halaman siap cetak
│   │   ├── pengkajian-data.ts           # Daftar pilihan/opsi formulir
│   │   ├── server
│   │   │   ├── db.ts                    # Inisialisasi SQLite + CRUD
│   │   │   └── pengkajian-form.ts       # Parsing & validasi data form
│   │   └── types/pengkajian.ts          # Tipe TypeScript
│   └── routes
│       ├── +page.svelte                 # Halaman input pengkajian baru
│       ├── riwayat/                     # Daftar riwayat + pencarian
│       └── pengkajian/[id]/             # Lihat / edit / hapus / cetak satu rekam
├── static                               # Aset publik (logo.svg, favicon.svg)
└── vite.config.ts
```

---

## Catatan

- Aplikasi ini adalah **contoh/referensi pembelajaran** sebuah modul SIMRS, bukan produk yang
  terhubung ke sistem rumah sakit. Jangan dipakai untuk menyimpan data pasien sungguhan tanpa
  pengamanan tambahan (autentikasi, hak akses, enkripsi, dan audit log).
- Struktur kolom basis data mengikuti formulir `Rev.VI/I/2020/RM-004a.2` halaman 1/3 sampai 3/3.

---

© 2026 Teuku Vaickal Rizki Irdian & Awan Reksaditya.
