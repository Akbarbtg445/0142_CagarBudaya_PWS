const crypto = require('crypto');
const { Op } = require('sequelize');
const { ApiKey } = require('../models');

const SAFE_ATTRS = ['id', 'user_id', 'label', 'key_prefix', 'is_active', 'last_used_at', 'created_at', 'updated_at'];

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const createApiKey = async (req, res, next) => {
  try {
    const { label } = req.body || {};
    if (!label || typeof label !== 'string' || !label.trim()) {
      return res.status(400).json({ message: 'label wajib diisi' });
    }
    if (label.trim().length > 80) {
      return res.status(400).json({ message: 'label maksimal 80 karakter' });
    }

    const rawKey = `cb_${crypto.randomBytes(24).toString('hex')}`;
    const keyPrefix = rawKey.slice(0, 11);
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    const created = await ApiKey.create({
      user_id: req.user.id,
      label: label.trim(),
      key_prefix: keyPrefix,
      key_hash: keyHash,
      is_active: true,
    });

    return res.status(201).json({
      message: 'API Key berhasil dibuat. Simpan api_key sekarang karena hanya ditampilkan sekali.',
      data: {
        id: created.id,
        label: created.label,
        key_prefix: created.key_prefix,
        api_key: rawKey,
        is_active: created.is_active,
        created_at: created.created_at,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const listApiKeys = async (req, res, next) => {
  try {
    const where = { user_id: req.user.id };
    const q = req.query.q ? String(req.query.q).trim() : '';
    if (q) {
      where.label = { [Op.iLike]: `%${q}%` };
    }

    const keys = await ApiKey.findAll({
      where,
      attributes: SAFE_ATTRS,
      order: [['created_at', 'DESC']],
    });

    return res.json({ data: keys, total: keys.length });
  } catch (err) {
    return next(err);
  }
};

const getApiKeyById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID API Key tidak valid' });

    const key = await ApiKey.findOne({
      where: { id, user_id: req.user.id },
      attributes: SAFE_ATTRS,
    });
    if (!key) return res.status(404).json({ message: 'API Key tidak ditemukan' });

    return res.json({ data: key });
  } catch (err) {
    return next(err);
  }
};

const updateApiKey = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID API Key tidak valid' });

    const { label, is_active } = req.body || {};
    const updates = {};

    if (label !== undefined) {
      if (typeof label !== 'string' || !label.trim() || label.trim().length > 80) {
        return res.status(400).json({ message: 'label harus teks non-kosong maks 80 karakter' });
      }
      updates.label = label.trim();
    }
    if (is_active !== undefined) {
      if (typeof is_active !== 'boolean') {
        return res.status(400).json({ message: 'is_active harus berupa boolean (true/false)' });
      }
      updates.is_active = is_active;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Kirim minimal satu field untuk diubah: label atau is_active' });
    }

    const key = await ApiKey.findOne({ where: { id, user_id: req.user.id } });
    if (!key) return res.status(404).json({ message: 'API Key tidak ditemukan' });

    await key.update(updates);

    return res.json({
      message: 'API Key berhasil diperbarui',
      data: {
        id: key.id,
        user_id: key.user_id,
        label: key.label,
        key_prefix: key.key_prefix,
        is_active: key.is_active,
        last_used_at: key.last_used_at,
        updated_at: key.updated_at,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const deleteApiKey = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'ID API Key tidak valid' });

    const deleted = await ApiKey.destroy({
      where: { id, user_id: req.user.id },
    });
    if (!deleted) return res.status(404).json({ message: 'API Key tidak ditemukan' });

    return res.json({ message: 'API Key berhasil dihapus (dicabut)' });
  } catch (err) {
    return next(err);
  }
};

module.exports = { createApiKey, listApiKeys, getApiKeyById, updateApiKey, deleteApiKey };
