<template>
  <div class="form-container">
    <div class="form-header">
      <h3>Formulir Pengajuan Peminjaman Aula</h3>
      <p>Silakan isi detail kegiatan Anda dengan lengkap dan benar.</p>
    </div>
    
    <form @submit.prevent="submitForm" class="booking-form">
      <div class="form-group">
        <label>Nama Pemohon / Organisasi</label>
        <input type="text" v-model="form.nama" placeholder="Masukkan nama atau nama organisasi" required />
      </div>

      <div class="form-group">
        <label>Pilih Aula</label>
        <select v-model="form.id_aula" required>
          <option value="" disabled>-- Pilih Aula --</option>
          <option v-for="aula in aulas" :key="aula.id_aula" :value="aula.id_aula">
            {{ aula.nama_aula }}
          </option>
        </select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Tanggal Kegiatan</label>
          <input type="date" v-model="form.tanggal" required />
        </div>
        <div class="form-group">
          <label>Waktu Kegiatan</label>
          <div class="time-inputs">
            <input type="time" v-model="form.waktuMulai" required />
            <span>s/d</span>
            <input type="time" v-model="form.waktuSelesai" required />
          </div>
        </div>
      </div>

      <div class="form-group">
        <label>Tujuan Peminjaman</label>
        <textarea v-model="form.tujuan" rows="4" placeholder="Jelaskan secara singkat tujuan atau deskripsi kegiatan Anda" required></textarea>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-cancel" @click="$emit('cancel')">Batal</button>
        <button type="submit" class="btn-submit">Ajukan Peminjaman</button>
      </div>
    </form>
  </div>
</template>

<script>
import api from '../../services/api'

export default {
  data() {
    return {
      aulas: [],
      form: {
        nama: '',
        id_aula: '',
        tanggal: '',
        waktuMulai: '',
        waktuSelesai: '',
        tujuan: ''
      }
    }
  },
  async mounted() {
    await this.fetchAulas();
  },
  methods: {
    async fetchAulas() {
      try {
        const response = await api.get('/aula/get-all');
        this.aulas = response.data;
      } catch (err) {
        console.error("Gagal mengambil data aula", err);
      }
    },
    async submitForm() {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        if (!user.id_user) {
          alert('Anda harus login terlebih dahulu!');
          return;
        }

        // Gabungkan tanggal dan waktu menjadi ISO string
        const tanggalMulai = new Date(`${this.form.tanggal}T${this.form.waktuMulai}`).toISOString();
        const tanggalSelesai = new Date(`${this.form.tanggal}T${this.form.waktuSelesai}`).toISOString();

        const response = await api.post('/peminjaman/create', {
          id_user: user.id_user,
          id_aula: this.form.id_aula,
          tanggal_mulai: tanggalMulai,
          tanggal_selesai: tanggalSelesai,
          keperluan: this.form.tujuan
        });

        alert("Pengajuan berhasil dibuat!");
        this.$emit('submit', response.data.data);
        // Reset form
        this.form = {
          nama: '', id_aula: '', tanggal: '', waktuMulai: '', waktuSelesai: '', tujuan: ''
        };
      } catch (err) {
        console.error(err);
        if (err.response && err.response.data) {
          alert(err.response.data.message || "Gagal membuat pengajuan");
        } else {
          alert("Gagal terhubung ke server");
        }
      }
    }
  }
}
</script>

<style scoped>
.form-container {
  background: white;
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
  max-width: 800px;
  margin: 0 auto;
}

.form-header {
  margin-bottom: 32px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 20px;
}

.form-header h3 {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 8px;
}

.form-header p {
  color: #64748b;
  font-size: 15px;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

label {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

input, select, textarea {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  font-size: 15px;
  color: #0f172a;
  background: #f8fafc;
  transition: all 0.3s ease;
  font-family: inherit;
}

input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: #6366f1;
  background: white;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.time-inputs {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time-inputs span {
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
}

button {
  padding: 14px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel {
  background: white;
  border: 1px solid #cbd5e1;
  color: #64748b;
}

.btn-cancel:hover {
  background: #f1f5f9;
  color: #334155;
}

.btn-submit {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  color: white;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
}

.btn-submit:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(99, 102, 241, 0.3);
}

@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
