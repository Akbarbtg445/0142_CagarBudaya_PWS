const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: 'Akses ditolak: role kamu tidak memiliki izin untuk aksi ini',
    });
  }
  return next();
};

module.exports = requireRole;
