const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// ================= GET ALL =================
exports.getallUser = async (req, res) => {
  try {
    const data = await prisma.user.findMany({
      select: {
        id_user: true,
        nama: true,
        nim: true,
        email: true,
        role: true
      },
      orderBy: {
        id_user: 'desc'
      }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= GET BY ID =================
exports.getbyidUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.user.findUnique({
      where: { id_user: id },
      select: {
        id_user: true,
        nama: true,
        nim: true,
        email: true,
        role: true
      }
    });

    if (!data) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= CREATE =================
exports.createUser = async (req, res) => {
  try {
    const { nama, nim, email, password, role } = req.body;

    if (!nama || !nim || !email || !password) {
      return res.status(400).json({ message: "Semua field wajib diisi" });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email },
          { nim: nim }
        ]
      }
    });

    if (existing) {
      return res.status(400).json({ message: "Email atau NIM sudah terdaftar" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const data = await prisma.user.create({
      data: {
        nama,
        nim,
        email,
        password: hashedPassword,
        role: role || 'USER'
      }
    });

    res.json({
      message: "User berhasil ditambahkan",
      data: {
        id_user: data.id_user,
        nama: data.nama,
        nim: data.nim,
        email: data.email,
        role: data.role
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= UPDATE =================
exports.updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nama, nim, email, password, role } = req.body;

    // Cek user exists
    const user = await prisma.user.findUnique({
      where: { id_user: id }
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // Cek unik nim / email jika berubah
    if (nim && nim !== user.nim) {
      const existingNim = await prisma.user.findUnique({ where: { nim } });
      if (existingNim) {
        return res.status(400).json({ message: "NIM sudah terdaftar" });
      }
    }

    if (email && email !== user.email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        return res.status(400).json({ message: "Email sudah terdaftar" });
      }
    }

    const updateData = {
      nama,
      nim,
      email,
      role
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const data = await prisma.user.update({
      where: { id_user: id },
      data: updateData
    });

    res.json({
      message: "User berhasil diupdate",
      data: {
        id_user: data.id_user,
        nama: data.nama,
        nim: data.nim,
        email: data.email,
        role: data.role
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= DELETE =================
exports.deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    // Cek apakah user ada
    const user = await prisma.user.findUnique({
      where: { id_user: id }
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // hapus relasi terkait (peminjaman, notifikasi, logaktivitas)
    await prisma.$transaction([
      prisma.logaktivitas.deleteMany({ where: { id_user: id } }),
      prisma.notifikasi.deleteMany({ where: { id_user: id } }),
      prisma.peminjaman.deleteMany({ where: { id_user: id } }),
      prisma.user.delete({ where: { id_user: id } })
    ]);

    res.json({
      message: "User berhasil dihapus"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
