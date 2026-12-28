const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const signAccessToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );

const signRefreshToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );

const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email, dan password wajib diisi' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    // Role selalu dipaksa 'user' pada registrasi publik untuk mencegah privilege escalation
    const user = await User.create({
      username: String(username).trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      role: 'user',
    });

    return res.status(201).json({
      message: 'Registrasi berhasil',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'email dan password wajib diisi' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const isMatch = await bcrypt.compare(String(password), user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await user.update({ refresh_token: refreshToken });

    return res.json({
      message: 'Login berhasil',
      data: {
        access_token: accessToken,
        refresh_token: refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const body = req.body || {};
    const refreshToken = body.refresh_token || body.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({ message: 'refresh_token wajib dikirim' });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Refresh token tidak valid atau kedaluwarsa' });
    }

    const user = await User.findOne({
      where: { id: decoded.id, refresh_token: refreshToken },
    });
    if (!user) {
      return res.status(401).json({ message: 'Refresh token sudah tidak aktif' });
    }

    const newAccessToken = signAccessToken(user);
    return res.json({
      message: 'Access token berhasil diperbarui',
      data: { access_token: newAccessToken },
    });
  } catch (err) {
    return next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    await User.update(
      { refresh_token: null },
      { where: { id: req.user.id } }
    );
    return res.json({ message: 'Logout berhasil, refresh token dicabut' });
  } catch (err) {
    return next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash', 'refresh_token'] },
    });
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }
    return res.json({ data: user });
  } catch (err) {
    return next(err);
  }
};

module.exports = { register, login, refresh, logout, me };
