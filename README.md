# cagarbudaya_pws (`0142_CagarBudaya_PWS`)

Backend REST API katalog situs sejarah dan cagar budaya untuk project akhir mata kuliah **Pengembangan Web Service (TI503)** 2026.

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
* **Autentikasi & Keamanan:** `bcrypt` (`^6.0.0`), JSON Web Token (`^9.0.3`), API Key (`x-api-key`)
* **Dokumentasi & AI (direncanakan):** Swagger/OpenAPI (`swagger-jsdoc`, `swagger-ui-express`), OpenRouter API
* **Deployment (direncanakan):** Vercel

---

## 📌 Status Pengembangan Saat Ini

Proyek saat ini **sedang berjalan di Tahap 2 (sampai `authroutes.js`)**.

### ✅ Sudah Dikerjakan

* \[x\] Inisialisasi proyek Express, `.gitignore`, `package.json`, `index.js`, dan `vercel.json`
* \[x\] Pembuatan struktur folder `src/` dan koneksi database Sequelize (`src/config/db.js`)
* \[x\] Pembuatan model Sequelize (`users`, `api_keys`, `wilayah`, `kategori`, `situs`, `ulasan`, `chat_logs`) dan relasi
* \[x\] Penambahan middleware autentikasi (`authJwt.js`, `roleGuard.js`, `apiKeyAuth.js`) & controller
* \[x\] Penambahan route autentikasi (`authroutes.js`)

### ⏳ Belum Dikerjakan / Tahap Berikutnya

* \[ \] Menambahkan `src/routes/apiKeyRoutes.js` dan menyambungkan seluruh route Tahap 2 ke `src/app.js`
* \[ \] Pengujian endpoint `/api/auth/*` dan `/api/api-keys` di Postman (termasuk validasi `x-api-key`)
* \[ \] CRUDS master data `wilayah`, `kategori`, `situs`, dan `ulasan`
* \[ \] Endpoint publik `/api/v1/*` berbasis `x-api-key`
* \[ \] Integrasi Chatbot pemandu sejarah via OpenRouter (`POST /api/chat` + CRUDS `chat_logs`)
* \[ \] Dokumentasi interaktif Swagger UI (`/api-docs`)
* \[ \] Deployment ke Vercel & pengujian URL live
* \[ \] Melengkapi tautan ERD, Use Case Diagram, dan screenshot pengujian Postman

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
| **28 Des 2026** | Setup awal s.d. `authroutes.js` (22 commit) | Struktur proyek, konfigurasi Express/Sequelize/Vercel, model database, dan `authroutes.js`. |
| **Minggu berikutnya** | *Dalam progres* | Melanjutkan `apiKeyRoutes.js`, integrasi `app.js`, uji Postman, dan fitur CRUDS. |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik mata kuliah **Pengembangan Web Service — Universitas Muhammadiyah Yogyakarta (2026)**.