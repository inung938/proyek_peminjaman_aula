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
            <h1>Manajemen Pengguna</h1>
            <p>Kelola data akun mahasiswa (user) dan administrator sistem.</p>
          </div>
          <button class="btn-primary" @click="openCreateModal">
            <Plus size="18" /> Tambah Pengguna
          </button>
        </div>

        <!-- STATS ROW -->
        <div class="stats-row">
          <div class="mini-card">
            <div class="mini-icon-wrapper blue">
              <Users size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Total Pengguna</span>
              <span class="value">{{ users.length }}</span>
            </div>
          </div>
          <div class="mini-card">
            <div class="mini-icon-wrapper purple">
              <ShieldAlert size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Administrator</span>
              <span class="value">{{ adminCount }}</span>
            </div>
          </div>
          <div class="mini-card">
            <div class="mini-icon-wrapper green">
              <UserCheck size="20" />
            </div>
            <div class="mini-info">
              <span class="label">Mahasiswa / User</span>
              <span class="value">{{ userCount }}</span>
            </div>
          </div>
        </div>

        <!-- TABLE SECTION -->
        <div class="table-section">
          <div class="table-actions">
            <div class="search-box">
              <Search size="18" class="search-icon" />
              <input type="text" v-model="searchQuery" placeholder="Cari berdasarkan nama, NIM, atau email..." />
            </div>
          </div>

          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Lengkap</th>
                  <th>NIM</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th class="actions-col">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredUsers.length === 0">
                  <td colspan="6" class="text-center">Data pengguna tidak ditemukan.</td>
                </tr>
                <tr v-for="(item, idx) in filteredUsers" :key="item.id_user">
                  <td>{{ idx + 1 }}</td>
                  <td class="user-fullname">
                    <div class="user-avatar-circle">
                      {{ item.nama.charAt(0).toUpperCase() }}
                    </div>
                    <span>{{ item.nama }}</span>
                  </td>
                  <td>{{ item.nim }}</td>
                  <td>{{ item.email }}</td>
                  <td>
                    <span class="role-badge" :class="item.role.toLowerCase()">
                      {{ item.role }}
                    </span>
                  </td>
                  <td class="actions-col">
                    <div class="action-buttons">
                      <button class="btn-action edit" @click="openEditModal(item)" title="Edit">
                        <Edit2 size="16" />
                      </button>
                      <button class="btn-action delete" @click="deleteUser(item.id_user)" title="Hapus">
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
          <h3>{{ isEditMode ? 'Edit Pengguna' : 'Tambah Pengguna Baru' }}</h3>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <form @submit.prevent="saveUser">
          <div class="modal-body">
            <div class="form-group">
              <label for="nama">Nama Lengkap</label>
              <input type="text" id="nama" v-model="form.nama" placeholder="Masukkan nama lengkap" required />
            </div>

            <div class="form-group">
              <label for="nim">NIM</label>
              <input type="text" id="nim" v-model="form.nim" placeholder="Masukkan NIM" required />
            </div>

            <div class="form-group">
              <label for="email">Email Address</label>
              <input type="email" id="email" v-model="form.email" placeholder="contoh@unira.ac.id" required />
            </div>

            <div class="form-group">
              <label for="password">Password {{ isEditMode ? '(Biarkan kosong jika tidak diubah)' : '' }}</label>
              <input type="password" id="password" v-model="form.password" placeholder="Masukkan password" :required="!isEditMode" />
            </div>

            <div class="form-group">
              <label for="role">Role / Peran</label>
              <select id="role" v-model="form.role">
                <option value="USER">USER (Mahasiswa)</option>
                <option value="ADMIN">ADMIN (Administrator)</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              {{ submitting ? 'Menyimpan...' : 'Simpan Akun' }}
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
import { Plus, Users, ShieldAlert, UserCheck, Search, Edit2, Trash2 } from 'lucide-vue-next'
import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Plus, Users, ShieldAlert, UserCheck, Search, Edit2, Trash2 },
  data() {
    return {
      isSidebarOpen: false,
      users: [],
      searchQuery: '',
      showModal: false,
      isEditMode: false,
      submitting: false,
      form: {
        id_user: null,
        nama: '',
        nim: '',
        email: '',
        password: '',
        role: 'USER'
      }
    }
  },
  computed: {
    adminCount() {
      return this.users.filter(u => u.role === 'ADMIN').length
    },
    userCount() {
      return this.users.filter(u => u.role === 'USER').length
    },
    filteredUsers() {
      if (!this.searchQuery) return this.users
      const query = this.searchQuery.toLowerCase()
      return this.users.filter(u => 
        u.nama.toLowerCase().includes(query) ||
        u.nim.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query)
      )
    }
  },
  mounted() {
    this.fetchUsers()
  },
  methods: {
    async fetchUsers() {
      try {
        const res = await api.get('/user/get-all')
        this.users = res.data
      } catch (err) {
        console.error("Gagal memuat pengguna:", err)
        alert("Gagal mengambil data pengguna dari server")
      }
    },
    openCreateModal() {
      this.isEditMode = false
      this.form = {
        id_user: null,
        nama: '',
        nim: '',
        email: '',
        password: '',
        role: 'USER'
      }
      this.showModal = true
    },
    openEditModal(user) {
      this.isEditMode = true
      this.form = {
        id_user: user.id_user,
        nama: user.nama,
        nim: user.nim,
        email: user.email,
        password: '',
        role: user.role
      }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    async saveUser() {
      this.submitting = true
      try {
        if (this.isEditMode) {
          await api.put(`/user/update/${this.form.id_user}`, this.form)
          alert("Pengguna berhasil diperbarui!")
        } else {
          await api.post('/user/create', this.form)
          alert("Pengguna baru berhasil ditambahkan!")
        }
        this.showModal = false
        this.fetchUsers()
      } catch (err) {
        console.error("Gagal menyimpan pengguna:", err)
        alert(err.response?.data?.message || "Gagal menyimpan data pengguna")
      } finally {
        this.submitting = false
      }
    },
    async deleteUser(id) {
      if (confirm("Apakah Anda yakin ingin menghapus pengguna ini? Semua data terkait peminjaman, log aktivitas, dan notifikasi pengguna ini juga akan dihapus.")) {
        try {
          await api.delete(`/user/delete/${id}`)
          alert("Pengguna berhasil dihapus.")
          this.fetchUsers()
        } catch (err) {
          console.error("Gagal menghapus pengguna:", err)
          alert("Gagal menghapus pengguna dari server.")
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

/* STATS ROW */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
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
.mini-icon-wrapper.purple { background: rgba(139, 92, 246, 0.1); color: #8b5cf6; }
.mini-icon-wrapper.green { background: rgba(34, 197, 94, 0.1); color: #22c55e; }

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

.user-fullname {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 500;
}

.user-avatar-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 600;
}

.role-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.role-badge.admin {
  background: #e0e7ff;
  color: #3730a3;
}

.role-badge.user {
  background: #ecfdf5;
  color: #065f46;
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
