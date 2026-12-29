const idParam = (desc = 'ID resource') => ({
  name: 'id',
  in: 'path',
  required: true,
  description: desc,
  schema: { type: 'integer', example: 1 },
});

const qParam = {
  name: 'q',
  in: 'query',
  required: false,
  description: 'Kata kunci pencarian',
  schema: { type: 'string' },
};

const jsonBody = (schema, example) => ({
  required: true,
  content: {
    'application/json': {
      schema,
      ...(example ? { example } : {}),
    },
  },
});

const situsFilters = [
  qParam,
  { name: 'wilayah_id', in: 'query', schema: { type: 'integer' }, description: 'Filter berdasarkan ID wilayah' },
  { name: 'kategori', in: 'query', schema: { type: 'string' }, description: 'Filter nama kategori (contoh: Candi)' },
  {
    name: 'status',
    in: 'query',
    schema: { type: 'string', enum: ['terawat', 'pemugaran', 'terancam', 'belum_terdata'] },
    description: 'Filter status pelestarian',
  },
  { name: 'era', in: 'query', schema: { type: 'string' }, description: 'Filter era kerajaan' },
];

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'cagarbudaya_pws API',
    version: '1.0.0',
    description:
      'REST API katalog situs sejarah dan cagar budaya dengan autentikasi ganda (JWT Access/Refresh Token & API Key `x-api-key`) serta integrasi chatbot pemandu sejarah AI berbasis OpenRouter.',
  },
  servers: [
    { url: '/', description: 'Server aktif (otomatis menyesuaikan localhost / Vercel)' },
  ],
  tags: [
    { name: 'Health', description: 'Status server' },
    { name: 'Auth', description: 'Registrasi, login, refresh token, logout, dan profil' },
    { name: 'API Keys', description: 'CRUDS manajemen x-api-key (JWT)' },
    { name: 'Wilayah', description: 'CRUDS master data wilayah (tulis khusus admin)' },
    { name: 'Kategori', description: 'CRUDS master data kategori peninggalan (tulis khusus admin)' },
    { name: 'Situs', description: 'CRUDS katalog situs cagar budaya (tulis khusus admin)' },
    { name: 'Ulasan', description: 'CRUDS ulasan situs dan moderasi admin' },
    { name: 'Chatbot AI', description: 'Tanya jawab sejarah via OpenRouter & CRUDS chat_logs' },
    { name: 'Public API (v1)', description: 'Konsumsi data eksternal berbasis header x-api-key' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan access_token dari POST /api/auth/login (tanpa menulis kata "Bearer").',
      },
      apiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'Masukkan raw api_key (awalan cb_...) dari POST /api/api-keys.',
      },
    },
    schemas: {
      SitusInput: {
        type: 'object',
        required: ['wilayah_id', 'nama'],
        properties: {
          wilayah_id: { type: 'integer', example: 1 },
          nama: { type: 'string', example: 'Prasasti Banjaran' },
          era_kerajaan: { type: 'string', nullable: true, example: 'Mataram Kuno' },
          abad: { type: 'string', nullable: true, example: 'Abad ke-9 M' },
          deskripsi: { type: 'string', nullable: true, example: 'Prasasti peninggalan di wilayah Batang.' },
          alamat: { type: 'string', nullable: true },
          latitude: { type: 'number', nullable: true },
          longitude: { type: 'number', nullable: true },
          status_pelestarian: {
            type: 'string',
            enum: ['terawat', 'pemugaran', 'terancam', 'belum_terdata'],
            default: 'terawat',
          },
          foto_url: { type: 'string', nullable: true },
          kategori_ids: { type: 'array', items: { type: 'integer' }, example: [1] },
        },
      },
    },
  },
  paths: {
    '/': {
      get: {
        tags: ['Health'],
        summary: 'Cek status server',
        responses: { 200: { description: 'Server aktif' } },
      },
    },
    // --- AUTH ---
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi akun baru (role dipaksa user)',
        requestBody: jsonBody({
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 },
          },
        }, { username: 'budi', email: 'budi@example.com', password: 'password123' }),
        responses: {
          201: { description: 'Registrasi berhasil' },
          400: { description: 'Input tidak valid' },
          409: { description: 'Email sudah terdaftar' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan dapatkan access_token + refresh_token',
        requestBody: jsonBody({
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        }, { email: 'budi@example.com', password: 'password123' }),
        responses: {
          200: { description: 'Login berhasil' },
          401: { description: 'Email atau password salah' },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Perbarui access_token dengan refresh_token',
        requestBody: jsonBody({
          type: 'object',
          required: ['refresh_token'],
          properties: { refresh_token: { type: 'string' } },
        }),
        responses: {
          200: { description: 'Access token baru diterbitkan' },
          401: { description: 'Refresh token tidak valid/nonaktif' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout & cabut refresh token',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Logout berhasil' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Profil pengguna saat ini',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Data profil' }, 401: { description: 'Unauthorized' } },
      },
    },
    // --- API KEYS ---
    '/api/api-keys': {
      post: {
        tags: ['API Keys'],
        summary: 'Buat API Key baru (raw key hanya tampil sekali)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['label'],
          properties: { label: { type: 'string', maxLength: 80 } },
        }, { label: 'Klien Wisata Batang' }),
        responses: { 201: { description: 'API Key dibuat' } },
      },
      get: {
        tags: ['API Keys'],
        summary: 'Daftar & pencarian API Key milik user',
        security: [{ bearerAuth: [] }],
        parameters: [qParam],
        responses: { 200: { description: 'Daftar API Key' } },
      },
    },
    '/api/api-keys/{id}': {
      get: {
        tags: ['API Keys'],
        summary: 'Detail API Key',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID API Key')],
        responses: { 200: { description: 'Detail ditemukan' }, 404: { description: 'Tidak ditemukan' } },
      },
      put: {
        tags: ['API Keys'],
        summary: 'Ubah label atau status aktif API Key',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID API Key')],
        requestBody: jsonBody({
          type: 'object',
          properties: {
            label: { type: 'string', maxLength: 80 },
            is_active: { type: 'boolean' },
          },
        }, { label: 'Klien Web', is_active: false }),
        responses: { 200: { description: 'Berhasil diperbarui' } },
      },
      delete: {
        tags: ['API Keys'],
        summary: 'Hapus / cabut API Key',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID API Key')],
        responses: { 200: { description: 'Berhasil dihapus' } },
      },
    },
    // --- WILAYAH ---
    '/api/wilayah': {
      get: {
        tags: ['Wilayah'],
        summary: 'Daftar & pencarian wilayah',
        security: [{ bearerAuth: [] }],
        parameters: [qParam],
        responses: { 200: { description: 'Daftar wilayah' } },
      },
      post: {
        tags: ['Wilayah'],
        summary: 'Tambah wilayah (khusus admin)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['nama', 'provinsi'],
          properties: {
            nama: { type: 'string' },
            provinsi: { type: 'string' },
            deskripsi: { type: 'string', nullable: true },
          },
        }, { nama: 'Batang', provinsi: 'Jawa Tengah', deskripsi: 'Kabupaten di pesisir utara Jawa Tengah.' }),
        responses: { 201: { description: 'Wilayah dibuat' }, 403: { description: 'Khusus admin' } },
      },
    },
    '/api/wilayah/{id}': {
      get: {
        tags: ['Wilayah'],
        summary: 'Detail wilayah beserta daftar situs',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID wilayah')],
        responses: { 200: { description: 'Detail wilayah' }, 404: { description: 'Tidak ditemukan' } },
      },
      put: {
        tags: ['Wilayah'],
        summary: 'Ubah data wilayah (khusus admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID wilayah')],
        requestBody: jsonBody({
          type: 'object',
          properties: { nama: { type: 'string' }, provinsi: { type: 'string' }, deskripsi: { type: 'string', nullable: true } },
        }),
        responses: { 200: { description: 'Berhasil diperbarui' }, 403: { description: 'Khusus admin' } },
      },
      delete: {
        tags: ['Wilayah'],
        summary: 'Hapus wilayah (khusus admin, ditolak 409 jika masih punya situs)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID wilayah')],
        responses: { 200: { description: 'Berhasil dihapus' }, 409: { description: 'Masih menaungi situs' } },
      },
    },
    // --- KATEGORI ---
    '/api/kategori': {
      get: {
        tags: ['Kategori'],
        summary: 'Daftar & pencarian kategori',
        security: [{ bearerAuth: [] }],
        parameters: [qParam],
        responses: { 200: { description: 'Daftar kategori' } },
      },
      post: {
        tags: ['Kategori'],
        summary: 'Tambah kategori (khusus admin)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['nama'],
          properties: { nama: { type: 'string' }, deskripsi: { type: 'string', nullable: true } },
        }, { nama: 'Candi', deskripsi: 'Bangunan suci peninggalan masa Hindu-Buddha.' }),
        responses: { 201: { description: 'Kategori dibuat' }, 403: { description: 'Khusus admin' } },
      },
    },
    '/api/kategori/{id}': {
      get: {
        tags: ['Kategori'],
        summary: 'Detail kategori beserta situs terkait',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID kategori')],
        responses: { 200: { description: 'Detail kategori' } },
      },
      put: {
        tags: ['Kategori'],
        summary: 'Ubah kategori (khusus admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID kategori')],
        requestBody: jsonBody({
          type: 'object',
          properties: { nama: { type: 'string' }, deskripsi: { type: 'string', nullable: true } },
        }),
        responses: { 200: { description: 'Berhasil diperbarui' } },
      },
      delete: {
        tags: ['Kategori'],
        summary: 'Hapus kategori (khusus admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID kategori')],
        responses: { 200: { description: 'Berhasil dihapus' } },
      },
    },
    // --- SITUS ---
    '/api/situs': {
      get: {
        tags: ['Situs'],
        summary: 'Daftar & filter multi-kriteria situs cagar budaya',
        security: [{ bearerAuth: [] }],
        parameters: situsFilters,
        responses: { 200: { description: 'Daftar situs' } },
      },
      post: {
        tags: ['Situs'],
        summary: 'Tambah situs cagar budaya (khusus admin)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({ $ref: '#/components/schemas/SitusInput' }),
        responses: { 201: { description: 'Situs ditambahkan' }, 403: { description: 'Khusus admin' } },
      },
    },
    '/api/situs/{id}': {
      get: {
        tags: ['Situs'],
        summary: 'Detail situs beserta ulasan dan rata_rata_rating',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID situs')],
        responses: { 200: { description: 'Detail situs' }, 404: { description: 'Tidak ditemukan' } },
      },
      put: {
        tags: ['Situs'],
        summary: 'Ubah data situs (khusus admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID situs')],
        requestBody: jsonBody({ $ref: '#/components/schemas/SitusInput' }),
        responses: { 200: { description: 'Berhasil diperbarui' } },
      },
      delete: {
        tags: ['Situs'],
        summary: 'Hapus situs (khusus admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID situs')],
        responses: { 200: { description: 'Berhasil dihapus' } },
      },
    },
    // --- ULASAN ---
    '/api/ulasan': {
      get: {
        tags: ['Ulasan'],
        summary: 'Daftar & pencarian ulasan',
        security: [{ bearerAuth: [] }],
        parameters: [
          qParam,
          { name: 'situs_id', in: 'query', schema: { type: 'integer' }, description: 'Filter berdasarkan ID situs' },
        ],
        responses: { 200: { description: 'Daftar ulasan' } },
      },
      post: {
        tags: ['Ulasan'],
        summary: 'Kirim ulasan & rating situs (1-5)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['situs_id', 'rating'],
          properties: {
            situs_id: { type: 'integer' },
            rating: { type: 'integer', minimum: 1, maximum: 5 },
            komentar: { type: 'string', nullable: true },
          },
        }, { situs_id: 1, rating: 5, komentar: 'Akses mudah dan informasi sejarah lengkap.' }),
        responses: { 201: { description: 'Ulasan dibuat' } },
      },
    },
    '/api/ulasan/{id}': {
      get: {
        tags: ['Ulasan'],
        summary: 'Detail ulasan',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID ulasan')],
        responses: { 200: { description: 'Detail ulasan' } },
      },
      put: {
        tags: ['Ulasan'],
        summary: 'Ubah ulasan (hanya pemilik ulasan)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID ulasan')],
        requestBody: jsonBody({
          type: 'object',
          properties: { rating: { type: 'integer', minimum: 1, maximum: 5 }, komentar: { type: 'string', nullable: true } },
        }),
        responses: { 200: { description: 'Berhasil diperbarui' }, 403: { description: 'Bukan pemilik ulasan' } },
      },
      delete: {
        tags: ['Ulasan'],
        summary: 'Hapus ulasan (pemilik atau admin untuk moderasi)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID ulasan')],
        responses: { 200: { description: 'Berhasil dihapus' }, 403: { description: 'Akses ditolak' } },
      },
    },
    // --- CHATBOT AI ---
    '/api/chat': {
      post: {
        tags: ['Chatbot AI'],
        summary: 'Kirim pertanyaan ke chatbot pemandu sejarah (OpenRouter)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['prompt'],
          properties: {
            prompt: { type: 'string' },
            judul: { type: 'string', maxLength: 120 },
          },
        }, { prompt: 'Situs apa saja yang ada di Batang?', judul: 'Tanya Situs Batang' }),
        responses: {
          201: { description: 'Respons AI tersimpan di chat_logs' },
          502: { description: 'Gagal menghubungi OpenRouter' },
        },
      },
      get: {
        tags: ['Chatbot AI'],
        summary: 'Daftar & pencarian riwayat chat milik user',
        security: [{ bearerAuth: [] }],
        parameters: [qParam],
        responses: { 200: { description: 'Riwayat chat' } },
      },
    },
    '/api/chat/{id}': {
      get: {
        tags: ['Chatbot AI'],
        summary: 'Detail riwayat chat',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID chat')],
        responses: { 200: { description: 'Detail chat' } },
      },
      put: {
        tags: ['Chatbot AI'],
        summary: 'Ubah judul riwayat chat',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID chat')],
        requestBody: jsonBody({
          type: 'object',
          required: ['judul'],
          properties: { judul: { type: 'string', maxLength: 120 } },
        }, { judul: 'Rangkuman Situs Batang' }),
        responses: { 200: { description: 'Judul diperbarui' } },
      },
      delete: {
        tags: ['Chatbot AI'],
        summary: 'Hapus riwayat chat',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('ID chat')],
        responses: { 200: { description: 'Chat dihapus' } },
      },
    },
    // --- PUBLIC API (x-api-key) ---
    '/api/v1/ping': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Validasi x-api-key',
        security: [{ apiKeyAuth: [] }],
        responses: { 200: { description: 'API Key valid' }, 401: { description: 'API Key tidak valid' } },
      },
    },
    '/api/v1/wilayah': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Daftar wilayah (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        parameters: [qParam],
        responses: { 200: { description: 'Daftar wilayah' } },
      },
    },
    '/api/v1/wilayah/{id}': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Detail wilayah (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        parameters: [idParam('ID wilayah')],
        responses: { 200: { description: 'Detail wilayah' } },
      },
    },
    '/api/v1/kategori': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Daftar kategori (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        parameters: [qParam],
        responses: { 200: { description: 'Daftar kategori' } },
      },
    },
    '/api/v1/kategori/{id}': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Detail kategori (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        parameters: [idParam('ID kategori')],
        responses: { 200: { description: 'Detail kategori' } },
      },
    },
    '/api/v1/situs': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Daftar & filter situs (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        parameters: situsFilters,
        responses: { 200: { description: 'Daftar situs' } },
      },
    },
    '/api/v1/situs/{id}': {
      get: {
        tags: ['Public API (v1)'],
        summary: 'Detail situs beserta rating (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        parameters: [idParam('ID situs')],
        responses: { 200: { description: 'Detail situs' } },
      },
    },
  },
};

module.exports = swaggerSpec;
