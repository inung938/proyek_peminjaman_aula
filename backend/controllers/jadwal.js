const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


// ================= GET ALL (SEMUA USER) =================
exports.getallJadwal = async (req, res) => {
  try {
    const data = await prisma.jadwal.findMany({
      include: {
        aula: true
      },
      orderBy: {
        tanggal: 'asc'
      }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= GET BY ID =================
exports.getbyidJadwal = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.jadwal.findUnique({
      where: { id_jadwal: id },
      include: { aula: true }
    });

    if (!data) {
      return res.status(404).json({ message: "Jadwal tidak ditemukan" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= CREATE (ADMIN ONLY) =================
exports.createJadwal = async (req, res) => {
  try {
    const { id_aula, tanggal, jam_mulai, jam_selesai } = req.body;

    // 🔥 VALIDASI BENTROK JADWAL
    const bentrok = await prisma.jadwal.findFirst({
      where: {
        id_aula,
        tanggal: new Date(tanggal),
        jam_mulai: { lte: new Date(jam_selesai) },
        jam_selesai: { gte: new Date(jam_mulai) }
      }
    });

    if (bentrok) {
      return res.status(400).json({
        message: "Jadwal bentrok dengan jadwal lain!"
      });
    }

    const data = await prisma.jadwal.create({
      data: {
        id_aula,
        tanggal: new Date(tanggal),
        jam_mulai: new Date(jam_mulai),
        jam_selesai: new Date(jam_selesai)
      }
    });

    res.json({
      message: "Jadwal berhasil dibuat (ADMIN)",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= UPDATE (ADMIN ONLY) =================
exports.updateJadwal = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.jadwal.update({
      where: { id_jadwal: id },
      data: req.body
    });

    res.json({
      message: "Jadwal berhasil diupdate (ADMIN)",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= DELETE (ADMIN ONLY) =================
exports.deleteJadwal = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.jadwal.delete({
      where: { id_jadwal: id }
    });

    res.json({
      message: "Jadwal berhasil dihapus (ADMIN)"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
