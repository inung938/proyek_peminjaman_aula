const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// jalan setiap 1 menit
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();

    const semuaJadwal = await prisma.jadwal.findMany();

    for (const j of semuaJadwal) {
      // gabungkan tanggal + jam
      const mulai = new Date(j.tanggal);
      mulai.setHours(new Date(j.jam_mulai).getHours());
      mulai.setMinutes(new Date(j.jam_mulai).getMinutes());

      const selesai = new Date(j.tanggal);
      selesai.setHours(new Date(j.jam_selesai).getHours());
      selesai.setMinutes(new Date(j.jam_selesai).getMinutes());

      let statusBaru = j.status;

      if (now < mulai) {
        statusBaru = 'BELUMDIMULAI';
      } else if (now >= mulai && now <= selesai) {
        statusBaru = 'BERLANGSUNG';
      } else if (now > selesai) {
        statusBaru = 'SELESAI';
      }

      // update hanya kalau berubah
      if (statusBaru !== j.status) {
        await prisma.jadwal.update({
          where: { id_jadwal: j.id_jadwal },
          data: { status: statusBaru }
        });

        console.log(`Jadwal ${j.id_jadwal} update ke ${statusBaru}`);
      }
    }

  } catch (error) {
    console.error("Error update status:", error.message);
  }
});