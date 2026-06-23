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
            <h1>Manajemen Aula</h1>
            <p>Kelola data gedung, aula, sarana kapasitas dan fasilitas penunjang.</p>
          </div>
          <button class="btn-primary" @click="openCreateModal">
            <Plus size="18" /> Tambah Aula
          </button>
        </div>

        <!-- AULA CARDS GRID -->
        <div class="aula-grid">
          <div v-if="aulas.length === 0" class="no-data-card text-center">
            <Building size="48" class="placeholder-icon" />
            <p>Belum ada data aula. Silakan tambahkan aula baru.</p>
          </div>
          
          <div v-for="item in aulas" :key="item.id_aula" class="aula-card">
            <div class="aula-img-wrapper">
              <img :src="item.foto || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80'" alt="Aula Image" />
              <div class="aula-badge">{{ item.kapasitas }} Kursi</div>
            </div>
            <div class="aula-body">
              <h3>{{ item.nama_aula }}</h3>
              <p class="lokasi">
                <MapPin size="14" /> {{ item.lokasi }}
              </p>
              <div class="fasilitas-chips">
                <span v-for="(f, i) in getFasilitasArray(item.fasilitas)" :key="i" class="facility-tag">
                  {{ f }}
                </span>
              </div>
              <div class="aula-actions">
                <button class="btn-edit" @click="openEditModal(item)">
                  <Edit2 size="14" /> Edit
                </button>
                <button class="btn-delete" @click="deleteAula(item.id_aula)">
                  <Trash2 size="14" /> Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL ADD/EDIT -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditMode ? 'Edit Data Aula' : 'Tambah Aula Baru' }}</h3>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <form @submit.prevent="saveAula">
          <div class="modal-body">
            <div class="form-group">
              <label for="nama_aula">Nama Aula</label>
              <input type="text" id="nama_aula" v-model="form.nama_aula" placeholder="Contoh: Aula Ganesha, Gedung B" required />
            </div>

            <div class="form-group">
              <label for="kapasitas">Kapasitas (Orang)</label>
              <input type="number" id="kapasitas" v-model.number="form.kapasitas" placeholder="Contoh: 150" required />
            </div>

            <div class="form-group">
              <label for="lokasi">Lokasi / Lantai</label>
              <input type="text" id="lokasi" v-model="form.lokasi" placeholder="Contoh: Gedung Rektorat Lantai 2" required />
            </div>

            <div class="form-group">
              <label for="fasilitas">Fasilitas (Pisahkan dengan koma)</label>
              <textarea id="fasilitas" v-model="form.fasilitas" placeholder="Contoh: AC, Sound System, Proyektor, Kursi Lipat" rows="3" required></textarea>
            </div>

            <div class="form-group">
              <label for="foto">URL Foto Aula</label>
              <input type="text" id="foto" v-model="form.foto" placeholder="Masukkan URL gambar atau kosongkan untuk default" />
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              {{ submitting ? 'Menyimpan...' : 'Simpan Aula' }}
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
import { Plus, MapPin, Edit2, Trash2, Building } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Plus, MapPin, Edit2, Trash2, Building },
  data() {
    return {
      isSidebarOpen: false,
      aulas: [],
      showModal: false,
      isEditMode: false,
      submitting: false,
      form: {
        id_aula: null,
        nama_aula: '',
        kapasitas: '',
        lokasi: '',
        fasilitas: '',
        foto: ''
      }
    }
  },
  mounted() {
    this.fetchAulas()
  },
  methods: {
    async fetchAulas() {
      try {
        const res = await api.get('/aula/get-all')
        this.aulas = res.data
      } catch (err) {
        console.error("Gagal memuat aula:", err)
        alert("Gagal mengambil data aula dari server")
      }
    },
    getFasilitasArray(fasilitasStr) {
      if (!fasilitasStr) return []
      return fasilitasStr.split(',').map(f => f.trim()).filter(Boolean)
    },
    openCreateModal() {
      this.isEditMode = false
      this.form = {
        id_aula: null,
        nama_aula: '',
        kapasitas: '',
        lokasi: '',
        fasilitas: '',
        foto: ''
      }
      this.showModal = true
    },
    openEditModal(item) {
      this.isEditMode = true
      this.form = {
        id_aula: item.id_aula,
        nama_aula: item.nama_aula,
        kapasitas: item.kapasitas,
        lokasi: item.lokasi,
        fasilitas: item.fasilitas,
        foto: item.foto
      }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    async saveAula() {
      this.submitting = true
      // ensure kapasitas is an integer
      const payload = {
        ...this.form,
        kapasitas: parseInt(this.form.kapasitas)
      }
      try {
        if (this.isEditMode) {
          await api.put(`/aula/update/${this.form.id_aula}`, payload)
          alert("Aula berhasil diperbarui!")
        } else {
          await api.post('/aula/create', payload)
          alert("Aula baru berhasil ditambahkan!")
        }
        this.showModal = false
        this.fetchAulas()
      } catch (err) {
        console.error("Gagal menyimpan aula:", err)
        alert(err.response?.data?.message || "Gagal menyimpan data aula")
      } finally {
        this.submitting = false
      }
    },
    async deleteAula(id) {
      if (confirm("Apakah Anda yakin ingin menghapus aula ini? Semua riwayat peminjaman dan jadwal terkait aula ini juga akan dihapus.")) {
        try {
          await api.delete(`/aula/delete/${id}`)
          alert("Aula berhasil dihapus.")
          this.fetchAulas()
        } catch (err) {
          console.error("Gagal menghapus aula:", err)
          alert("Gagal menghapus aula. Silakan cek apakah aula sedang dipakai dalam peminjaman aktif.")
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

/* AULA GRID */
.aula-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-top: 10px;
}

.no-data-card {
  grid-column: 1 / -1;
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
  color: #d1d5db;
}

.aula-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #f3f4f6;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s, box-shadow 0.2s;
}

.aula-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.08);
}

.aula-img-wrapper {
  position: relative;
  height: 180px;
  background: #f3f4f6;
}

.aula-img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.aula-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(4px);
  color: white;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.aula-body {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.aula-body h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6px;
}

.lokasi {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: #6b7280;
  margin-bottom: 14px;
}

.fasilitas-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
  flex: 1;
}

.facility-tag {
  background: #f3f4f6;
  color: #4b5563;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 3px 8px;
  border-radius: 6px;
}

.aula-actions {
  display: flex;
  gap: 10px;
  border-top: 1px solid #f3f4f6;
  padding-top: 14px;
}

.btn-edit, .btn-delete {
  flex: 1;
  border: none;
  padding: 8px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 0.2s;
}

.btn-edit {
  background: #e0e7ff;
  color: #4f46e5;
}

.btn-edit:hover {
  background: #c7d2fe;
}

.btn-delete {
  background: #fee2e2;
  color: #ef4444;
}

.btn-delete:hover {
  background: #fecaca;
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
  max-width: 480px;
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
}
</style>
