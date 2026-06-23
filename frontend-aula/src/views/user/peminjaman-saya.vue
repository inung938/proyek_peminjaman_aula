<template>
  <div class="my-bookings-container">
    <div class="header-section">
      <div class="title-area">
        <h3>Peminjaman Saya</h3>
        <p>Lihat status dan riwayat semua peminjaman aula yang Anda ajukan.</p>
      </div>
      <div class="filters">
        <select v-model="filterStatus">
          <option value="Semua">Semua Status</option>
          <option value="PROSES">Menunggu</option>
          <option value="DITERIMA">Disetujui</option>
          <option value="DITOLAK">Ditolak</option>
        </select>
      </div>
    </div>

    <div class="bookings-grid">
      <div class="booking-card" v-for="(item, index) in filteredBookings" :key="index">
        <div class="card-header">
          <div class="aula-info">
            <div class="icon">🏢</div>
            <h4>{{ item.aula }}</h4>
          </div>
          <span :class="['badge', getBadgeClass(item.status)]">
            {{ item.statusLabel }}
          </span>
        </div>
        
        <div class="card-body">
          <div class="detail-row">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>{{ item.tanggal }}</span>
          </div>
          <div class="detail-row">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            <span>{{ item.waktuMulai }} - {{ item.waktuSelesai }}</span>
          </div>
          <div class="detail-row">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            <span class="truncate">{{ item.tujuan }}</span>
          </div>
        </div>

        <div class="card-footer">
          <button class="btn-detail" @click="viewDetail(item)">Lihat Detail</button>
          <button 
            v-if="item.status === 'PROSES'" 
            class="btn-cancel" 
            @click="cancelBooking(item)">
            Batalkan
          </button>

          <button 
            v-if="item.status === 'DITERIMA'" 
            class="btn-download" 
            @click="generatePDF(item)">
            Download Surat
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="filteredBookings.length === 0" class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <p>Tidak ada data peminjaman yang sesuai.</p>
      </div>
    </div>

    <!-- Modal Detail Peminjaman -->
    <div v-if="showDetailModal" class="modal-overlay" @click.self="closeDetailModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Detail Peminjaman Saya</h3>
          <button class="close-btn" @click="closeDetailModal">×</button>
        </div>
        <div class="modal-body" v-if="selectedBooking">
          <div class="detail-item">
            <span class="label">Nama Pemohon:</span>
            <span class="value">{{ selectedBooking.pemohon }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Aula:</span>
            <span class="value">{{ selectedBooking.aula }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Keperluan:</span>
            <span class="value">{{ selectedBooking.tujuan }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Tanggal Kegiatan:</span>
            <span class="value">{{ selectedBooking.tanggal }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Waktu:</span>
            <span class="value">{{ selectedBooking.waktuMulai }} - {{ selectedBooking.waktuSelesai }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Status:</span>
            <span class="badge" :class="getBadgeClass(selectedBooking.status)">
              {{ selectedBooking.statusLabel }}
            </span>
          </div>
        </div>
        <div class="modal-footer">
          <button 
            v-if="selectedBooking?.status === 'DITERIMA'" 
            class="btn-download"
            @click="generatePDF(selectedBooking)">
            Download Surat
          </button>
          <button class="btn-cancel" @click="closeDetailModal" style="flex: none; background: white; border: 1px solid #cbd5e1; color: #64748b; padding: 10px 20px;">Tutup</button>
        </div>
      </div>
    </div>

    <!-- Hidden Template for PDF Generation -->
    <div style="display: none;">
      <div ref="pdfTemplate" class="pdf-container">
        <div class="pdf-header">
          <div class="pdf-logo">
            <img src="/unira.png.webp" alt="Logo" style="width: 80px; height: auto;" onerror="this.style.display='none'" />
          </div>
          <div class="pdf-kop">
            <h2>UNIVERSITAS RAHARJA</h2>
            <h3>BIRO ADMINISTRASI UMUM DAN FASILITAS</h3>
            <p>Jl. Jenderal Sudirman No. 40, Modernland, Tangerang, Banten 15117</p>
            <p>Telp: (021) 5529692 | Email: info@raharja.info</p>
          </div>
        </div>
        <hr class="pdf-divider" />
        <div class="pdf-title">
          <h4>SURAT IZIN PEMINJAMAN AULA</h4>
          <p>Nomor: {{ generateSuratNumber() }}/BAUF/{{ new Date().getFullYear() }}</p>
        </div>
        <div class="pdf-content" v-if="selectedPdfBooking">
          <p>Yang bertanda tangan di bawah ini, Kepala Biro Administrasi Umum dan Fasilitas Universitas Raharja, memberikan izin peminjaman fasilitas kepada:</p>
          <table class="pdf-table-info">
            <tr><td width="150">Nama/Organisasi</td><td width="10">:</td><td><strong>{{ selectedPdfBooking.pemohon }}</strong></td></tr>
            <tr><td>Fasilitas/Aula</td><td>:</td><td>{{ selectedPdfBooking.aula }}</td></tr>
            <tr><td>Keperluan</td><td>:</td><td>{{ selectedPdfBooking.tujuan }}</td></tr>
            <tr><td>Hari/Tanggal</td><td>:</td><td>{{ selectedPdfBooking.tanggal }}</td></tr>
            <tr><td>Waktu</td><td>:</td><td>{{ selectedPdfBooking.waktuMulai }} - {{ selectedPdfBooking.waktuSelesai }} WIB</td></tr>
          </table>
          <p>Dengan ketentuan sebagai berikut:</p>
          <ol class="pdf-rules">
            <li>Menjaga kebersihan dan fasilitas yang ada di dalam aula.</li>
            <li>Tidak melakukan perubahan tata letak fasilitas tanpa izin.</li>
            <li>Bertanggung jawab atas segala kerusakan yang terjadi selama masa peminjaman.</li>
            <li>Segera melapor setelah kegiatan selesai.</li>
          </ol>
          <p>Demikian surat izin ini dibuat agar dapat dipergunakan sebagaimana mestinya.</p>
        </div>
        <div class="pdf-signature">
          <p>Tangerang, {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
          <p>Mengetahui,</p>
          <p style="margin-top: 60px;"><strong>Kepala BAUF</strong></p>
          <p>NIP. 19800101 200501 1 001</p>
        </div>
      </div>
    </div>

  </div>
</template>
<script>
import html2pdf from 'html2pdf.js';
import api from '../../services/api';

export default {
  data() {
    return {
      filterStatus: 'Semua',
      bookings: [],
      showDetailModal: false,
      selectedBooking: null,
      selectedPdfBooking: null
    }
  },

  async mounted() {
    await this.fetchMyBookings();
  },

  computed: {
    filteredBookings() {
      if (this.filterStatus === 'Semua') return this.bookings;

      return this.bookings.filter(b => b.status === this.filterStatus);
    }
  },

  methods: {

    // ================= FETCH DATA =================
    async fetchMyBookings() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');

    if (!user?.id_user || !token) return;

    const res = await api.get('/peminjaman/get-all', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    // ✅ FIX DI SINI
    const allData = res.data.data || [];

    // DEBUG (WAJIB COBA)
    console.log("ALL DATA:", allData);

    const myData = allData.filter(
      item => item.id_user === user.id_user
    );

    console.log("MY DATA:", myData);

    this.bookings = myData.map(item => ({
      id: item.id_peminjaman,
      aula: item.aula?.nama_aula || 'Aula',

      tanggal: new Date(item.tanggal_mulai)
        .toLocaleDateString('id-ID', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),

      waktuMulai: new Date(item.tanggal_mulai)
        .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),

      waktuSelesai: new Date(item.tanggal_selesai)
        .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),

      tujuan: item.keperluan || '-',

      status: item.status,
      statusLabel: this.formatStatus(item.status),

      pemohon: item.user?.nama || user.nama || 'Pengguna'
    })).reverse();

  } catch (err) {
    console.error("Gagal mengambil data peminjaman", err);

    // DEBUG LEBIH DETAIL
    if (err.response) {
      console.log("ERROR RESPONSE:", err.response.data);
    }
  }
},

    // ================= FORMAT STATUS =================
    formatStatus(status) {
      if (status === 'DITERIMA') return 'Disetujui';
      if (status === 'PROSES') return 'Menunggu';
      if (status === 'DITOLAK') return 'Ditolak';
      return status;
    },

    // ================= BADGE =================
    getBadgeClass(status) {
      if (status === 'DITERIMA') return 'badge-success';
      if (status === 'PROSES') return 'badge-warning';
      if (status === 'DITOLAK') return 'badge-danger';
      return '';
    },

    // ================= MODAL =================
    viewDetail(item) {
      this.selectedBooking = item;
      this.showDetailModal = true;
    },

    closeDetailModal() {
      this.showDetailModal = false;
      setTimeout(() => {
        this.selectedBooking = null;
      }, 200);
    },

    // ================= PDF =================
    generateSuratNumber() {
      return String(Math.floor(Math.random() * 900) + 100).padStart(3, '0');
    },

    async generatePDF(booking) {
      this.selectedPdfBooking = booking;
      await this.$nextTick();

      const element = this.$refs.pdfTemplate;

      const opt = {
        margin: [20, 20, 20, 20],
        filename: `Surat_Izin_${booking.aula.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      html2pdf().set(opt).from(element).save().then(() => {
        this.selectedPdfBooking = null;
      });
    },

    // ================= CANCEL =================
    async cancelBooking(item) {
      if (!confirm('Apakah Anda yakin ingin membatalkan pengajuan ini?')) return;

      try {
        const token = localStorage.getItem('token');

        await api.delete(`/peminjaman/delete/${item.id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        this.bookings = this.bookings.filter(b => b.id !== item.id);

        alert("Peminjaman berhasil dibatalkan.");
      } catch (err) {
        console.error(err);

        if (err.response?.data?.message) {
          alert(err.response.data.message);
        } else {
          alert("Gagal terhubung ke server.");
        }
      }
    }
  }
}
</script>

<style scoped>
.my-bookings-container {
  background: white;
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
  width: 100%;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 24px;
}

.title-area h3 {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 8px;
}

.title-area p {
  color: #64748b;
  font-size: 15px;
}

.filters select {
  padding: 10px 16px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font-size: 14px;
  font-weight: 500;
  outline: none;
  cursor: pointer;
}

.bookings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.booking-card {
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px;
  background: white;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.booking-card:hover {
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  transform: translateY(-3px);
  border-color: #cbd5e1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.aula-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.aula-info .icon {
  width: 40px;
  height: 40px;
  background: #f1f5f9;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.aula-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.badge-success { background: #dcfce7; color: #16a34a; }
.badge-warning { background: #fef3c7; color: #d97706; }
.badge-danger { background: #fee2e2; color: #dc2626; }

.card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
  flex: 1;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
  font-size: 14px;
}

.detail-row svg {
  color: #94a3b8;
  flex-shrink: 0;
}

.truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.card-footer {
  display: flex;
  gap: 12px;
  border-top: 1px dashed #e2e8f0;
  padding-top: 16px;
}

.btn-detail {
  flex: 1;
  background: #f8fafc;
  color: #475569;
  border: 1px solid #e2e8f0;
  padding: 10px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-detail:hover {
  background: #e2e8f0;
  color: #334155;
}

.btn-cancel {
  flex: 1;
  background: #fee2e2;
  color: #ef4444;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #fecaca;
}

.btn-download {
  flex: 1;
  background: #ffedd5;
  color: #ea580c;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-download:hover {
  background: #fed7aa;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-content {
  background: white;
  width: 100%;
  max-width: 500px;
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 16px;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #64748b;
  cursor: pointer;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item .label {
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
}

.detail-item .value {
  font-size: 15px;
  color: #0f172a;
  font-weight: 500;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* PDF Template Styles */
.pdf-container {
  font-family: 'Times New Roman', Times, serif;
  color: #000;
  line-height: 1.5;
  background: white;
  padding: 20px;
}

.pdf-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 10px;
}

.pdf-logo {
  width: 80px;
}

.pdf-kop {
  flex: 1;
  text-align: center;
}

.pdf-kop h2 {
  font-size: 20px;
  font-weight: bold;
  margin: 0 0 5px 0;
}

.pdf-kop h3 {
  font-size: 16px;
  font-weight: bold;
  margin: 0 0 5px 0;
}

.pdf-kop p {
  font-size: 12px;
  margin: 0;
}

.pdf-divider {
  border: 0;
  border-top: 3px solid #000;
  border-bottom: 1px solid #000;
  height: 2px;
  margin-bottom: 20px;
}

.pdf-title {
  text-align: center;
  margin-bottom: 30px;
}

.pdf-title h4 {
  font-size: 16px;
  text-decoration: underline;
  margin: 0 0 5px 0;
}

.pdf-title p {
  font-size: 12px;
  margin: 0;
}

.pdf-content p {
  text-indent: 30px;
  text-align: justify;
  margin-bottom: 15px;
}

.pdf-table-info {
  width: 80%;
  margin: 0 auto 20px auto;
  border-collapse: collapse;
}

.pdf-table-info td {
  padding: 5px;
  vertical-align: top;
}

.pdf-rules {
  margin-left: 30px;
  margin-bottom: 20px;
}

.pdf-rules li {
  margin-bottom: 5px;
  text-align: justify;
}

.pdf-signature {
  margin-top: 40px;
  width: 250px;
  float: right;
  text-align: center;
}

.pdf-signature p {
  margin: 0 0 5px 0;
}

.empty-state {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #94a3b8;
  gap: 16px;
}

.empty-state p {
  font-size: 16px;
  font-weight: 500;
}

@media (max-width: 640px) {
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}
</style>
