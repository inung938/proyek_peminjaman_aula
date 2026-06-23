const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


// ================= GET ALL =================
exports.getallDokumen = async (req, res) => {
  try {
    const data = await prisma.dokumen.findMany({
      include: {
        peminjaman: {
          include: {
            user: { select: { nama: true } },
            aula: { select: { nama_aula: true } }
          }
        }
      }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= GET BY ID =================
exports.getbyidDokumen = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.dokumen.findUnique({
      where: { id_dokumen: id }
    });

    if (!data) {
      return res.status(404).json({ message: "Dokumen tidak ditemukan" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= CREATE (UPLOAD FILE) =================
exports.createDokumen = async (req, res) => {
  try {
    const { id_peminjaman, jenis_dokumen } = req.body;

    const filePath = req.file ? req.file.path : null;

    const data = await prisma.dokumen.create({
      data: {
        id_peminjaman: parseInt(id_peminjaman),
        file_path: filePath,
        jenis_dokumen
      }
    });

    res.json({
      message: "Dokumen berhasil diupload",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= UPDATE =================
exports.updateDokumen = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    let updateData = {
      jenis_dokumen: req.body.jenis_dokumen
    };

    if (req.file) {
      updateData.file_path = req.file.path;
    }

    const data = await prisma.dokumen.update({
      where: { id_dokumen: id },
      data: updateData
    });

    res.json({
      message: "Dokumen berhasil diupdate",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= DELETE =================
exports.deleteDokumen = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.dokumen.delete({
      where: { id_dokumen: id }
    });

    res.json({
      message: "Dokumen berhasil dihapus"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
