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
            <h1>Manajemen Pengumuman</h1>
            <p>Publikasikan informasi penting, pengumuman, dan ketentuan penggunaan aula terbaru.</p>
          </div>
          <button class="btn-primary" @click="openCreateModal">
            <Plus size="18" /> Tambah Pengumuman
          </button>
        </div>

        <!-- LIST SECTION -->
        <div class="announcement-list">
          <div v-if="announcements.length === 0" class="no-data-card text-center">
            <Megaphone size="48" class="placeholder-icon" />
            <p>Belum ada pengumuman yang diterbitkan.</p>
          </div>

          <div v-for="item in announcements" :key="item.id_pengumuman" class="announcement-card">
            <div class="card-header">
              <div class="header-title-info">
                <h3>{{ item.judul }}</h3>
                <span class="publish-date">
                  <Calendar size="14" /> Diterbitkan: {{ formatFullDate(item.tanggal) }}
                </span>
              </div>
              <div class="card-actions">
                <button class="btn-icon edit" @click="openEditModal(item)" title="Edit">
                  <Edit2 size="16" />
                </button>
                <button class="btn-icon delete" @click="deleteAnnouncement(item.id_pengumuman)" title="Hapus">
                  <Trash2 size="16" />
                </button>
              </div>
            </div>
            <div class="card-body">
              <p class="content-text">{{ item.isi }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL ADD/EDIT -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditMode ? 'Edit Pengumuman' : 'Buat Pengumuman Baru' }}</h3>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <form @submit.prevent="saveAnnouncement">
          <div class="modal-body">
            <div class="form-group">
              <label for="judul">Judul Pengumuman</label>
              <input type="text" id="judul" v-model="form.judul" placeholder="Masukkan judul pengumuman" required />
            </div>

            <div class="form-group">
              <label for="isi">Isi Pengumuman</label>
              <textarea id="isi" v-model="form.isi" placeholder="Tulis isi pengumuman secara detail di sini..." rows="8" required></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              {{ submitting ? 'Menyimpan...' : 'Terbitkan Pengumuman' }}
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
import { Plus, Megaphone, Calendar, Edit2, Trash2 } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Plus, Megaphone, Calendar, Edit2, Trash2 },
  data() {
    return {
      isSidebarOpen: false,
      announcements: [],
      showModal: false,
      isEditMode: false,
      submitting: false,
      form: {
        id_pengumuman: null,
        judul: '',
        isi: ''
      }
    }
  },
  mounted() {
    this.fetchAnnouncements()
  },
  methods: {
    async fetchAnnouncements() {
      try {
        const res = await api.get('/pengumuman/get-all')
        this.announcements = res.data
      } catch (err) {
        console.error("Gagal mengambil pengumuman:", err)
        alert("Gagal mengambil data pengumuman dari server")
      }
    },
    formatFullDate(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    openCreateModal() {
      this.isEditMode = false
      this.form = {
        id_pengumuman: null,
        judul: '',
        isi: ''
      }
      this.showModal = true
    },
    openEditModal(item) {
      this.isEditMode = true
      this.form = {
        id_pengumuman: item.id_pengumuman,
        judul: item.judul,
        isi: item.isi
      }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    async saveAnnouncement() {
      this.submitting = true
      try {
        if (this.isEditMode) {
          await api.put(`/pengumuman/update/${this.form.id_pengumuman}`, this.form)
          alert("Pengumuman berhasil diperbarui!")
        } else {
          await api.post('/pengumuman/create', this.form)
          alert("Pengumuman baru berhasil dipublikasikan!")
        }
        this.showModal = false
        this.fetchAnnouncements()
      } catch (err) {
        console.error("Gagal menyimpan pengumuman:", err)
        alert(err.response?.data?.message || "Gagal menyimpan pengumuman")
      } finally {
        this.submitting = false
      }
    },
    async deleteAnnouncement(id) {
      if (confirm("Apakah Anda yakin ingin menghapus pengumuman ini?")) {
        try {
          await api.delete(`/pengumuman/delete/${id}`)
          alert("Pengumuman berhasil dihapus.")
          this.fetchAnnouncements()
        } catch (err) {
          console.error("Gagal menghapus pengumuman:", err)
          alert("Gagal menghapus pengumuman dari server.")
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

/* ANNOUNCEMENT LIST */
.announcement-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.no-data-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  border: 1px dashed #d1d5db;
  color: #9ca3af;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.placeholder-icon {
  color: #9ca3af;
}

.announcement-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #f3f4f6;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #f3f4f6;
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.header-title-info h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6px;
}

.publish-date {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: #9ca3af;
  font-weight: 500;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-icon.edit {
  background: #f3f4f6;
  color: #4b5563;
}

.btn-icon.edit:hover {
  background: #e5e7eb;
  color: #111827;
}

.btn-icon.delete {
  background: #fef2f2;
  color: #ef4444;
}

.btn-icon.delete:hover {
  background: #fee2e2;
  color: #dc2626;
}

.card-body .content-text {
  font-size: 0.95rem;
  color: #374151;
  line-height: 1.6;
  white-space: pre-line;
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
  max-width: 540px;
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

.form-group input, .form-group textarea {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s;
  font-family: inherit;
}

.form-group input:focus, .form-group textarea:focus {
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
  .card-header {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
