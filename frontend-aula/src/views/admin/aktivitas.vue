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
            <h1>Log Aktivitas Sistem</h1>
            <p>Pantau rekaman riwayat aktivitas login dan transaksi pengguna dalam sistem.</p>
          </div>
          <button class="btn-primary" @click="clearAllLogsConfirmation" style="background: #ef4444; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.25);">
            <Trash2 size="18" /> Bersihkan Log
          </button>
        </div>

        <!-- SEARCH AND TABLE -->
        <div class="table-section">
          <div class="table-actions">
            <div class="search-box">
              <Search size="18" class="search-icon" />
              <input type="text" v-model="searchQuery" placeholder="Cari berdasarkan nama pengguna, email, atau deskripsi aktivitas..." />
            </div>
          </div>

          <!-- TABLE -->
          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Pengguna</th>
                  <th>Email</th>
                  <th>Aktivitas / Tindakan</th>
                  <th>Waktu</th>
                  <th class="actions-col">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredLogs.length === 0">
                  <td colspan="6" class="text-center">Belum ada aktivitas yang terekam.</td>
                </tr>
                <tr v-for="(item, idx) in filteredLogs" :key="item.id_log">
                  <td>{{ idx + 1 }}</td>
                  <td class="font-medium">{{ item.user?.nama || 'System / Unknown' }}</td>
                  <td>{{ item.user?.email || '-' }}</td>
                  <td>
                    <span class="activity-desc">{{ item.aktivitas }}</span>
                  </td>
                  <td class="time-col">{{ formatDateTime(item.waktu) }}</td>
                  <td class="actions-col">
                    <div class="action-buttons">
                      <button class="btn-action delete" @click="deleteLog(item.id_log)" title="Hapus Log">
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
  </div>
</template>

<script>
import Sidebar from '../../components/sidebar.vue'
import Navbar from '../../components/navbar.vue'
import api from '../../services/api'
import { Search, Trash2 } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Search, Trash2 },
  data() {
    return {
      isSidebarOpen: false,
      logs: [],
      searchQuery: ''
    }
  },
  computed: {
    filteredLogs() {
      if (!this.searchQuery) return this.logs
      const query = this.searchQuery.toLowerCase()
      return this.logs.filter(l => 
        (l.user?.nama || '').toLowerCase().includes(query) ||
        (l.user?.email || '').toLowerCase().includes(query) ||
        (l.aktivitas || '').toLowerCase().includes(query)
      )
    }
  },
  mounted() {
    this.fetchLogs()
  },
  methods: {
    async fetchLogs() {
      try {
        const res = await api.get('/aktivitas/get-all')
        this.logs = res.data
      } catch (err) {
        console.error("Gagal memuat log aktivitas:", err)
        alert("Gagal memuat log aktivitas dari server.")
      }
    },
    formatDateTime(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    },
    async deleteLog(id) {
      if (confirm("Hapus baris rekaman log ini?")) {
        try {
          await api.delete(`/aktivitas/delete/${id}`)
          alert("Log berhasil dihapus.")
          this.fetchLogs()
        } catch (err) {
          console.error("Gagal menghapus log:", err)
          alert("Gagal menghapus log.")
        }
      }
    },
    clearAllLogsConfirmation() {
      alert("Fungsi bersihkan semua log memerlukan akses database langsung. Anda bisa menghapus log secara individu.")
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

/* ACTIONS */
.table-actions {
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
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

.activity-desc {
  color: #4b5563;
  font-weight: 500;
}

.time-col {
  color: #6b7280;
  font-size: 0.85rem;
  width: 180px;
}

.actions-col {
  text-align: right;
  width: 100px;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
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

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
