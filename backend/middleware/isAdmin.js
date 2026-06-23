const isAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      message: "Akses ditolak! Hanya ADMIN"
    });
  }

  next();
};

module.exports = isAdmin;