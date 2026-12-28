# cagarbudaya_pws (`0142_CagarBudaya_PWS`)

Backend REST API katalog situs sejarah dan cagar budaya dengan mekanisme autentikasi ganda (**JWT Access/Refresh Token** & **API Key**) untuk project akhir mata kuliah **Pengembangan Web Service (TI503)** 2026.

* **Nama:** M. Ridho Akbar
* **NIM:** `20240140142`
* **Program Studi / Kelas:** Teknologi Informasi — Semester 5, Kelas C
* **Institusi:** Universitas Muhammadiyah Yogyakarta (UMY)
* **Repository GitHub:** <https://github.com/Akbarbtg445/0142_CagarBudaya_PWS>

---

## 🔗 Tautan Pengumpulan

* **Deployment (Vercel):** *Belum di-deploy (tahap pengembangan lokal)*
* **Swagger UI (`/api-docs`):** *Belum diimplementasikan*
* **Entity Relationship Diagram (ERD) — Google Docs:** *Akan ditambahkan*
* **Use Case Diagram — Google Docs:** *Akan ditambahkan*

---

## 🛠️ Tech Stack

* **Runtime & Framework:** Node.js, Express.js (`^5.3.0`)
* **Database & ORM:** PostgreSQL (Supabase), Sequelize (`^6.37.8`), `pg` (`^8.23.1`)
* **Autentikasi & Keamanan:** `bcrypt` (`^6.0.0`), JSON Web Token (`^9.0.3`), API Key (`x-api-key` dengan hash SHA-256)
* **Dokumentasi & AI *(direncanakan)*:** Swagger/OpenAPI (`swagger-jsdoc`, `swagger-ui-express`), OpenRouter API
* **Deployment *(direncanakan)*:** Vercel

---

## 📌 Status Pengembangan Saat Ini

Proyek saat ini telah **menyelesaikan Tahap 1 & Tahap 2 (Autentikasi JWT, Role Guard, dan CRUDS API Key)**. Tahap 3 (CRUDS Master Data & Chatbot OpenRouter) dan Tahap 4 (Swagger & Deployment Vercel) belum dikerjakan.

### ✅ Sudah Dikerjakan (Tahap 1 & Tahap 2)

* \[x\] Inisialisasi proyek Express, `.gitignore`, `package.json`, `index.js`, dan `vercel.json`
* \[x\] Pembuatan struktur folder `src/` dan koneksi database Sequelize (`src/config/db.js`)
* \[x\] Pembuatan model Sequelize (`users`, `api_keys`, `wilayah`, `kategori`, `situs`, `ulasan`, `chat_logs`) dan relasi
* \[x\] Penambahan middleware autentikasi (`authJwt.js`, `roleGuard.js`, `apiKeyAuth.js`) & controller
* \[x\] Penambahan route autentikasi (`authroutes.js`) & route API Key (`apiKeyRoutes.js`)
* \[x\] Integrasi route Tahap 2 ke `src/app.js` (termasuk route uji `/api/v1/ping` dengan `x-api-key`)

### ⏳ Belum Dikerjakan / Tahap Berikutnya (Tahap 3 & Tahap 4)

* \[ \] CRUDS master data `wilayah`, `kategori`, `situs`, dan `ulasan`
* \[ \] Endpoint publik `/api/v1/*` berbasis `x-api-key`
* \[ \] Integrasi Chatbot pemandu sejarah via OpenRouter (`POST /api/chat` + CRUDS `chat_logs`)
* \[ \] Skrip seed data awal cagar budaya (`src/seed.js`)
* \[ \] Dokumentasi interaktif Swagger UI (`/api-docs`)
* \[ \] Deployment ke Vercel & pengujian URL live
* \[ \] Melengkapi tautan ERD, Use Case Diagram, dan screenshot pengujian Postman

---

## 📡 Endpoint Tersedia Saat Ini (Tahap 2)

| Kelompok | Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Publik | Registrasi akun baru (`role` default `user`) |
| **Auth** | `POST` | `/api/auth/login` | Publik | Login dan penerbitan Access & Refresh Token |
| **Auth** | `POST` | `/api/auth/refresh` | Publik | Memperbarui Access Token via Refresh Token |
| **Auth** | `POST` | `/api/auth/logout` | Bearer JWT | Mencabut Refresh Token aktif |
| **Auth** | `GET` | `/api/auth/me` | Bearer JWT | Melihat profil pengguna yang sedang login |
| **API Key** | `POST` | `/api/api-keys` | Bearer JWT | Membuat API Key baru (raw key tampil sekali) |
| **API Key** | `GET` | `/api/api-keys?q=` | Bearer JWT | Daftar & pencarian API Key milik pengguna |
| **API Key** | `GET` | `/api/api-keys/:id` | Bearer JWT | Detail API Key |
| **API Key** | `PUT` | `/api/api-keys/:id` | Bearer JWT | Mengubah label atau status aktif (`is_active`) |
| **API Key** | `DELETE` | `/api/api-keys/:id` | Bearer JWT | Menghapus / mencabut API Key |
| **Uji Key** | `GET` | `/api/v1/ping` | `x-api-key` | Uji validitas header `x-api-key` |

---

## 🚀 Cara Menjalankan di Lokal

1. **Clone repository & install dependensi:**

   ```bash
   git clone https://github.com/Akbarbtg445/0142_CagarBudaya_PWS.git
   cd 0142_CagarBudaya_PWS
   npm install
   ```

2. **Konfigurasi file `.env`** di root folder:

   ```env
   PORT=3000
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/postgres
   DB_SSL=true
   
   JWT_SECRET=isi_dengan_secret_acak
   JWT_REFRESH_SECRET=isi_dengan_refresh_secret_berbeda
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   
   OPENROUTER_API_KEY=isi_saat_masuk_tahap_chatbot
   OPENROUTER_MODEL=openai/gpt-4o-mini
   ```

3. **Jalankan server pengembangan:**

   ```bash
   npm run dev
   ```

---

## 📅 Log Progress Mingguan

| Periode | Commit / Progres | Keterangan |
| :--- | :--- | :--- |
| **28 Des 2026** | Tahap 1 & Tahap 2 selesai | Setup Express/Sequelize/Supabase, model & relasi DB, autentikasi JWT (register/login/refresh/logout/me), `roleGuard`, serta CRUDS `API Key` (`x-api-key`) dan uji `/api/v1/ping`. |
| **Minggu berikutnya** | *Belum dimulai* | Melanjutkan Tahap 3: CRUDS `wilayah`, `kategori`, `situs`, `ulasan`, endpoint `/api/v1/*`, dan Chatbot OpenRouter. |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik mata kuliah **Pengembangan Web Service — Universitas Muhammadiyah Yogyakarta (2026)**.