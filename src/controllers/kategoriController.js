const { Op } = require('sequelize');
const { Kategori, Situs } = require('../models');

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const listKategori = async (req, res, next) => {
  try {
    const q = req.query.q ? String(req.query.q).trim() : '';
    const where = q
      ? {
          [Op.or]: [
            { nama: { [Op.iLike]: `%${q}%` } },
            { deskripsi: { [Op.iLike]: `%${q}%` } },
          ],
        }
      : {};

    const data = await Kategori.findAll({
      where,
      order: [['nama', 'ASC']],
    });

    return res.json({ data, total: data.length });
  } catch (err) {
    return next(err);
  }
};

const getKategoriById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID kategori tidak valid' });

    const kategori = await Kategori.findByPk(id, {
      include: [
        {
          model: Situs,
          as: 'situs',
          attributes: ['id', 'nama', 'era_kerajaan', 'status_pelestarian'],
          through: { attributes: [] },
        },
      ],
    });
    if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan' });

    return res.json({ data: kategori });
  } catch (err) {
    return next(err);
  }
};

const createKategori = async (req, res, next) => {
  try {
    const { nama, deskripsi } = req.body || {};
    if (!nama || !String(nama).trim()) {
      return res.status(400).json({ message: 'nama kategori wajib diisi' });
    }

    const created = await Kategori.create({
      nama: String(nama).trim(),
      deskripsi: deskripsi !== undefined ? String(deskripsi).trim() : null,
    });

    return res.status(201).json({ message: 'Kategori berhasil ditambahkan', data: created });
  } catch (err) {
    return next(err);
  }
};

const updateKategori = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID kategori tidak valid' });

    const kategori = await Kategori.findByPk(id);
    if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan' });

    const { nama, deskripsi } = req.body || {};
    const updates = {};

    if (nama !== undefined) {
      if (!String(nama).trim()) return res.status(400).json({ message: 'nama tidak boleh kosong' });
      updates.nama = String(nama).trim();
    }
    if (deskripsi !== undefined) {
      updates.deskripsi = deskripsi === null ? null : String(deskripsi).trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Kirim minimal satu field untuk diubah' });
    }

    await kategori.update(updates);
    return res.json({ message: 'Kategori berhasil diperbarui', data: kategori });
  } catch (err) {
    return next(err);
  }
};

const deleteKategori = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID kategori tidak valid' });

    const deleted = await Kategori.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Kategori tidak ditemukan' });

    return res.json({ message: 'Kategori berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listKategori,
  getKategoriById,
  createKategori,
  updateKategori,
  deleteKategori,
};
