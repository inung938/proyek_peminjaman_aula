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
            <h1>Manajemen Jadwal Aula</h1>
            <p>Atur jadwal ketersediaan aula dan hindari tabrakan jadwal peminjaman.</p>
          </div>
          <button class="btn-primary" @click="openCreateModal">
            <Plus size="18" /> Tambah Jadwal
          </button>
        </div>

        <!-- STATS / FILTER ROW -->
        <div class="table-section">
          <div class="table-actions">
            <div class="filter-box">
              <label for="aula-filter">Filter Aula: </label>
              <select id="aula-filter" v-model="aulaFilter" class="select-input">
                <option value="ALL">Semua Aula</option>
                <option v-for="aula in aulas" :key="aula.id_aula" :value="aula.id_aula">
                  {{ aula.nama_aula }}
                </option>
              </select>
            </div>
          </div>

          <!-- TABLE -->
          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Aula</th>
                  <th>Tanggal</th>
                  <th>Jam Mulai</th>
                  <th>Jam Selesai</th>
                  <th>Status</th>
                  <th class="actions-col">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredJadwals.length === 0">
                  <td colspan="7" class="text-center">Jadwal tidak ditemukan atau belum diatur.</td>
                </tr>
                <tr v-for="(item, idx) in filteredJadwals" :key="item.id_jadwal">
                  <td>{{ idx + 1 }}</td>
                  <td class="font-medium">{{ item.aula?.nama_aula || 'Unknown' }}</td>
                  <td>{{ formatDate(item.tanggal) }}</td>
                  <td>{{ formatTime(item.jam_mulai) }}</td>
                  <td>{{ formatTime(item.jam_selesai) }}</td>
                  <td>
                    <span class="status-badge" :class="item.status.toLowerCase()">
                      {{ getStatusLabel(item.status) }}
                    </span>
                  </td>
                  <td class="actions-col">
                    <div class="action-buttons">
                      <button class="btn-action edit" @click="openEditModal(item)" title="Edit">
                        <Edit2 size="16" />
                      </button>
                      <button class="btn-action delete" @click="deleteJadwal(item.id_jadwal)" title="Hapus">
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

    <!-- MODAL ADD/EDIT -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditMode ? 'Edit Jadwal Aula' : 'Buat Jadwal Baru' }}</h3>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <form @submit.prevent="saveJadwal">
          <div class="modal-body">
            <div class="form-group">
              <label for="aula">Pilih Aula</label>
              <select id="aula" v-model="form.id_aula" required>
                <option value="" disabled>-- Pilih Aula --</option>
                <option v-for="aula in aulas" :key="aula.id_aula" :value="aula.id_aula">
                  {{ aula.nama_aula }} (Kapasitas: {{ aula.kapasitas }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="tanggal">Tanggal</label>
              <input type="date" id="tanggal" v-model="form.tanggal" required />
            </div>

            <div class="form-group">
              <label for="jam_mulai">Jam Mulai</label>
              <input type="time" id="jam_mulai" v-model="form.jam_mulai" required />
            </div>

            <div class="form-group">
              <label for="jam_selesai">Jam Selesai</label>
              <input type="time" id="jam_selesai" v-model="form.jam_selesai" required />
            </div>
            
            <div v-if="isEditMode" class="form-group">
              <label for="status">Status</label>
              <select id="status" v-model="form.status">
                <option value="BELUMDIMULAI">BELUM DIMULAI</option>
                <option value="BERLANGSUNG">BERLANGSUNG</option>
                <option value="SELESAI">SELESAI</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              {{ submitting ? 'Menyimpan...' : 'Simpan Jadwal' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import Sidebar from '../../components/sidebar.vue'
import Navbar from '../../components/navbar.vue'
import api from '../../services/api'
import { Plus, Edit2, Trash2 } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Plus, Edit2, Trash2 },
  data() {
    return {
      isSidebarOpen: false,
      jadwals: [],
      aulas: [],
      aulaFilter: 'ALL',
      showModal: false,
      isEditMode: false,
      submitting: false,
      form: {
        id_jadwal: null,
        id_aula: '',
        tanggal: '',
        jam_mulai: '',
        jam_selesai: '',
        status: 'BELUMDIMULAI'
      }
    }
  },
  computed: {
    filteredJadwals() {
      if (this.aulaFilter === 'ALL') return this.jadwals
      return this.jadwals.filter(j => j.id_aula === parseInt(this.aulaFilter))
    }
  },
  mounted() {
    this.fetchJadwals()
    this.fetchAulas()
  },
  methods: {
    async fetchJadwals() {
      try {
        const res = await api.get('/jadwal/get-all')
        this.jadwals = res.data
      } catch (err) {
        console.error("Gagal mengambil jadwal:", err)
        alert("Gagal mengambil data jadwal dari server")
      }
    },
    async fetchAulas() {
      try {
        const res = await api.get('/aula/get-all')
        this.aulas = res.data
      } catch (err) {
        console.error("Gagal mengambil data aula:", err)
      }
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    },
    formatTime(timeStr) {
      if (!timeStr) return ''
      // Time fields are returned in ISO format or time format.
      // E.g. "1970-01-01T08:00:00.000Z"
      const date = new Date(timeStr)
      if (isNaN(date.getTime())) {
        return timeStr.substring(0, 5) // return HH:MM if simple string
      }
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    },
    getStatusLabel(status) {
      if (status === 'BELUMDIMULAI') return 'Belum Dimulai'
      if (status === 'BERLANGSUNG') return 'Berlangsung'
      if (status === 'SELESAI') return 'Selesai'
      return status
    },
    openCreateModal() {
      this.isEditMode = false
      this.form = {
        id_jadwal: null,
        id_aula: '',
        tanggal: new Date().toISOString().split('T')[0],
        jam_mulai: '08:00',
        jam_selesai: '12:00',
        status: 'BELUMDIMULAI'
      }
      this.showModal = true
    },
    openEditModal(item) {
      this.isEditMode = true
      
      // Extract time part from ISO DateTime
      const formatTimeInput = (dateTimeStr) => {
        const date = new Date(dateTimeStr)
        if (isNaN(date.getTime())) return dateTimeStr.substring(0, 5)
        const hrs = String(date.getHours()).padStart(2, '0')
        const mins = String(date.getMinutes()).padStart(2, '0')
        return `${hrs}:${mins}`
      }

      this.form = {
        id_jadwal: item.id_jadwal,
        id_aula: item.id_aula,
        tanggal: new Date(item.tanggal).toISOString().split('T')[0],
        jam_mulai: formatTimeInput(item.jam_mulai),
        jam_selesai: formatTimeInput(item.jam_selesai),
        status: item.status
      }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    async saveJadwal() {
      this.submitting = true
      
      // Combine date and time to create datetime parameters
      const datePart = this.form.tanggal
      const startTime = new Date(`${datePart}T${this.form.jam_mulai}:00`)
      const endTime = new Date(`${datePart}T${this.form.jam_selesai}:00`)

      if (startTime >= endTime) {
        alert("Jam selesai harus setelah jam mulai!")
        this.submitting = false
        return
      }

      const payload = {
        id_aula: parseInt(this.form.id_aula),
        tanggal: startTime.toISOString(), // ISO standard date representation
        jam_mulai: startTime.toISOString(),
        jam_selesai: endTime.toISOString(),
        status: this.form.status
      }

      try {
        if (this.isEditMode) {
          await api.put(`/jadwal/update/${this.form.id_jadwal}`, payload)
          alert("Jadwal berhasil diperbarui!")
        } else {
          await api.post('/jadwal/create', payload)
          alert("Jadwal baru berhasil didaftarkan!")
        }
        this.showModal = false
        this.fetchJadwals()
      } catch (err) {
        console.error("Gagal menyimpan jadwal:", err)
        alert(err.response?.data?.message || "Gagal menyimpan jadwal")
      } finally {
        this.submitting = false
      }
    },
    async deleteJadwal(id) {
      if (confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) {
        try {
          await api.delete(`/jadwal/delete/${id}`)
          alert("Jadwal berhasil dihapus.")
          this.fetchJadwals()
        } catch (err) {
          console.error("Gagal menghapus jadwal:", err)
          alert("Gagal menghapus data jadwal.")
        }
      }
    }
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25);
  transition: all 0.2s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(79, 70, 229, 0.35);
}

/* ACTIONS */
.table-actions {
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
}

.filter-box {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
  color: #4b5563;
  font-weight: 500;
}

.select-input {
  padding: 8px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  outline: none;
  background: white;
  font-size: 0.9rem;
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

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.belumdimulai {
  background: #f1f5f9;
  color: #475569;
}

.status-badge.berlangsung {
  background: #e0f2fe;
  color: #0369a1;
}

.status-badge.selesai {
  background: #dcfce7;
  color: #15803d;
}

.actions-col {
  text-align: right;
  width: 120px;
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

.btn-action.edit {
  background: #f3f4f6;
  color: #4b5563;
}

.btn-action.edit:hover {
  background: #e5e7eb;
  color: #111827;
}

.btn-action.delete {
  background: #fef2f2;
  color: #ef4444;
}

.btn-action.delete:hover {
  background: #fee2e2;
  color: #dc2626;
}

.text-center {
  text-align: center !important;
  color: #9ca3af;
  padding: 30px !important;
}

/* MODAL STYLES */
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
  max-width: 440px;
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
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}

.form-group input, .form-group select {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s;
}

.form-group input:focus, .form-group select:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.modal-footer {
  padding: 16px 24px;
  background: #f9fafb;
  border-top: 1px solid #f3f4f6;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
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

.btn-submit {
  border: none;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  padding: 8px 18px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(79, 70, 229, 0.15);
}

.btn-submit:hover {
  box-shadow: 0 6px 12px rgba(79, 70, 229, 0.25);
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
