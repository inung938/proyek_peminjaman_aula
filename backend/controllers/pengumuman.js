const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


// ================= GET ALL =================
exports.getallPengumuman = async (req, res) => {
  try {
    const data = await prisma.pengumuman.findMany({
      orderBy: {
        tanggal: 'desc'
      }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= GET BY ID =================
exports.getbyidPengumuman =  async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.pengumuman.findUnique({
      where: { id_pengumuman: id }
    });

    if (!data) {
      return res.status(404).json({
        message: "Pengumuman tidak ditemukan"
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= CREATE (ADMIN ONLY) =================
exports.createPengumuman = async (req, res) => {
  try {
    const { judul, isi } = req.body;

    const data = await prisma.pengumuman.create({
      data: {
        judul,
        isi
      }
    });

    res.json({
      message: "Pengumuman berhasil dibuat",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= UPDATE (ADMIN ONLY) =================
exports.updatePengumuman = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.pengumuman.update({
      where: { id_pengumuman: id },
      data: req.body
    });

    res.json({
      message: "Pengumuman berhasil diupdate",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= DELETE (ADMIN ONLY) =================
exports.deletePengumuman = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.pengumuman.delete({
      where: { id_pengumuman: id }
    });

    res.json({
      message: "Pengumuman berhasil dihapus"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
