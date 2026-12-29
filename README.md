# cagarbudaya_pws (`0142_CagarBudaya_PWS`)

Backend REST API katalog situs sejarah dan cagar budaya dengan mekanisme autentikasi ganda (**JWT Access/Refresh Token** & **API Key**) serta integrasi chatbot pemandu sejarah AI berbasis **OpenRouter** untuk project akhir mata kuliah **Pengembangan Web Service (TI503)** 2026.

* **Nama:** M. Ridho Akbar
* **NIM:** `20240140142`
* **Program Studi / Kelas:** Teknologi Informasi — Semester 5, Kelas C
* **Institusi:** Universitas Muhammadiyah Yogyakarta (UMY)
* **Repository GitHub:** <https://github.com/Akbarbtg445/0142_CagarBudaya_PWS>

---

## 🔗 Tautan Pengumpulan

* **Deployment (Vercel):** <https://0142-cagar-budaya-pws.vercel.app>
* **Swagger UI (`/api-docs`):** <https://0142-cagar-budaya-pws.vercel.app/api-docs>
* **OpenAPI Spec JSON (`/api-docs.json`):** <https://0142-cagar-budaya-pws.vercel.app/api-docs.json>
* **ERD & Use Case Diagram (Google Docs):** <https://docs.google.com/document/d/1FWDXNL3f_VVi9mfMddJSLsNgKGoMGEOZeqtsPK8uxfE/edit?usp=sharing>

---

## 🛠️ Tech Stack

* **Runtime & Framework:** Node.js, Express.js (`^5.3.0`)
* **Database & ORM:** PostgreSQL (Supabase), Sequelize (`^6.37.8`), `pg` (`^8.23.1`)
* **Autentikasi & Keamanan:** `bcrypt` (`^6.0.0`), JSON Web Token (`^9.0.3`), API Key (`x-api-key` dengan hash SHA-256)
* **Dokumentasi & AI:** OpenAPI 3.0 / Swagger UI (`src/config/swagger.js` + Swagger UI Dist CDN), OpenRouter API
* **Deployment:** Vercel (Serverless Functions)

---

## 📌 Status Pengembangan Saat Ini

Proyek telah **menyelesaikan seluruh tahap pengembangan utama (Tahap 1 s.d. Tahap 4)**, sudah **aktif di Vercel**, dan tautan dokumen perancangan (ERD & Use Case Diagram) telah dilampirkan. Saat ini tinggal menambahkan screenshot bukti pengujian endpoint.

### ✅ Sudah Dikerjakan

* \[x\] **Tahap 1:** Inisialisasi proyek Express, `.gitignore`, `package.json`, `index.js`, `vercel.json`, koneksi Sequelize (`src/config/db.js`), serta model & relasi database (`users`, `api_keys`, `wilayah`, `kategori`, `situs`, `ulasan`, `chat_logs`)
* \[x\] **Tahap 2:** Middleware autentikasi (`authJwt.js`, `roleGuard.js`, `apiKeyAuth.js`), controller, route autentikasi (`authRoutes.js`), dan CRUDS API Key (`apiKeyRoutes.js`)
* \[x\] **Tahap 3:** CRUDS master data `wilayah`, `kategori`, `situs`, `ulasan`, endpoint publik `/api/v1/*` berbasis `x-api-key`, serta integrasi Chatbot pemandu sejarah via OpenRouter (`POST /api/chat` + CRUDS `chat_logs`)
* \[x\] **Tahap 4:** Spesifikasi OpenAPI 3.0 (`src/config/swagger.js`), dokumentasi interaktif Swagger UI (`/api-docs`), penyesuaian `dialectModule: pg` pada `src/config/db.js` untuk serverless Vercel, dan deployment ke Vercel
* \[x\] **Perancangan Sistem:** Melampirkan tautan Google Docs **ERD & Use Case Diagram**

### ⏳ Finalisasi Pengumpulan

* \[ \] Menambahkan screenshot pengujian endpoint (Auth, CRUD `situs`, `x-api-key`, `POST /api/chat`, dan halaman `/api-docs`)

---

## 📡 Daftar Endpoint API

| Kelompok | Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/` | Publik | Cek status server & tautan `/api-docs` |
| **Docs** | `GET` | `/api-docs` | Publik | Dokumentasi interaktif Swagger UI |
| **Docs** | `GET` | `/api-docs.json` | Publik | Spesifikasi OpenAPI 3.0 (JSON) |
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
| **Wilayah** | `GET` | `/api/wilayah?q=` | Bearer JWT | Daftar & pencarian wilayah |
| **Wilayah** | `GET` | `/api/wilayah/:id` | Bearer JWT | Detail wilayah beserta daftar situs |
| **Wilayah** | `POST` | `/api/wilayah` | Bearer JWT (`admin`) | Menambah data wilayah |
| **Wilayah** | `PUT` | `/api/wilayah/:id` | Bearer JWT (`admin`) | Mengubah data wilayah |
| **Wilayah** | `DELETE` | `/api/wilayah/:id` | Bearer JWT (`admin`) | Menghapus wilayah (ditolak `409` jika masih punya situs) |
| **Kategori** | `GET` | `/api/kategori?q=` | Bearer JWT | Daftar & pencarian kategori peninggalan |
| **Kategori** | `GET` | `/api/kategori/:id` | Bearer JWT | Detail kategori beserta situs terkait |
| **Kategori** | `POST` | `/api/kategori` | Bearer JWT (`admin`) | Menambah data kategori |
| **Kategori** | `PUT` | `/api/kategori/:id` | Bearer JWT (`admin`) | Mengubah data kategori |
| **Kategori** | `DELETE` | `/api/kategori/:id` | Bearer JWT (`admin`) | Menghapus kategori |
| **Situs** | `GET` | `/api/situs` | Bearer JWT | Daftar & filter multi-kriteria situs (`q`, `wilayah_id`, `kategori`, `status`, `era`) |
| **Situs** | `GET` | `/api/situs/:id` | Bearer JWT | Detail situs beserta ulasan & `rata_rata_rating` |
| **Situs** | `POST` | `/api/situs` | Bearer JWT (`admin`) | Menambah data situs cagar budaya |
| **Situs** | `PUT` | `/api/situs/:id` | Bearer JWT (`admin`) | Mengubah data situs cagar budaya |
| **Situs** | `DELETE` | `/api/situs/:id` | Bearer JWT (`admin`) | Menghapus situs cagar budaya |
| **Ulasan** | `GET` | `/api/ulasan` | Bearer JWT | Daftar & filter ulasan (`q`, `situs_id`) |
| **Ulasan** | `GET` | `/api/ulasan/:id` | Bearer JWT | Detail ulasan |
| **Ulasan** | `POST` | `/api/ulasan` | Bearer JWT | Mengirim ulasan & rating situs (`1–5`) |
| **Ulasan** | `PUT` | `/api/ulasan/:id` | Bearer JWT (pemilik) | Mengubah ulasan milik sendiri |
| **Ulasan** | `DELETE` | `/api/ulasan/:id` | Bearer JWT (pemilik/`admin`) | Menghapus ulasan / moderasi admin |
| **Chatbot AI** | `POST` | `/api/chat` | Bearer JWT | Tanya jawab pemandu sejarah via OpenRouter |
| **Chatbot AI** | `GET` | `/api/chat?q=` | Bearer JWT | Daftar & pencarian riwayat chat |
| **Chatbot AI** | `GET` | `/api/chat/:id` | Bearer JWT | Detail riwayat chat |
| **Chatbot AI** | `PUT` | `/api/chat/:id` | Bearer JWT | Mengubah judul riwayat chat |
| **Chatbot AI** | `DELETE` | `/api/chat/:id` | Bearer JWT | Menghapus riwayat chat |
| **Public v1** | `GET` | `/api/v1/ping` | `x-api-key` | Uji validitas header `x-api-key` |
| **Public v1** | `GET` | `/api/v1/wilayah` | `x-api-key` | Daftar wilayah untuk klien eksternal |
| **Public v1** | `GET` | `/api/v1/wilayah/:id` | `x-api-key` | Detail wilayah untuk klien eksternal |
| **Public v1** | `GET` | `/api/v1/kategori` | `x-api-key` | Daftar kategori untuk klien eksternal |
| **Public v1** | `GET` | `/api/v1/kategori/:id` | `x-api-key` | Detail kategori untuk klien eksternal |
| **Public v1** | `GET` | `/api/v1/situs` | `x-api-key` | Daftar & filter situs untuk klien eksternal |
| **Public v1** | `GET` | `/api/v1/situs/:id` | `x-api-key` | Detail situs & rating untuk klien eksternal |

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
   
   OPENROUTER_API_KEY=isi_dengan_api_key_openrouter
   OPENROUTER_MODEL=openai/gpt-4o-mini
   ```

3. **Jalankan server pengembangan:**

   ```bash
   npm run dev
   ```

4. **Akses dokumentasi interaktif:** buka `http://localhost:3000/api-docs`

---

## 📅 Log Progress Mingguan

| Periode | Commit / Progres | Keterangan |
| :--- | :--- | :--- |
| **28 Des 2026** | Tahap 1 & Tahap 2 selesai | Setup Express/Sequelize/Supabase, model & relasi DB, autentikasi JWT (register/login/refresh/logout/me), `roleGuard`, serta CRUDS `API Key` (`x-api-key`). |
| **29 Des 2026** | Tahap 3, Tahap 4 & Dokumentasi selesai (Live di Vercel) | CRUDS `wilayah`, `kategori`, `situs`, `ulasan`, endpoint `/api/v1/*`, Chatbot OpenRouter (`/api/chat`), dokumentasi OpenAPI 3.0 & Swagger UI (`/api-docs`), fix `dialectModule: pg`, deploy produksi di Vercel, dan tautan Google Docs ERD & Use Case Diagram. |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik mata kuliah **Pengembangan Web Service — Universitas Muhammadiyah Yogyakarta (2026)**.