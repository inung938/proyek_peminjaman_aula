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
            <h1>Arsip Dokumen & Berkas</h1>
            <p>Kelola dokumen perizinan, proposal kegiatan, dan bukti pendukung peminjaman aula.</p>
          </div>
        </div>

        <!-- SEARCH AND STATS -->
        <div class="table-section">
          <div class="table-actions">
            <div class="search-box">
              <Search size="18" class="search-icon" />
              <input type="text" v-model="searchQuery" placeholder="Cari berdasarkan nama peminjam, aula, atau jenis berkas..." />
            </div>
          </div>

          <!-- TABLE -->
          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>ID Peminjaman</th>
                  <th>Peminjam</th>
                  <th>Aula</th>
                  <th>Jenis Dokumen</th>
                  <th>Berkas File</th>
                  <th class="actions-col">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredDokumen.length === 0">
                  <td colspan="7" class="text-center">Dokumen tidak ditemukan atau belum ada unggahan berkas.</td>
                </tr>
                <tr v-for="(item, idx) in filteredDokumen" :key="item.id_dokumen">
                  <td>{{ idx + 1 }}</td>
                  <td>
                    <span class="font-medium">PMJ-{{ item.id_peminjaman }}</span>
                  </td>
                  <td>{{ item.peminjaman?.user?.nama || 'Unknown' }}</td>
                  <td>{{ item.peminjaman?.aula?.nama_aula || 'Unknown' }}</td>
                  <td>
                    <span class="doc-badge">{{ item.jenis_dokumen }}</span>
                  </td>
                  <td>
                    <div class="file-link-wrapper">
                      <FileText size="16" class="file-icon" />
                      <a :href="'http://localhost:3000' + item.file_path" target="_blank" class="download-link">
                        Lihat Berkas &nearr;
                      </a>
                    </div>
                  </td>
                  <td class="actions-col">
                    <div class="action-buttons">
                      <button class="btn-action delete" @click="deleteDokumen(item.id_dokumen)" title="Hapus">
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
import { Search, FileText, Trash2 } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Search, FileText, Trash2 },
  data() {
    return {
      isSidebarOpen: false,
      dokumenList: [],
      searchQuery: ''
    }
  },
  computed: {
    filteredDokumen() {
      if (!this.searchQuery) return this.dokumenList
      const query = this.searchQuery.toLowerCase()
      return this.dokumenList.filter(d => 
        (d.jenis_dokumen || '').toLowerCase().includes(query) ||
        (d.peminjaman?.user?.nama || '').toLowerCase().includes(query) ||
        (d.peminjaman?.aula?.nama_aula || '').toLowerCase().includes(query) ||
        String(d.id_peminjaman).includes(query)
      )
    }
  },
  mounted() {
    this.fetchDokumen()
  },
  methods: {
    async fetchDokumen() {
      try {
        const res = await api.get('/dokumen/get-all')
        this.dokumenList = res.data
      } catch (err) {
        console.error("Gagal mengambil data dokumen:", err)
        alert("Gagal mengambil data dokumen dari server.")
      }
    },
    async deleteDokumen(id) {
      if (confirm("Apakah Anda yakin ingin menghapus berkas dokumen ini? File akan dihapus secara permanen.")) {
        try {
          await api.delete(`/dokumen/delete/${id}`)
          alert("Dokumen berhasil dihapus.")
          this.fetchDokumen()
        } catch (err) {
          console.error("Gagal menghapus dokumen:", err)
          alert("Gagal menghapus dokumen dari server.")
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

.doc-badge {
  display: inline-block;
  padding: 4px 10px;
  background: #f3f4f6;
  color: #4b5563;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
}

.file-link-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-icon {
  color: #ef4444;
}

.download-link {
  color: #4f46e5;
  font-weight: 600;
  text-decoration: none;
  font-size: 0.875rem;
}

.download-link:hover {
  color: #3730a3;
  text-decoration: underline;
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
