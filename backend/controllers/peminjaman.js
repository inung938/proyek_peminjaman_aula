const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ================= GET ALL =================
exports.getallPeminjaman = async (req, res) => {
  try {
    const data = await prisma.peminjaman.findMany({
      include: {
        user: { select: { id_user: true, nama: true } },
        aula: { select: { id_aula: true, nama_aula: true } },
        dokumen: true
      },
      orderBy: {
        id_peminjaman: 'desc'
      }
    });

    return res.status(200).json({
      success: true,
      message: "Data peminjaman berhasil diambil",
      data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data",
      error: error.message
    });
  }
};


// ================= GET BY ID =================
exports.getbyidPeminjaman = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.peminjaman.findUnique({
      where: { id_peminjaman: id },
      include: {
        user: true,
        aula: true,
        dokumen: true
      }
    });

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Data tidak ditemukan"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Detail peminjaman",
      data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan",
      error: error.message
    });
  }
};


// ================= CREATE =================
exports.createPeminjaman = async (req, res) => {
  try {
    const {
      id_user,
      id_aula,
      tanggal_mulai,
      tanggal_selesai,
      keperluan
    } = req.body;

    // VALIDASI INPUT
    if (!id_user || !id_aula || !tanggal_mulai || !tanggal_selesai) {
      return res.status(400).json({
        success: false,
        message: "Semua field wajib diisi"
      });
    }

    // VALIDASI TANGGAL
    if (new Date(tanggal_mulai) >= new Date(tanggal_selesai)) {
      return res.status(400).json({
        success: false,
        message: "Tanggal selesai harus lebih besar dari tanggal mulai"
      });
    }

    // CEK BENTROK (HANYA YANG AKTIF)
    const bentrok = await prisma.peminjaman.findFirst({
      where: {
        id_aula,
        status: {
          in: ['PROSES', 'DITERIMA']
        },
        tanggal_mulai: { lte: new Date(tanggal_selesai) },
        tanggal_selesai: { gte: new Date(tanggal_mulai) }
      }
    });

    if (bentrok) {
      return res.status(400).json({
        success: false,
        message: "Jadwal bentrok dengan peminjaman lain"
      });
    }

    const data = await prisma.peminjaman.create({
      data: {
        id_user,
        id_aula,
        tanggal_mulai: new Date(tanggal_mulai),
        tanggal_selesai: new Date(tanggal_selesai),
        keperluan,
        status: 'PROSES' // ✅ default wajib
      }
    });

    // ✅ Otomatis menambahkan jadwal di admin
    await prisma.jadwal.create({
      data: {
        id_aula: id_aula,
        tanggal: new Date(tanggal_mulai),
        jam_mulai: new Date(tanggal_mulai),
        jam_selesai: new Date(tanggal_selesai),
        status: 'BELUMDIMULAI'
      }
    });

    return res.status(201).json({
      success: true,
      message: "Peminjaman berhasil dibuat dan jadwal ditambahkan",
      data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal membuat peminjaman",
      error: error.message
    });
  }
};


// ================= UPDATE =================
exports.updatePeminjaman = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const {
      tanggal_mulai,
      tanggal_selesai,
      keperluan
    } = req.body;

    const data = await prisma.peminjaman.update({
      where: { id_peminjaman: id },
      data: {
        ...(tanggal_mulai && { tanggal_mulai: new Date(tanggal_mulai) }),
        ...(tanggal_selesai && { tanggal_selesai: new Date(tanggal_selesai) }),
        ...(keperluan && { keperluan })
      }
    });

    return res.status(200).json({
      success: true,
      message: "Peminjaman berhasil diupdate",
      data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal update",
      error: error.message
    });
  }
};


// ================= UPDATE STATUS (ADMIN) =================
exports.updateStatus = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    const validStatus = ['PROSES', 'DITERIMA', 'DITOLAK'];

    if (!validStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status tidak valid"
      });
    }

    const data = await prisma.peminjaman.update({
      where: { id_peminjaman: id },
      data: { status }
    });

    // ✅ Sinkronisasi Jadwal berdasarkan Status Peminjaman
    if (status === 'DITOLAK') {
      const matchingJadwal = await prisma.jadwal.findFirst({
        where: {
          id_aula: data.id_aula,
          tanggal: data.tanggal_mulai
        }
      });
      if (matchingJadwal) {
        await prisma.jadwal.delete({
          where: { id_jadwal: matchingJadwal.id_jadwal }
        });
      }
    } else if (status === 'DITERIMA' || status === 'PROSES') {
      const matchingJadwal = await prisma.jadwal.findFirst({
        where: {
          id_aula: data.id_aula,
          tanggal: data.tanggal_mulai
        }
      });
      if (!matchingJadwal) {
        await prisma.jadwal.create({
          data: {
            id_aula: data.id_aula,
            tanggal: data.tanggal_mulai,
            jam_mulai: data.tanggal_mulai,
            jam_selesai: data.tanggal_selesai,
            status: 'BELUMDIMULAI'
          }
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Status berhasil diupdate dan jadwal disinkronkan",
      data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal update status",
      error: error.message
    });
  }
};


// ================= DELETE =================
exports.deletePeminjaman = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const data = await prisma.peminjaman.findUnique({
      where: { id_peminjaman: id }
    });

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Data tidak ditemukan"
      });
    }

    // Hapus dokumen terkait
    await prisma.dokumen.deleteMany({
      where: { id_peminjaman: id }
    });

    // Cari dan hapus jadwal terkait
    const matchingJadwal = await prisma.jadwal.findFirst({
      where: {
        id_aula: data.id_aula,
        tanggal: data.tanggal_mulai
      }
    });
    if (matchingJadwal) {
      await prisma.jadwal.delete({
        where: { id_jadwal: matchingJadwal.id_jadwal }
      });
    }

    await prisma.peminjaman.delete({
      where: { id_peminjaman: id }
    });

    return res.status(200).json({
      success: true,
      message: "Peminjaman, dokumen, dan jadwal terkait berhasil dihapus"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal menghapus",
      error: error.message
    });
  }
};

// ================= RECENT =================
exports.getRecentPeminjaman = async (req, res) => {
  try {
    const data = await prisma.peminjaman.findMany({
      include: {
        user: { select: { nama: true } },
        aula: { select: { nama_aula: true } }
      },
      orderBy: {
        tanggal_mulai: 'desc'
      },
      take: 5
    });

    // ✅ FORMAT DATA + STATUS
    const result = data.map(item => {
      let statusLabel = '';

      if (item.status === 'PROSES') statusLabel = 'Menunggu';
      else if (item.status === 'DITERIMA') statusLabel = 'Disetujui';
      else if (item.status === 'DITOLAK') statusLabel = 'Ditolak';

      return {
        id: `PMJ-${item.id_peminjaman}`,
        peminjam: item.user?.nama || '-',
        aula: item.aula?.nama_aula || '-',

        tanggal: new Date(item.tanggal_mulai)
          .toLocaleDateString('id-ID'),

        // 🔥 status asli (untuk logic frontend)
        status: item.status,

        // 🔥 status label (untuk tampilan)
        statusLabel
      };
    });

    return res.status(200).json({
      success: true,
      message: "Data terbaru",
      data: result
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data terbaru",
      error: error.message
    });
  }
};