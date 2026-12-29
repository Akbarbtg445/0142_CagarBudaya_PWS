const { Op } = require('sequelize');
const { Situs, Wilayah, Kategori, Ulasan, User } = require('../models');

const VALID_STATUS = ['terawat', 'pemugaran', 'terancam', 'belum_terdata'];

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const isValidCoord = (val) => val === null || (typeof val === 'number' && Number.isFinite(val));

const situsIncludes = [
  { model: Wilayah, as: 'wilayah', attributes: ['id', 'nama', 'provinsi'] },
  {
    model: Kategori,
    as: 'kategori',
    attributes: ['id', 'nama'],
    through: { attributes: [] },
  },
];

const listSitus = async (req, res, next) => {
  try {
    const { q, wilayah_id, kategori, status, era } = req.query;
    const where = {};

    if (q && String(q).trim()) {
      const keyword = `%${String(q).trim()}%`;
      where[Op.or] = [
        { nama: { [Op.iLike]: keyword } },
        { deskripsi: { [Op.iLike]: keyword } },
        { alamat: { [Op.iLike]: keyword } },
        { era_kerajaan: { [Op.iLike]: keyword } },
      ];
    }

    if (wilayah_id !== undefined && wilayah_id !== '') {
      const wid = parseId(wilayah_id);
      if (!wid) return res.status(400).json({ message: 'wilayah_id tidak valid' });
      where.wilayah_id = wid;
    }

    if (era && String(era).trim()) {
      where.era_kerajaan = { [Op.iLike]: `%${String(era).trim()}%` };
    }

    if (status && String(status).trim()) {
      const s = String(status).trim();
      if (!VALID_STATUS.includes(s)) {
        return res.status(400).json({
          message: `status tidak valid. Pilihan: ${VALID_STATUS.join(', ')}`,
        });
      }
      where.status_pelestarian = s;
    }

    // Filter kategori via daftar ID terlebih dahulu agar seluruh relasi kategori situs tetap utuh
    if (kategori && String(kategori).trim()) {
      const matchedKategori = await Kategori.findAll({
        where: { nama: { [Op.iLike]: `%${String(kategori).trim()}%` } },
        include: [{ model: Situs, as: 'situs', attributes: ['id'], through: { attributes: [] } }],
      });
      const situsIds = [
        ...new Set(matchedKategori.flatMap((k) => k.situs.map((item) => item.id))),
      ];
      if (situsIds.length === 0) {
        return res.json({ data: [], total: 0 });
      }
      where.id = { [Op.in]: situsIds };
    }

    const data = await Situs.findAll({
      where,
      include: situsIncludes,
      order: [['nama', 'ASC']],
    });

    return res.json({ data, total: data.length });
  } catch (err) {
    return next(err);
  }
};

const getSitusById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID situs tidak valid' });

    const situs = await Situs.findByPk(id, {
      include: [
        ...situsIncludes,
        {
          model: Ulasan,
          as: 'ulasan',
          attributes: ['id', 'rating', 'komentar', 'created_at', 'updated_at'],
          include: [{ model: User, as: 'user', attributes: ['id', 'username'] }],
        },
      ],
      order: [[{ model: Ulasan, as: 'ulasan' }, 'created_at', 'DESC']],
    });
    if (!situs) return res.status(404).json({ message: 'Situs tidak ditemukan' });

    const json = situs.toJSON();
    const ratings = json.ulasan.map((u) => u.rating);
    const jumlah_ulasan = ratings.length;
    const rata_rata_rating =
      jumlah_ulasan > 0
        ? Number((ratings.reduce((sum, r) => sum + r, 0) / jumlah_ulasan).toFixed(2))
        : null;

    return res.json({
      data: {
        ...json,
        jumlah_ulasan,
        rata_rata_rating,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const createSitus = async (req, res, next) => {
  try {
    const {
      wilayah_id,
      nama,
      era_kerajaan,
      abad,
      deskripsi,
      alamat,
      latitude,
      longitude,
      status_pelestarian,
      foto_url,
      kategori_ids,
    } = req.body || {};

    const wid = parseId(wilayah_id);
    if (!wid || !nama || !String(nama).trim()) {
      return res.status(400).json({ message: 'wilayah_id (integer) dan nama wajib diisi' });
    }

    const wilayah = await Wilayah.findByPk(wid);
    if (!wilayah) return res.status(404).json({ message: 'Wilayah tidak ditemukan' });

    const status = status_pelestarian ?? 'terawat';
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({
        message: `status_pelestarian tidak valid. Pilihan: ${VALID_STATUS.join(', ')}`,
      });
    }

    const lat = latitude === undefined ? null : latitude;
    const lng = longitude === undefined ? null : longitude;
    if (!isValidCoord(lat) || !isValidCoord(lng)) {
      return res.status(400).json({ message: 'latitude dan longitude harus angka atau null' });
    }

    let validKategoriIds = [];
    if (kategori_ids !== undefined) {
      if (!Array.isArray(kategori_ids)) {
        return res.status(400).json({ message: 'kategori_ids harus berupa array ID' });
      }
      validKategoriIds = [...new Set(kategori_ids.map(parseId))];
      if (validKategoriIds.some((k) => !k)) {
        return res.status(400).json({ message: 'Seluruh elemen kategori_ids harus integer positif' });
      }
      const existingCount = await Kategori.count({ where: { id: { [Op.in]: validKategoriIds } } });
      if (existingCount !== validKategoriIds.length) {
        return res.status(404).json({ message: 'Sebagian kategori_ids tidak ditemukan' });
      }
    }

    const created = await Situs.create({
      wilayah_id: wid,
      nama: String(nama).trim(),
      era_kerajaan: era_kerajaan !== undefined ? String(era_kerajaan).trim() : null,
      abad: abad !== undefined ? String(abad).trim() : null,
      deskripsi: deskripsi !== undefined ? String(deskripsi).trim() : null,
      alamat: alamat !== undefined ? String(alamat).trim() : null,
      latitude: lat,
      longitude: lng,
      status_pelestarian: status,
      foto_url: foto_url !== undefined ? String(foto_url).trim() : null,
    });

    if (validKategoriIds.length > 0) {
      await created.setKategori(validKategoriIds);
    }

    const result = await Situs.findByPk(created.id, { include: situsIncludes });
    return res.status(201).json({ message: 'Situs berhasil ditambahkan', data: result });
  } catch (err) {
    return next(err);
  }
};

const updateSitus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID situs tidak valid' });

    const situs = await Situs.findByPk(id);
    if (!situs) return res.status(404).json({ message: 'Situs tidak ditemukan' });

    const {
      wilayah_id,
      nama,
      era_kerajaan,
      abad,
      deskripsi,
      alamat,
      latitude,
      longitude,
      status_pelestarian,
      foto_url,
      kategori_ids,
    } = req.body || {};

    const updates = {};

    if (wilayah_id !== undefined) {
      const wid = parseId(wilayah_id);
      if (!wid) return res.status(400).json({ message: 'wilayah_id tidak valid' });
      const wilayah = await Wilayah.findByPk(wid);
      if (!wilayah) return res.status(404).json({ message: 'Wilayah tidak ditemukan' });
      updates.wilayah_id = wid;
    }

    if (nama !== undefined) {
      if (!String(nama).trim()) return res.status(400).json({ message: 'nama tidak boleh kosong' });
      updates.nama = String(nama).trim();
    }

    for (const [key, val] of Object.entries({ era_kerajaan, abad, deskripsi, alamat, foto_url })) {
      if (val !== undefined) updates[key] = val === null ? null : String(val).trim();
    }

    if (latitude !== undefined) {
      if (!isValidCoord(latitude)) return res.status(400).json({ message: 'latitude tidak valid' });
      updates.latitude = latitude;
    }
    if (longitude !== undefined) {
      if (!isValidCoord(longitude)) return res.status(400).json({ message: 'longitude tidak valid' });
      updates.longitude = longitude;
    }

    if (status_pelestarian !== undefined) {
      if (!VALID_STATUS.includes(status_pelestarian)) {
        return res.status(400).json({
          message: `status_pelestarian tidak valid. Pilihan: ${VALID_STATUS.join(', ')}`,
        });
      }
      updates.status_pelestarian = status_pelestarian;
    }

    let updateKategori = false;
    let validKategoriIds = [];
    if (kategori_ids !== undefined) {
      if (!Array.isArray(kategori_ids)) {
        return res.status(400).json({ message: 'kategori_ids harus berupa array ID' });
      }
      validKategoriIds = [...new Set(kategori_ids.map(parseId))];
      if (validKategoriIds.some((k) => !k)) {
        return res.status(400).json({ message: 'Seluruh elemen kategori_ids harus integer positif' });
      }
      if (validKategoriIds.length > 0) {
        const existingCount = await Kategori.count({ where: { id: { [Op.in]: validKategoriIds } } });
        if (existingCount !== validKategoriIds.length) {
          return res.status(404).json({ message: 'Sebagian kategori_ids tidak ditemukan' });
        }
      }
      updateKategori = true;
    }

    if (Object.keys(updates).length === 0 && !updateKategori) {
      return res.status(400).json({ message: 'Kirim minimal satu field untuk diubah' });
    }

    if (Object.keys(updates).length > 0) {
      await situs.update(updates);
    }
    if (updateKategori) {
      await situs.setKategori(validKategoriIds);
    }

    const result = await Situs.findByPk(situs.id, { include: situsIncludes });
    return res.json({ message: 'Situs berhasil diperbarui', data: result });
  } catch (err) {
    return next(err);
  }
};

const deleteSitus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID situs tidak valid' });

    const deleted = await Situs.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Situs tidak ditemukan' });

    return res.json({ message: 'Situs berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listSitus,
  getSitusById,
  createSitus,
  updateSitus,
  deleteSitus,
};
