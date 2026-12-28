const crypto = require('crypto');
const { ApiKey, User } = require('../models');

const apiKeyAuth = async (req, res, next) => {
  try {
    const rawKey = req.headers['x-api-key'];
    if (!rawKey || typeof rawKey !== 'string') {
      return res.status(401).json({ message: 'Header x-api-key wajib disertakan' });
    }

    const keyHash = crypto.createHash('sha256').update(rawKey.trim()).digest('hex');

    const record = await ApiKey.findOne({
      where: { key_hash: keyHash, is_active: true },
      include: [{ model: User, as: 'user', attributes: ['id', 'username', 'role'] }],
    });

    if (!record || !record.user) {
      return res.status(401).json({ message: 'API Key tidak valid atau sudah dinonaktifkan' });
    }

    await record.update({ last_used_at: new Date() });

    req.apiKey = {
      id: record.id,
      label: record.label,
      key_prefix: record.key_prefix,
    };
    req.user = {
      id: record.user.id,
      username: record.user.username,
      role: record.user.role,
      authType: 'api_key',
    };

    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = apiKeyAuth;
