const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


// ================= GET ALL =================
exports.getallAula = async (req, res) => {
  try {
    const data = await prisma.aula.findMany({
      include: {
        jadwal: true,
        peminjaman: true
      }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= GET BY ID =================
exports.getbyidAula = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.aula.findUnique({
      where: { id_aula: id },
      include: {
        jadwal: true,
        peminjaman: true
      }
    });

    if (!data) {
      return res.status(404).json({ message: "Aula tidak ditemukan" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= CREATE =================
exports.createAula = async (req, res) => {
  try {
    const { nama_aula, kapasitas, lokasi, fasilitas, foto } = req.body;

    const data = await prisma.aula.create({
      data: {
        nama_aula,
        kapasitas,
        lokasi,
        fasilitas,
        foto
      }
    });

    res.json({
      message: "Aula berhasil ditambahkan",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= UPDATE =================
exports.updateAula = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.aula.update({
      where: { id_aula: id },
      data: req.body
    });

    res.json({
      message: "Aula berhasil diupdate",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= DELETE =================
exports.deleteAula = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.aula.delete({
      where: { id_aula: id }
    });

    res.json({
      message: "Aula berhasil dihapus"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
