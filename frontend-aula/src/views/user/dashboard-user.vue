<template>
  <div class="dashboard-container">
    <!-- SIDEBAR -->
    <aside class="sidebar" :class="{ 'sidebar-open': isSidebarOpen }">
      <div class="sidebar-header">
        <div class="logo-icon" style="background: transparent; box-shadow: none;">
          <img src="/unira.png.webp" alt="Logo" style="width: 100%; height: 100%; object-fit: contain;" />
        </div>
        <h2>E-Aula</h2>
        <button class="close-sidebar" @click="isSidebarOpen = false">×</button>
      </div>

      <nav class="sidebar-nav">
        <ul>
          <li :class="{ active: currentView === 'dashboard' }" @click="currentView = 'dashboard'; isSidebarOpen = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            <span>Dashboard</span>
          </li>

          <li :class="{ active: currentView === 'peminjaman_saya' }" @click="currentView = 'peminjaman_saya'; isSidebarOpen = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            <span>Peminjaman Saya</span>
          </li>
          <li :class="{ active: currentView === 'ajukan' }" @click="currentView = 'ajukan'; isSidebarOpen = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            <span>Ajukan Peminjaman</span>
          </li>

          <li :class="{ active: currentView === 'profil' }" @click="currentView = 'profil'; isSidebarOpen = false">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            <span>Profil</span>
          </li>
        </ul>
      </nav>
      
      <div class="sidebar-footer">
        <button class="logout-btn" @click="logout">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          <span>Keluar</span>
        </button>
      </div>
    </aside>

    <!-- OVERLAY FOR MOBILE -->
    <div class="overlay" v-if="isSidebarOpen" @click="isSidebarOpen = false"></div>

    <!-- MAIN CONTENT -->
    <main class="main-content">
      <!-- HEADER -->
      <header class="top-header">
        <div class="header-left">
          <button class="menu-toggle" @click="isSidebarOpen = true">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
          <h2>Dashboard Overview</h2>
        </div>
        
        <div class="header-right">
          <NotificationDropdown />

          <div class="user-profile">
            <div class="avatar">
              {{ (user.email || 'U').charAt(0).toUpperCase() }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ (user.email || 'User').split('@')[0] }}</span>
              <span class="user-role">{{ user.role === 'ADMIN' ? 'Administrator' : 'Mahasiswa' }}</span>
            </div>
          </div>
        </div>
      </header>

      <div class="content-wrapper">
        
        <!-- DASHBOARD VIEW -->
        <div v-if="currentView === 'dashboard'" style="display: flex; flex-direction: column; gap: 32px;">
          <!-- WELCOME CARD -->
          <div class="welcome-card">
            <div class="welcome-content">
              <h3>Selamat Datang, {{ (user.email || 'User').split('@')[0] }}! 👋</h3>
              <p>Pantau status peminjaman aula dan kelola jadwal kegiatanmu dengan mudah hari ini.</p>
              <button class="action-btn" @click="currentView = 'ajukan'">Buat Peminjaman Baru</button>
            </div>
            <div class="welcome-illustration">
              <!-- Decorative circles -->
              <div class="circle c1"></div>
              <div class="circle c2"></div>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            </div>
          </div>

        <!-- STATS CARDS -->
        <div class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Total Peminjaman</p>
              <h4 class="stat-value">{{ stats.total }}</h4>
            </div>
          </div>

          <div class="stat-card success">
            <div class="stat-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Disetujui</p>
              <h4 class="stat-value">{{ stats.disetujui }}</h4>
            </div>
          </div>

          <div class="stat-card warning">
            <div class="stat-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Menunggu</p>
              <h4 class="stat-value">{{ stats.menunggu }}</h4>
            </div>
          </div>

          <div class="stat-card danger">
            <div class="stat-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Ditolak</p>
              <h4 class="stat-value">{{ stats.ditolak }}</h4>
            </div>
          </div>
        </div>

        <!-- RECENT ACTIVITY TABLE -->
        <div class="recent-section">
          <div class="section-header">
            <h3>Riwayat Peminjaman Terbaru</h3>
            <button class="view-all-btn" @click="currentView = 'peminjaman_saya'">Lihat Semua</button>
          </div>
          
          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>Nama Aula</th>
                  <th>Pemohon</th>
                  <th>Tanggal Kegiatan</th>
                  <th>Waktu</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="booking in recentBookings" :key="booking.id">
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
                      'badge-success': booking.status === 'DITERIMA',
                      'badge-warning': booking.status === 'PROSES',
                      'badge-danger': booking.status === 'DITOLAK'
                    }">{{ booking.status }}</span>
                  </td>
                  <td>
                    <button class="icon-btn" title="Lihat Detail" @click="viewDetail(booking)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal Detail Peminjaman (Dashboard) -->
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
                <span class="value">{{ selectedBooking.keperluan || '-' }}</span>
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
                  'badge-success': selectedBooking.status === 'DITERIMA',
                  'badge-warning': selectedBooking.status === 'PROSES',
                  'badge-danger': selectedBooking.status === 'DITOLAK'
                }">{{ selectedBooking.status }}</span>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn-cancel" @click="closeDetailModal">Tutup</button>
            </div>
          </div>
        </div>

        </div>

        <!-- FORM AJUKAN PEMINJAMAN VIEW -->
        <AjukanPeminjaman 
          v-else-if="currentView === 'ajukan'" 
          @cancel="currentView = 'dashboard'" 
          @submit="currentView = 'dashboard'" 
        />
        
        <!-- OTHER VIEWS -->
        <PeminjamanSaya v-else-if="currentView === 'peminjaman_saya'" />

        <Profil v-else-if="currentView === 'profil'" />

      </div>
    </main>
  </div>
</template>

<script>
import AjukanPeminjaman from './ajukan-peminjaman.vue'
import PeminjamanSaya from './peminjaman-saya.vue'
import NotificationDropdown from '../../components/NotificationDropdown.vue'
import Profil from './profil.vue'
import api from '../../services/api'

export default {
  components: {
    AjukanPeminjaman,
    PeminjamanSaya,
    NotificationDropdown,
    Profil
  },

  data() {
    return {
      user: (() => {
        try {
          return JSON.parse(localStorage.getItem("user")) || {}
        } catch {
          return {}
        }
      })(),

      isSidebarOpen: false,
      currentView: 'dashboard',

      stats: {
        total: 0,
        disetujui: 0,
        menunggu: 0,
        ditolak: 0
      },

      recentBookings: [],
      showDetailModal: false,
      selectedBooking: null
    }
  },

  async mounted() {
    const token = localStorage.getItem("token")

    if (!token) {
      this.$router.push('/')
      return
    }

    await this.fetchDashboardData()
  },

  methods: {
    logout() {
      localStorage.clear()
      this.$router.push('/')
    },

    viewDetail(booking) {
      this.selectedBooking = booking
      this.showDetailModal = true
    },

    closeDetailModal() {
      this.showDetailModal = false
      setTimeout(() => {
        this.selectedBooking = null
      }, 200)
    },

    async fetchDashboardData() {
  try {
    const token = localStorage.getItem("token")

    const res = await api.get('/peminjaman/get-all', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    console.log("RESPONSE:", res.data)

    const allData = res.data.data || []

    if (!this.user?.id_user) return

    const data = allData.filter(
      item => item.id_user == this.user.id_user
    )

    // STATS
    this.stats.total = data.length
    this.stats.disetujui = data.filter(i => i.status === 'DITERIMA').length
    this.stats.menunggu = data.filter(i => i.status === 'PROSES').length
    this.stats.ditolak = data.filter(i => i.status === 'DITOLAK').length

    // SORT TERBARU
    const sorted = data.sort(
      (a, b) => new Date(b.tanggal_mulai) - new Date(a.tanggal_mulai)
    )

    this.recentBookings = sorted.slice(0, 4).map(item => ({
      id: item.id_peminjaman,
      aula: item.aula?.nama_aula || 'Aula',
      icon: '🏛️',
      pemohon: item.user?.nama || 'User',
      tanggal: new Date(item.tanggal_mulai).toLocaleDateString('id-ID'),
      waktu: `${new Date(item.tanggal_mulai).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      })} - ${new Date(item.tanggal_selesai).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      })}`,
      status: item.status,
      keperluan: item.keperluan
    }))

  } catch (err) {
    console.error("ERROR FULL:", err.response?.data || err.message)
  }
}
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

* {
  font-family: 'Outfit', sans-serif;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #f8fafc;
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

body {
  background-color: #f8fafc;
}

.dashboard-container {
  display: flex;
  height: 100vh;
  width: 100%;
  background-color: #f8fafc;
  overflow: hidden;
}

/* SIDEBAR */
.sidebar {
  width: 260px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s ease;
  z-index: 50;
}

.sidebar-header {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #f1f5f9;
}

.logo-icon {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.sidebar-header h2 {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.5px;
}

.close-sidebar {
  display: none;
  background: none;
  border: none;
  font-size: 28px;
  color: #64748b;
  cursor: pointer;
  margin-left: auto;
}

.sidebar-nav {
  flex: 1;
  padding: 24px 16px;
  overflow-y: auto;
}

.sidebar-nav ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-nav li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sidebar-nav li:hover {
  background: #f1f5f9;
  color: #334155;
  transform: translateX(4px);
}

.sidebar-nav li.active {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
  color: #6366f1;
  font-weight: 600;
}

.sidebar-nav li.active svg {
  color: #6366f1;
}

.sidebar-footer {
  padding: 24px 16px;
  border-top: 1px solid #f1f5f9;
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  border: none;
  background: #fee2e2;
  color: #ef4444;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: #fecaca;
  transform: translateY(-2px);
}

/* OVERLAY */
.overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  z-index: 40;
}

/* MAIN CONTENT */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  height: 100vh;
}

/* HEADER */
.top-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 32px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #e2e8f0;
  position: sticky;
  top: 0;
  z-index: 30;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 4px;
}

.top-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #0f172a;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.notif-btn {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}

.notif-btn:hover {
  color: #0f172a;
}

.notif-btn .badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 700;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 2px solid white;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 30px;
  transition: background 0.2s;
}

.user-profile:hover {
  background: #f1f5f9;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #38bdf8, #3b82f6);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.user-role {
  font-size: 12px;
  color: #64748b;
}

/* CONTENT WRAPPER */
.content-wrapper {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

/* WELCOME CARD */
.welcome-card {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 24px;
  padding: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 40px -15px rgba(99, 102, 241, 0.5);
}

.welcome-content {
  position: relative;
  z-index: 2;
  max-width: 60%;
}

.welcome-content h3 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 12px;
}

.welcome-content p {
  font-size: 16px;
  opacity: 0.9;
  line-height: 1.6;
  margin-bottom: 24px;
}

.action-btn {
  background: white;
  color: #6366f1;
  border: none;
  padding: 14px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 25px rgba(0,0,0,0.15);
}

.welcome-illustration {
  position: absolute;
  right: 5%;
  top: 50%;
  transform: translateY(-50%);
  width: 150px;
  height: 150px;
  z-index: 1;
  opacity: 0.8;
}

.welcome-illustration svg {
  width: 100%;
  height: 100%;
  color: white;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.c1 {
  width: 300px;
  height: 300px;
  top: -150px;
  right: -50px;
}

.c2 {
  width: 200px;
  height: 200px;
  bottom: -100px;
  right: 150px;
}

/* STATS GRID */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
  border: 1px solid #f1f5f9;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.primary .stat-icon { background: #e0e7ff; color: #4f46e5; }
.success .stat-icon { background: #dcfce7; color: #16a34a; }
.warning .stat-icon { background: #fef3c7; color: #d97706; }
.danger .stat-icon { background: #fee2e2; color: #dc2626; }

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
}

/* TABLE SECTION */
.recent-section {
  background: white;
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-header h3 {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
}

.view-all-btn {
  background: #f1f5f9;
  color: #475569;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.view-all-btn:hover {
  background: #e2e8f0;
}

.table-container {
  overflow-x: auto;
}

.modern-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 600px;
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
  background: #f1f5f9;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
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

.icon-btn {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;
}

.icon-btn:hover {
  background: #f1f5f9;
  color: #334155;
}

/* RESPONSIVE */
@media (max-width: 1024px) {
  .welcome-illustration {
    display: none;
  }
  .welcome-content {
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: -260px;
    height: 100vh;
  }

  .sidebar-open {
    left: 0;
  }

  .close-sidebar {
    display: block;
  }

  .overlay {
    display: block;
  }

  .menu-toggle {
    display: block;
  }

  .top-header {
    padding: 16px 20px;
  }

  .content-wrapper {
    padding: 20px;
  }

  .welcome-card {
    padding: 24px;
  }

  .welcome-content h3 {
    font-size: 24px;
  }

  .user-info {
    display: none;
  }

  .recent-section {
    padding: 20px;
  }
}

</style>
