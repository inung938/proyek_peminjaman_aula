<template>
  <div class="all-bookings-container">
    <div class="header-section">
      <div class="title-area">
        <h3>Seluruh Riwayat Peminjaman</h3>
        <p>Daftar riwayat peminjaman aula dari semua pengguna sistem.</p>
      </div>
      <div class="filters">
        <input type="text" v-model="searchQuery" placeholder="Cari nama pemohon atau aula..." class="search-input" />
        <select v-model="filterStatus">
          <option value="Semua">Semua Status</option>
          <option value="MENUNGGU">Menunggu</option>
          <option value="DISETUJUI">Disetujui</option>
          <option value="DITOLAK">Ditolak</option>
        </select>
      </div>
    </div>

    <div class="table-container">
      <table class="modern-table">
        <thead>
          <tr>
            <th>Nama Aula</th>
            <th>Pemohon</th>
            <th>Tanggal</th>
            <th>Waktu</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="booking in filteredBookings" :key="booking.id">
            <td>
              <div class="aula-info">
                <div class="aula-icon">{{ booking.icon }}</div>
                <span class="aula-name">{{ booking.aula }}</span>
              </div>
            </td>
            <td><strong>{{ booking.pemohon }}</strong></td>
            <td>{{ booking.tanggal }}</td>
            <td>{{ booking.waktu }}</td>
            <td>
              <span class="badge" :class="{
                'badge-success': booking.status === 'DISETUJUI',
                'badge-warning': booking.status === 'MENUNGGU',
                'badge-danger': booking.status === 'DITOLAK'
              }">{{ booking.status }}</span>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon detail" @click="openDetailModal(booking)" title="Lihat Detail">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </button>
                <template v-if="userRole === 'ADMIN'">
                  <button v-if="booking.status === 'MENUNGGU'" class="btn-icon approve" @click="updateStatus(booking.id, 'DISETUJUI')" title="Setujui">✓</button>
                  <button v-if="booking.status === 'MENUNGGU'" class="btn-icon reject" @click="updateStatus(booking.id, 'DITOLAK')" title="Tolak">✗</button>
                </template>
                <button v-if="booking.status === 'DISETUJUI'" class="btn-icon download" @click="generatePDF(booking)" title="Download Surat Izin">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="filteredBookings.length === 0">
            <td colspan="6" class="empty-state">
              Tidak ada riwayat peminjaman yang sesuai.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Detail Peminjaman -->
    <div v-if="showDetailModal" class="modal-overlay" @click.self="closeDetailModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Detail Peminjaman</h3>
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
            <span class="value">{{ selectedBooking.keperluan }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Tanggal Kegiatan:</span>
            <span class="value">{{ selectedBooking.tanggal }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Waktu:</span>
            <span class="value">{{ selectedBooking.waktu }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Status:</span>
            <span class="badge" :class="{
              'badge-success': selectedBooking.status === 'DISETUJUI',
              'badge-warning': selectedBooking.status === 'MENUNGGU',
              'badge-danger': selectedBooking.status === 'DITOLAK'
            }">{{ selectedBooking.status }}</span>
          </div>
        </div>
        <div class="modal-footer">
          <button v-if="userRole === 'ADMIN' && selectedBooking?.status === 'MENUNGGU'" class="btn-submit" @click="updateStatus(selectedBooking.id, 'DISETUJUI'); closeDetailModal();">Setujui Peminjaman</button>
          <button v-if="selectedBooking?.status === 'DISETUJUI'" class="btn-submit" @click="generatePDF(selectedBooking)">Download Surat Izin</button>
          <button class="btn-cancel" @click="closeDetailModal">Tutup</button>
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
            <tr><td>Keperluan</td><td>:</td><td>{{ selectedPdfBooking.keperluan }}</td></tr>
            <tr><td>Hari/Tanggal</td><td>:</td><td>{{ selectedPdfBooking.tanggal }}</td></tr>
            <tr><td>Waktu</td><td>:</td><td>{{ selectedPdfBooking.waktu }} WIB</td></tr>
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
      searchQuery: '',
      filterStatus: 'Semua',
      allBookings: [],
      userRole: JSON.parse(localStorage.getItem('user') || '{}').role || 'USER',
      showDetailModal: false,
      selectedBooking: null,
      selectedPdfBooking: null
    }
  },
  async mounted() {
    await this.fetchAllBookings();
  },
  computed: {
    filteredBookings() {
      return this.allBookings.filter(b => {
        const matchStatus = this.filterStatus === 'Semua' || b.status === this.filterStatus;
        const matchSearch = b.pemohon.toLowerCase().includes(this.searchQuery.toLowerCase()) || 
                            b.aula.toLowerCase().includes(this.searchQuery.toLowerCase());
        return matchStatus && matchSearch;
      });
    }
  },
  methods: {
    async fetchAllBookings() {
      try {
        const response = await api.get('/peminjaman/get-all');
        const data = response.data;
        this.allBookings = data.map(item => ({
            id: item.id_peminjaman,
            aula: item.aula?.nama_aula || 'Aula',
            icon: '🏛️',
            pemohon: item.user?.nama || 'Pengguna',
            tanggal: new Date(item.tanggal_mulai).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
            waktu: `${new Date(item.tanggal_mulai).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} - ${new Date(item.tanggal_selesai).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}`,
            status: item.status,
            keperluan: item.keperluan || 'Kegiatan Umum'
          })).reverse();
        
      } catch (err) {
        console.error("Gagal mengambil seluruh data peminjaman", err);
      }
    },
    openDetailModal(booking) {
      this.selectedBooking = booking;
      this.showDetailModal = true;
    },
    closeDetailModal() {
      this.showDetailModal = false;
      setTimeout(() => { this.selectedBooking = null; }, 200);
    },
    generateSuratNumber() {
      // Meng-generate nomor surat acak atau dari ID untuk demo
      return String(Math.floor(Math.random() * 900) + 100).padStart(3, '0');
    },
    async generatePDF(booking) {
      this.selectedPdfBooking = booking;
      // Beri waktu sebentar agar vue meng-update DOM hidden pdfTemplate
      await this.$nextTick();
      
      const element = this.$refs.pdfTemplate;
      const opt = {
        margin:       [20, 20, 20, 20],
        filename:     `Surat_Izin_${booking.aula.replace(/\s+/g, '_')}_${booking.pemohon.replace(/\s+/g, '_')}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      html2pdf().set(opt).from(element).save().then(() => {
        this.selectedPdfBooking = null;
      });
    },
    async updateStatus(id, newStatus) {
      if (!confirm(`Apakah Anda yakin ingin mengubah status menjadi ${newStatus}?`)) return;
      try {
        await api.patch(`/peminjaman/update-status/${id}/status`, { status: newStatus });
        alert("Status berhasil diperbarui!");
        await this.fetchAllBookings(); // Refresh data
      } catch (err) {
        console.error(err);
        if (err.response && err.response.data) {
          alert(err.response.data.message || "Gagal memperbarui status.");
        } else {
          alert("Gagal terhubung ke server.");
        }
      }
    }
  }
}
</script>

<style scoped>
.all-bookings-container {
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
  align-items: flex-end;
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

.filters {
  display: flex;
  gap: 16px;
}

.search-input, .filters select {
  padding: 10px 16px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

.search-input {
  width: 250px;
}

.search-input:focus, .filters select:focus {
  border-color: #6366f1;
  background: white;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.table-container {
  overflow-x: auto;
}

.modern-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 800px;
}

.modern-table th {
  text-align: left;
  padding: 16px;
  font-size: 13px;
  text-transform: uppercase;
  color: #64748b;
  font-weight: 600;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.modern-table th:first-child { border-top-left-radius: 12px; border-bottom-left-radius: 12px; }
.modern-table th:last-child { border-top-right-radius: 12px; border-bottom-right-radius: 12px; }

.modern-table td {
  padding: 20px 16px;
  font-size: 15px;
  color: #334155;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.modern-table tbody tr {
  transition: background 0.2s;
}

.modern-table tbody tr:hover {
  background: #f8fafc;
}

.aula-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.aula-icon {
  width: 40px;
  height: 40px;
  background: white;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.aula-name {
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

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: #f1f5f9;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: #64748b;
}

.btn-icon.detail:hover { background: #e0e7ff; color: #4f46e5; }
.btn-icon.approve:hover { background: #dcfce7; color: #16a34a; }
.btn-icon.reject:hover { background: #fee2e2; color: #dc2626; }
.btn-icon.download:hover { background: #ffedd5; color: #ea580c; }

.empty-state {
  text-align: center;
  padding: 40px !important;
  color: #94a3b8 !important;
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

.btn-cancel {
  background: white;
  border: 1px solid #cbd5e1;
  color: #64748b;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel:hover { background: #f1f5f9; }

.btn-submit {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
}

.btn-submit:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(99, 102, 241, 0.3);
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

@media (max-width: 768px) {
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .filters {
    width: 100%;
    flex-direction: column;
  }
  .search-input {
    width: 100%;
  }
}
</style>
