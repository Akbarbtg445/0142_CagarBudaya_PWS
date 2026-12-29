const { Op } = require('sequelize');
const { ChatLog, Situs, Wilayah, Kategori } = require('../models');

const STOPWORDS = new Set([
  'yang', 'dan', 'apa', 'ada', 'dari', 'situs', 'cagar', 'budaya', 'sejarah',
  'tentang', 'sebutkan', 'ceritakan', 'jelaskan', 'mana', 'bagaimana', 'kapan',
  'siapa', 'untuk', 'bisa', 'dengan', 'pada', 'atau', 'ini', 'itu', 'di', 'ke',
  'yang', 'saya', 'kamu', 'tolong', 'tahu', 'info', 'informasi', 'daftar',
]);

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const extractKeywords = (prompt) => {
  const tokens = String(prompt)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  return [...new Set(tokens)].slice(0, 5);
};

const fetchSitusContext = async (prompt) => {
  const keywords = extractKeywords(prompt);
  const includes = [
    { model: Wilayah, as: 'wilayah', attributes: ['nama', 'provinsi'] },
    { model: Kategori, as: 'kategori', attributes: ['nama'], through: { attributes: [] } },
  ];

  let rows = [];
  if (keywords.length > 0) {
    const orConditions = keywords.flatMap((kw) => [
      { nama: { [Op.iLike]: `%${kw}%` } },
      { era_kerajaan: { [Op.iLike]: `%${kw}%` } },
      { deskripsi: { [Op.iLike]: `%${kw}%` } },
      { alamat: { [Op.iLike]: `%${kw}%` } },
      { '$wilayah.nama$': { [Op.iLike]: `%${kw}%` } },
    ]);

    rows = await Situs.findAll({
      where: { [Op.or]: orConditions },
      include: includes,
      subQuery: false,
      limit: 10,
    });
  }

  // Fallback: kirim sampel katalog supaya AI tetap punya konteks database
  if (rows.length === 0) {
    rows = await Situs.findAll({
      include: includes,
      limit: 10,
      order: [['id', 'ASC']],
    });
  }

  return rows.map((s) => {
    const wil = s.wilayah ? `${s.wilayah.nama}, ${s.wilayah.provinsi}` : '-';
    const kat = s.kategori && s.kategori.length > 0 ? s.kategori.map((k) => k.nama).join(', ') : '-';
    return [
      `- ${s.nama}`,
      `Wilayah: ${wil}`,
      `Kategori: ${kat}`,
      `Era: ${s.era_kerajaan || '-'} (${s.abad || '-'})`,
      `Status: ${s.status_pelestarian}`,
      `Deskripsi: ${s.deskripsi || '-'}`,
    ].join(' | ');
  });
};

const createChat = async (req, res, next) => {
  try {
    const { prompt, judul } = req.body || {};
    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ message: 'prompt wajib diisi' });
    }
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ message: 'OPENROUTER_API_KEY belum dikonfigurasi di server' });
    }

    const cleanPrompt = String(prompt).trim();
    const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
    const contextLines = await fetchSitusContext(cleanPrompt);

    const systemPrompt = [
      'Kamu adalah pemandu sejarah virtual untuk layanan cagarbudaya_pws.',
      'Jawab dalam bahasa Indonesia yang jelas, ringkas, dan akurat.',
      'Prioritaskan data katalog berikut sebagai rujukan utama:',
      contextLines.length > 0 ? contextLines.join('\n') : '(Belum ada data situs di database.)',
      'Jika informasi tidak tercantum di katalog, sampaikan secara jujur bahwa data tersebut belum tersedia di katalog.',
    ].join('\n\n');

    const orResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'X-Title': 'cagarbudaya_pws',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: cleanPrompt },
        ],
      }),
    });

    if (!orResponse.ok) {
      const errBody = await orResponse.text();
      return res.status(502).json({
        message: 'Gagal menghubungi OpenRouter API',
        detail: errBody.slice(0, 300),
      });
    }

    const orJson = await orResponse.json();
    const aiReply = orJson?.choices?.[0]?.message?.content?.trim();
    if (!aiReply) {
      return res.status(502).json({ message: 'OpenRouter mengembalikan respons kosong' });
    }

    const finalJudul =
      judul && String(judul).trim()
        ? String(judul).trim().slice(0, 120)
        : cleanPrompt.slice(0, 60);

    const saved = await ChatLog.create({
      user_id: req.user.id,
      judul: finalJudul,
      prompt: cleanPrompt,
      response: aiReply,
      model_used: orJson.model || model,
    });

    return res.status(201).json({
      message: 'Respons chatbot berhasil dibuat',
      data: saved,
      konteks_situs_terpakai: contextLines.length,
    });
  } catch (err) {
    return next(err);
  }
};

const listChats = async (req, res, next) => {
  try {
    const where = { user_id: req.user.id };
    const q = req.query.q ? String(req.query.q).trim() : '';

    if (q) {
      const kw = `%${q}%`;
      where[Op.or] = [
        { judul: { [Op.iLike]: kw } },
        { prompt: { [Op.iLike]: kw } },
        { response: { [Op.iLike]: kw } },
      ];
    }

    const data = await ChatLog.findAll({
      where,
      order: [['created_at', 'DESC']],
    });

    return res.json({ data, total: data.length });
  } catch (err) {
    return next(err);
  }
};

const getChatById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID chat tidak valid' });

    const chat = await ChatLog.findOne({ where: { id, user_id: req.user.id } });
    if (!chat) return res.status(404).json({ message: 'Riwayat chat tidak ditemukan' });

    return res.json({ data: chat });
  } catch (err) {
    return next(err);
  }
};

const updateChat = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID chat tidak valid' });

    const { judul } = req.body || {};
    if (!judul || !String(judul).trim() || String(judul).trim().length > 120) {
      return res.status(400).json({ message: 'judul wajib diisi (maks 120 karakter)' });
    }

    const chat = await ChatLog.findOne({ where: { id, user_id: req.user.id } });
    if (!chat) return res.status(404).json({ message: 'Riwayat chat tidak ditemukan' });

    await chat.update({ judul: String(judul).trim() });
    return res.json({ message: 'Judul chat berhasil diperbarui', data: chat });
  } catch (err) {
    return next(err);
  }
};

const deleteChat = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID chat tidak valid' });

    const deleted = await ChatLog.destroy({ where: { id, user_id: req.user.id } });
    if (!deleted) return res.status(404).json({ message: 'Riwayat chat tidak ditemukan' });

    return res.json({ message: 'Riwayat chat berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = { createChat, listChats, getChatById, updateChat, deleteChat };
