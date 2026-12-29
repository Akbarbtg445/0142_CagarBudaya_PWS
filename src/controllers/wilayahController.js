const { Op } = require('sequelize');
const { Wilayah, Situs } = require('../models');

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const listWilayah = async (req, res, next) => {
  try {
    const q = req.query.q ? String(req.query.q).trim() : '';
    const where = q
      ? {
          [Op.or]: [
            { nama: { [Op.iLike]: `%${q}%` } },
            { provinsi: { [Op.iLike]: `%${q}%` } },
          ],
        }
      : {};

    const data = await Wilayah.findAll({
      where,
      order: [['nama', 'ASC']],
    });

    return res.json({ data, total: data.length });
  } catch (err) {
    return next(err);
  }
};

const getWilayahById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID wilayah tidak valid' });

    const wilayah = await Wilayah.findByPk(id, {
      include: [
        {
          model: Situs,
          as: 'situs',
          attributes: ['id', 'nama', 'era_kerajaan', 'status_pelestarian'],
        },
      ],
    });
    if (!wilayah) return res.status(404).json({ message: 'Wilayah tidak ditemukan' });

    return res.json({ data: wilayah });
  } catch (err) {
    return next(err);
  }
};

const createWilayah = async (req, res, next) => {
  try {
    const { nama, provinsi, deskripsi } = req.body || {};
    if (!nama || !String(nama).trim() || !provinsi || !String(provinsi).trim()) {
      return res.status(400).json({ message: 'nama dan provinsi wajib diisi' });
    }

    const created = await Wilayah.create({
      nama: String(nama).trim(),
      provinsi: String(provinsi).trim(),
      deskripsi: deskripsi !== undefined ? String(deskripsi).trim() : null,
    });

    return res.status(201).json({ message: 'Wilayah berhasil ditambahkan', data: created });
  } catch (err) {
    return next(err);
  }
};

const updateWilayah = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID wilayah tidak valid' });

    const wilayah = await Wilayah.findByPk(id);
    if (!wilayah) return res.status(404).json({ message: 'Wilayah tidak ditemukan' });

    const { nama, provinsi, deskripsi } = req.body || {};
    const updates = {};

    if (nama !== undefined) {
      if (!String(nama).trim()) return res.status(400).json({ message: 'nama tidak boleh kosong' });
      updates.nama = String(nama).trim();
    }
    if (provinsi !== undefined) {
      if (!String(provinsi).trim()) return res.status(400).json({ message: 'provinsi tidak boleh kosong' });
      updates.provinsi = String(provinsi).trim();
    }
    if (deskripsi !== undefined) {
      updates.deskripsi = deskripsi === null ? null : String(deskripsi).trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Kirim minimal satu field untuk diubah' });
    }

    await wilayah.update(updates);
    return res.json({ message: 'Wilayah berhasil diperbarui', data: wilayah });
  } catch (err) {
    return next(err);
  }
};

const deleteWilayah = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID wilayah tidak valid' });

    const wilayah = await Wilayah.findByPk(id);
    if (!wilayah) return res.status(404).json({ message: 'Wilayah tidak ditemukan' });

    const situsCount = await Situs.count({ where: { wilayah_id: id } });
    if (situsCount > 0) {
      return res.status(409).json({
        message: 'Wilayah tidak bisa dihapus karena masih menaungi data situs',
      });
    }

    await wilayah.destroy();
    return res.json({ message: 'Wilayah berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listWilayah,
  getWilayahById,
  createWilayah,
  updateWilayah,
  deleteWilayah,
};
