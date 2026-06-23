const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// GET STATS
exports.getStats = async (req, res) => {
  try {
    const users = await prisma.user.count()
    const aula = await prisma.aula.count()
    const peminjaman = await prisma.peminjaman.count()
    const jadwal = await prisma.jadwal.count()

    res.json({
      users,
      aula,
      peminjaman,
      jadwal
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}