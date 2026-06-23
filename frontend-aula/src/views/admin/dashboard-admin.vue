<template>
  <div class="layout">
    <div class="sidebar-overlay" v-if="isSidebarOpen" @click="isSidebarOpen = false"></div>
    <Sidebar :isOpen="isSidebarOpen" @close="isSidebarOpen = false" />

    <div class="main">
      <Navbar @toggle-sidebar="isSidebarOpen = !isSidebarOpen" />

      <div class="content">
        <!-- WELCOME -->
        <div class="welcome-banner">
          <div class="welcome-text">
            <h1>Selamat Datang, {{ userName }} 👋</h1>
            <p>Kelola peminjaman aula dengan mudah dan efisien hari ini.</p>
          </div>
          <div class="welcome-illustration">
            <Calendar size="64" opacity="0.8" />
          </div>
        </div>

        <!-- STATS CARDS -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon-wrapper blue">
              <Users size="28" />
            </div>
            <div class="stat-info">
              <h3>Total Pengguna</h3>
              <div class="stat-value">{{ stats.users }}</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon-wrapper orange">
              <Building size="28" />
            </div>
            <div class="stat-info">
              <h3>Total Aula</h3>
              <div class="stat-value">{{ stats.aula }}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-wrapper red">
              <FileText size="28" />
            </div>
            <div class="stat-info">
              <h3>Peminjaman Aktif</h3>
              <div class="stat-value">{{ stats.peminjaman }}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-wrapper green">
              <CalendarCheck size="28" />
            </div>
            <div class="stat-info">
              <h3>Jadwal Hari Ini</h3>
              <div class="stat-value">{{ stats.jadwal }}</div>
            </div>
          </div>
        </div>

        <!-- TABLE SECTION -->
        <div class="table-section">
          <div class="table-header">
            <h2>Data Peminjaman Terbaru</h2>
            <button class="btn-primary" @click="fetchData">
              <RefreshCw size="16" /> Refresh
            </button>
          </div>
          <div class="table-container">
            <DataTable 
              :data="tableData" 
              :columns="columns" 
              class="display"
              :options="{ responsive: true, pageLength: 5, lengthMenu: [5, 10, 25, 50] }"
            >
            </DataTable>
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
import { Users, Building, FileText, CalendarCheck, Calendar, RefreshCw } from 'lucide-vue-next'

import DataTable from 'datatables.net-vue3';
import DataTablesCore from 'datatables.net-dt';

DataTable.use(DataTablesCore);

import '../../assets/css/dasboard.css'

export default {
  components: { Sidebar, Navbar, Users, Building, FileText, CalendarCheck, Calendar, RefreshCw, DataTable },
  data() {
    return {
      isSidebarOpen: false,
      userName: 'Admin',
      stats: {
        users: 0,
        aula: 0,
        peminjaman: 0,
        jadwal: 0
      },
      columns: [
        { data: 'id', title: 'ID' },
        { data: 'peminjam', title: 'Nama Peminjam' }, // ✅ FIX DI SINI
        { data: 'aula', title: 'Aula' },
        { data: 'tanggal', title: 'Tanggal' },
        { 
          data: 'status', 
          title: 'Status',
          render: function (data) {
            let className = data.toLowerCase();
            return `<span class="status-badge ${className}">${data}</span>`;
          }
        }
      ],
      tableData: []
    }
  },
  mounted() {
    const user = JSON.parse(localStorage.getItem('user'))
    if (user && user.nama) {
      this.userName = user.nama;
    } else if (user && user.email) {
      this.userName = user.email.split('@')[0];
    }
    
    this.fetchData();
  },
  methods: {
    async fetchData() {
      try {
        // ambil statistik
        const statsRes = await api.get('/dashboard/stats')
        this.stats = statsRes.data

        // ambil data tabel
        const tableRes = await api.get('/peminjaman/recent')
        this.tableData = tableRes.data.data

      } catch (err) {
        console.error("Gagal ambil data:", err)

        this.error = "Gagal mengambil data dari server"
      }
    }
  }
}
</script>

<style scoped>
.btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #4f46e5;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: #4338ca;
}
</style>