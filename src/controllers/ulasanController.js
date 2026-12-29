const { Op } = require('sequelize');
const { Ulasan, Situs, User } = require('../models');

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const ulasanIncludes = [
  { model: User, as: 'user', attributes: ['id', 'username'] },
  { model: Situs, as: 'situs', attributes: ['id', 'nama'] },
];

const listUlasan = async (req, res, next) => {
  try {
    const { q, situs_id } = req.query;
    const where = {};

    if (situs_id !== undefined && situs_id !== '') {
      const sid = parseId(situs_id);
      if (!sid) return res.status(400).json({ message: 'situs_id tidak valid' });
      where.situs_id = sid;
    }

    if (q && String(q).trim()) {
      where.komentar = { [Op.iLike]: `%${String(q).trim()}%` };
    }

    const data = await Ulasan.findAll({
      where,
      include: ulasanIncludes,
      order: [['created_at', 'DESC']],
    });

    return res.json({ data, total: data.length });
  } catch (err) {
    return next(err);
  }
};

const getUlasanById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID ulasan tidak valid' });

    const ulasan = await Ulasan.findByPk(id, { include: ulasanIncludes });
    if (!ulasan) return res.status(404).json({ message: 'Ulasan tidak ditemukan' });

    return res.json({ data: ulasan });
  } catch (err) {
    return next(err);
  }
};

const createUlasan = async (req, res, next) => {
  try {
    const { situs_id, rating, komentar } = req.body || {};
    const sid = parseId(situs_id);
    if (!sid) return res.status(400).json({ message: 'situs_id wajib berupa integer positif' });

    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return res.status(400).json({ message: 'rating wajib berupa integer 1 sampai 5' });
    }

    const situs = await Situs.findByPk(sid);
    if (!situs) return res.status(404).json({ message: 'Situs tidak ditemukan' });

    const created = await Ulasan.create({
      user_id: req.user.id,
      situs_id: sid,
      rating: r,
      komentar: komentar !== undefined ? String(komentar).trim() : null,
    });

    const result = await Ulasan.findByPk(created.id, { include: ulasanIncludes });
    return res.status(201).json({ message: 'Ulasan berhasil ditambahkan', data: result });
  } catch (err) {
    return next(err);
  }
};

const updateUlasan = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID ulasan tidak valid' });

    const ulasan = await Ulasan.findByPk(id);
    if (!ulasan) return res.status(404).json({ message: 'Ulasan tidak ditemukan' });

    if (ulasan.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Kamu hanya dapat mengubah ulasan milikmu sendiri' });
    }

    const { rating, komentar } = req.body || {};
    const updates = {};

    if (rating !== undefined) {
      const r = Number(rating);
      if (!Number.isInteger(r) || r < 1 || r > 5) {
        return res.status(400).json({ message: 'rating wajib berupa integer 1 sampai 5' });
      }
      updates.rating = r;
    }
    if (komentar !== undefined) {
      updates.komentar = komentar === null ? null : String(komentar).trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Kirim minimal satu field untuk diubah: rating atau komentar' });
    }

    await ulasan.update(updates);
    const result = await Ulasan.findByPk(ulasan.id, { include: ulasanIncludes });
    return res.json({ message: 'Ulasan berhasil diperbarui', data: result });
  } catch (err) {
    return next(err);
  }
};

const deleteUlasan = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID ulasan tidak valid' });

    const ulasan = await Ulasan.findByPk(id);
    if (!ulasan) return res.status(404).json({ message: 'Ulasan tidak ditemukan' });

    // Pemilik ulasan atau Admin (UC-11 moderasi) boleh menghapus
    if (ulasan.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak untuk menghapus ulasan ini' });
    }

    await ulasan.destroy();
    return res.json({ message: 'Ulasan berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listUlasan,
  getUlasanById,
  createUlasan,
  updateUlasan,
  deleteUlasan,
};
