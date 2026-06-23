const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const logActivity = async (id_user, aktivitas) => {
  try {
    await prisma.logaktivitas.create({
      data: {
        id_user,
        aktivitas
      }
    });
  } catch (error) {
    console.error("Gagal log aktivitas:", error.message);
  }
};

module.exports = logActivity;