const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const logActivity = require('../utils/logActivity');

const prisma = new PrismaClient();
const SECRET_KEY = "secret123"; // nanti pindah ke .env

// ================= REGISTER =================
exports.registerUser = async (req, res) => {
  try {
    const { nama, nim, email, password } = req.body;

    // cek user sudah ada
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email },
          { nim: nim }
        ]
      }
    });

    if (existing) {
      return res.json({ message: "Email atau NIM sudah terdaftar" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        nama,
        nim,
        email,
        password: hashedPassword
      }
    });

    res.json({
      message: "Register berhasil",
      user
    });

  } catch (error) {
    res.json({ error: error.message });
  }
};


// ================= LOGIN =================
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        message: "User tidak ditemukan"
      });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({
        message: "Password salah"
      });
    }

    const token = jwt.sign(
      {
        id: user.id_user,
        role: user.role
      },
      SECRET_KEY,
      { expiresIn: '1d' }
    );

    await logActivity(user.id_user, "Login ke sistem");

    res.status(200).json({
      message: "Login berhasil",
      token,
      user
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};