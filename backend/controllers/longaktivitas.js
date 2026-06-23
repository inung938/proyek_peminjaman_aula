const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ================= GET ALL =================
exports.getallAktivitas = async (req, res) => {
  try {
    const data = await prisma.logaktivitas.findMany({
      include: {
        user: true
      },
      orderBy: {
        waktu: 'desc'
      }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= GET BY USER =================
exports.getbyidAktivitas = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.logaktivitas.findMany({
      where: { id_user: id },
      orderBy: { waktu: 'desc' }
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= CREATE MANUAL =================
exports.createAktivitas = async (req, res) => {
  try {
    const { id_user, aktivitas } = req.body;

    const data = await prisma.logaktivitas.create({
      data: {
        id_user,
        aktivitas
      }
    });

    res.json({
      message: "Log berhasil ditambahkan",
      data
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= DELETE =================
exports.deleteAktivitas = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.logaktivitas.delete({
      where: { id_log: id }
    });

    res.json({ message: "Log berhasil dihapus" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
