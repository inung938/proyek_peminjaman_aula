<template>
  <div class="layout">
    <div class="sidebar-overlay" v-if="isSidebarOpen" @click="isSidebarOpen = false"></div>
    <Sidebar :isOpen="isSidebarOpen" @close="isSidebarOpen = false" />

    <div class="main">
      <Navbar @toggle-sidebar="isSidebarOpen = !isSidebarOpen" />

      <div class="content">
        <!-- HEADER -->
        <div class="page-header">
          <div class="header-info">
            <h1>Manajemen Peminjaman Aula</h1>
            <p>Tinjau pengajuan peminjaman, verifikasi dokumen, dan kelola status reservasi.</p>
          </div>
        </div>

        <!-- STATS CARDS -->
        <div class="stats-row">
          <div class="mini-card">
            <div class="mini-icon-wrapper blue">
              <FileText size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Total Pengajuan</span>
              <span class="value">{{ bookings.length }}</span>
            </div>
          </div>
          <div class="mini-card">
            <div class="mini-icon-wrapper orange">
              <Clock size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Menunggu Persetujuan</span>
              <span class="value">{{ pendingCount }}</span>
            </div>
          </div>
          <div class="mini-card">
            <div class="mini-icon-wrapper green">
              <CheckCircle size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Disetujui</span>
              <span class="value">{{ approvedCount }}</span>
            </div>
          </div>
          <div class="mini-card">
            <div class="mini-icon-wrapper red">
              <XCircle size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Ditolak</span>
              <span class="value">{{ rejectedCount }}</span>
            </div>
          </div>
        </div>

        <!-- ACTIONS & FILTER -->
        <div class="table-section">
          <div class="table-actions">
            <div class="search-box">
              <Search size="18" class="search-icon" />
              <input type="text" v-model="searchQuery" placeholder="Cari peminjam atau aula..." />
            </div>
            <div class="filter-box">
              <select v-model="statusFilter">
                <option value="ALL">Semua Status</option>
                <option value="PROSES">Menunggu (Proses)</option>
                <option value="DITERIMA">Disetujui</option>
                <option value="DITOLAK">Ditolak</option>
              </select>
            </div>
          </div>

          <!-- TABLE -->
          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Peminjam</th>
                  <th>Aula</th>
                  <th>Tanggal Pelaksanaan</th>
                  <th>Keperluan</th>
                  <th>Status</th>
                  <th class="actions-col">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredBookings.length === 0">
                  <td colspan="7" class="text-center">Data peminjaman tidak ditemukan.</td>
                </tr>
                <tr v-for="item in filteredBookings" :key="item.id_peminjaman">
                  <td>PMJ-{{ item.id_peminjaman }}</td>
                  <td class="font-medium">{{ item.user?.nama || 'Unknown' }}</td>
                  <td>{{ item.aula?.nama_aula || 'Unknown' }}</td>
                  <td>
                    <div class="date-info">
                      <span class="date-range">{{ formatDate(item.tanggal_mulai) }} s/d {{ formatDate(item.tanggal_selesai) }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="keperluan-text" :title="item.keperluan">
                      {{ truncateText(item.keperluan, 40) }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" :class="item.status.toLowerCase()">
                      {{ getStatusLabel(item.status) }}
                    </span>
                  </td>
                  <td class="actions-col">
                    <div class="action-buttons">
                      <button class="btn-action view" @click="openDetail(item)" title="Detail">
                        <Eye size="16" />
                      </button>
                      <button v-if="item.status === 'PROSES'" class="btn-action approve" @click="updateStatus(item.id_peminjaman, 'DITERIMA')" title="Setujui">
                        <Check size="16" />
                      </button>
                      <button v-if="item.status === 'PROSES'" class="btn-action reject" @click="updateStatus(item.id_peminjaman, 'DITOLAK')" title="Tolak">
                        <X size="16" />
                      </button>
                      <button class="btn-action delete" @click="deleteBooking(item.id_peminjaman)" title="Hapus">
                        <Trash2 size="16" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- DETAIL MODAL -->
    <div class="modal-overlay" v-if="showDetailModal" @click.self="closeDetail">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Detail Pengajuan Peminjaman</h3>
          <button class="close-btn" @click="closeDetail">&times;</button>
        </div>
        <div class="modal-body" v-if="selectedItem">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="label">ID Transaksi</span>
              <span class="value font-medium">PMJ-{{ selectedItem.id_peminjaman }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Status</span>
              <span class="value">
                <span class="status-badge" :class="selectedItem.status.toLowerCase()">
                  {{ getStatusLabel(selectedItem.status) }}
                </span>
              </span>
            </div>
            <div class="detail-item full-width">
              <span class="label">Nama Pemohon</span>
              <span class="value">{{ selectedItem.user?.nama || 'Unknown' }}</span>
            </div>
            <div class="detail-item full-width">
              <span class="label">Aula / Lokasi</span>
              <span class="value">{{ selectedItem.aula?.nama_aula || 'Unknown' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Mulai Kegiatan</span>
              <span class="value">{{ formatFullDate(selectedItem.tanggal_mulai) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Selesai Kegiatan</span>
              <span class="value">{{ formatFullDate(selectedItem.tanggal_selesai) }}</span>
            </div>
            <div class="detail-item full-width">
              <span class="label">Keperluan Acara</span>
              <span class="value text-block">{{ selectedItem.keperluan }}</span>
            </div>
            
            <div class="detail-item full-width">
              <span class="label">Dokumen / Berkas Lampiran</span>
              <div class="documents-list">
                <div v-if="!selectedItem.dokumen || selectedItem.dokumen.length === 0" class="no-doc">
                  Tidak ada dokumen yang diunggah.
                </div>
                <div v-else v-for="doc in selectedItem.dokumen" :key="doc.id_dokumen" class="doc-card">
                  <FileText class="doc-icon" size="20" />
                  <div class="doc-info">
                    <span class="doc-name">{{ doc.jenis_dokumen }}</span>
                    <a :href="'http://localhost:3000' + doc.file_path" target="_blank" class="doc-link">Buka Berkas &nearr;</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" @click="closeDetail">Tutup</button>
          <div v-if="selectedItem && selectedItem.status === 'PROSES'" class="modal-actions-right">
            <button type="button" class="btn-reject-modal" @click="updateStatus(selectedItem.id_peminjaman, 'DITOLAK')">Tolak Pengajuan</button>
            <button type="button" class="btn-approve-modal" @click="updateStatus(selectedItem.id_peminjaman, 'DITERIMA')">Setujui Pengajuan</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Sidebar from '../../components/sidebar.vue'
import Navbar from '../../components/navbar.vue'
import api from '../../services/api'
import { FileText, Clock, CheckCircle, XCircle, Search, Eye, Check, X, Trash2 } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, FileText, Clock, CheckCircle, XCircle, Search, Eye, Check, X, Trash2 },
  data() {
    return {
      isSidebarOpen: false,
      bookings: [],
      searchQuery: '',
      statusFilter: 'ALL',
      showDetailModal: false,
      selectedItem: null
    }
  },
  computed: {
    pendingCount() {
      return this.bookings.filter(b => b.status === 'PROSES').length
    },
    approvedCount() {
      return this.bookings.filter(b => b.status === 'DITERIMA').length
    },
    rejectedCount() {
      return this.bookings.filter(b => b.status === 'DITOLAK').length
    },
    filteredBookings() {
      let result = this.bookings

      // Status filter
      if (this.statusFilter !== 'ALL') {
        result = result.filter(b => b.status === this.statusFilter)
      }

      // Search query
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        result = result.filter(b => 
          (b.user?.nama || '').toLowerCase().includes(query) ||
          (b.aula?.nama_aula || '').toLowerCase().includes(query) ||
          (b.keperluan || '').toLowerCase().includes(query)
        )
      }

      return result
    }
  },
  mounted() {
    this.fetchBookings()
  },
  methods: {
    async fetchBookings() {
      try {
        const res = await api.get('/peminjaman/get-all')
        this.bookings = res.data.data || []
      } catch (err) {
        console.error("Gagal mengambil data peminjaman:", err)
        alert("Gagal memuat data peminjaman")
      }
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    },
    formatFullDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      return date.toLocaleString('id-ID', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    truncateText(text, length) {
      if (!text) return ''
      return text.length > length ? text.substring(0, length) + '...' : text
    },
    getStatusLabel(status) {
      if (status === 'PROSES') return 'Menunggu'
      if (status === 'DITERIMA') return 'Disetujui'
      if (status === 'DITOLAK') return 'Ditolak'
      return status
    },
    openDetail(item) {
      this.selectedItem = item
      this.showDetailModal = true
    },
    closeDetail() {
      this.showDetailModal = false
      this.selectedItem = null
    },
    async updateStatus(id, newStatus) {
      const confirmMsg = newStatus === 'DITERIMA' 
        ? "Setujui pengajuan peminjaman aula ini?" 
        : "Tolak pengajuan peminjaman aula ini?"
      
      if (confirm(confirmMsg)) {
        try {
          await api.patch(`/peminjaman/update-status/${id}/status`, { status: newStatus })
          alert(`Status peminjaman berhasil diperbarui!`)
          this.showDetailModal = false
          this.fetchBookings()
        } catch (err) {
          console.error("Gagal memperbarui status:", err)
          alert(err.response?.data?.message || "Gagal memperbarui status peminjaman")
        }
      }
    },
    async deleteBooking(id) {
      if (confirm("Apakah Anda yakin ingin menghapus data peminjaman ini? Tindakan ini tidak dapat dibatalkan.")) {
        try {
          await api.delete(`/peminjaman/delete/${id}`)
          alert("Data peminjaman berhasil dihapus.")
          this.fetchBookings()
        } catch (err) {
          console.error("Gagal menghapus peminjaman:", err)
          alert("Gagal menghapus data peminjaman.")
        }
      }
    }
  }
}
</script>

<style scoped>
.page-header {
  margin-bottom: 24px;
}

.header-info h1 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.header-info p {
  color: #6b7280;
  font-size: 0.95rem;
}

/* STATS ROW */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 28px;
}

.mini-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #f3f4f6;
  box-shadow: 0 2px 4px rgba(0,0,0,0.02);
}

.mini-icon-wrapper {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-icon-wrapper.blue { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
.mini-icon-wrapper.orange { background: rgba(249, 115, 22, 0.1); color: #f97316; }
.mini-icon-wrapper.green { background: rgba(34, 197, 94, 0.1); color: #22c55e; }
.mini-icon-wrapper.red { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

.mini-info {
  display: flex;
  flex-direction: column;
}

.mini-info .label {
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
}

.mini-info .value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}

/* ACTIONS */
.table-actions {
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.search-box {
  position: relative;
  width: 100%;
  max-width: 400px;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-box input {
  width: 100%;
  padding: 10px 16px 10px 42px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  outline: none;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.search-box input:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.filter-box select {
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  outline: none;
  font-size: 0.9rem;
  background: white;
  min-width: 160px;
}

/* TABLE */
.modern-table {
  width: 100%;
  border-collapse: collapse;
}

.modern-table th {
  background: #f9fafb;
  color: #4b5563;
  font-weight: 600;
  font-size: 0.85rem;
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.modern-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.9rem;
  color: #374151;
  vertical-align: middle;
}

.modern-table tr:hover {
  background: #f9fafb;
}

.font-medium {
  font-weight: 600;
}

.date-range {
  font-size: 0.85rem;
  color: #374151;
}

.keperluan-text {
  font-size: 0.85rem;
  color: #6b7280;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.diterima, .status-badge.disetujui {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.proses, .status-badge.menunggu {
  background: #fef9c3;
  color: #a16207;
}

.status-badge.ditolak {
  background: #fee2e2;
  color: #b91c1c;
}

.actions-col {
  text-align: right;
  width: 160px;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-action {
  border: none;
  background: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-action.view {
  background: #e0f2fe;
  color: #0284c7;
}

.btn-action.view:hover {
  background: #bae6fd;
}

.btn-action.approve {
  background: #dcfce7;
  color: #166534;
}

.btn-action.approve:hover {
  background: #bbf7d0;
}

.btn-action.reject {
  background: #fee2e2;
  color: #991b1b;
}

.btn-action.reject:hover {
  background: #fecaca;
}

.btn-action.delete {
  background: #f3f4f6;
  color: #4b5563;
}

.btn-action.delete:hover {
  background: #e5e7eb;
  color: #111827;
}

.text-center {
  text-align: center !important;
  color: #9ca3af;
  padding: 30px !important;
}

/* DETAIL MODAL */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-content {
  background: white;
  width: 100%;
  max-width: 580px;
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  animation: modalEnter 0.25s ease-out;
}

@keyframes modalEnter {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f3f4f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #111827;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #9ca3af;
}

.modal-body {
  padding: 24px;
  max-height: 460px;
  overflow-y: auto;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item.full-width {
  grid-column: span 2;
}

.detail-item .label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.detail-item .value {
  font-size: 0.95rem;
  color: #111827;
}

.detail-item .text-block {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  padding: 12px;
  border-radius: 8px;
  white-space: pre-line;
  line-height: 1.5;
  color: #374151;
}

.documents-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 6px;
}

.no-doc {
  font-size: 0.85rem;
  color: #9ca3af;
  font-style: italic;
}

.doc-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 10px 14px;
  border-radius: 8px;
}

.doc-icon {
  color: #6366f1;
}

.doc-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.doc-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
}

.doc-link {
  font-size: 0.75rem;
  color: #4f46e5;
  text-decoration: none;
  font-weight: 500;
}

.doc-link:hover {
  text-decoration: underline;
}

.modal-footer {
  padding: 16px 24px;
  background: #f9fafb;
  border-top: 1px solid #f3f4f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-actions-right {
  display: flex;
  gap: 10px;
}

.btn-secondary {
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
}

.btn-secondary:hover {
  background: #f9fafb;
}

.btn-approve-modal {
  border: none;
  background: #10b981;
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-approve-modal:hover {
  background: #059669;
}

.btn-reject-modal {
  border: none;
  background: #ef4444;
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-reject-modal:hover {
  background: #dc2626;
}

@media (max-width: 640px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .detail-item.full-width {
    grid-column: span 1;
  }
  .modal-footer {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  .modal-actions-right {
    flex-direction: column;
  }
}
</style>
