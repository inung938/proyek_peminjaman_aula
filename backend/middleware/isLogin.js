const jwt = require('jsonwebtoken');

const isLogin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // ❌ tidak ada token
    if (!authHeader) {
      return res.status(401).json({
        message: "Akses ditolak! Silakan login"
      });
    }

    // ambil token
    const token = authHeader.split(' ')[1];

    // verifikasi token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // simpan ke request
    req.user = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Token tidak valid / expired"
    });
  }
};

module.exports = isLogin;