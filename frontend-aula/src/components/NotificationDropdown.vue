<template>
  <div class="notif-wrapper">
    <button class="notif-btn" @click="toggleDropdown" :class="{'active': isOpen}">
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <span class="badge" v-if="unreadCount > 0">{{ unreadCount }}</span>
    </button>
    
    <transition name="dropdown-anim">
      <div class="notif-panel" v-if="isOpen">
        <div class="panel-header">
          <div class="header-title">
            <h4>Notifikasi</h4>
            <span class="count-badge" v-if="unreadCount > 0">{{ unreadCount }} Baru</span>
          </div>
          <button class="mark-read-btn" @click="markAllRead" v-if="unreadCount > 0">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Tandai semua
          </button>
        </div>
        
        <div class="panel-body">
          <div v-if="notifications.length === 0" class="empty-notif">
            <div class="empty-icon">🔕</div>
            <p>Belum ada notifikasi baru</p>
          </div>
          
          <div 
            v-else
            v-for="(notif, idx) in notifications" 
            :key="idx" 
            class="notif-item" 
            :class="{ 'is-unread': !notif.read }"
            @click="markAsRead(notif)"
          >
            <div class="notif-icon-box" :class="notif.type">
              <svg v-if="notif.type === 'success'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <svg v-else-if="notif.type === 'warning'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              <svg v-else-if="notif.type === 'danger'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            </div>
            
            <div class="notif-content">
              <h5>{{ notif.title }}</h5>
              <p>{{ notif.message }}</p>
              <span class="time">{{ notif.time }}</span>
            </div>
            
            <div class="unread-dot" v-if="!notif.read"></div>
          </div>
        </div>
        
        <div class="panel-footer">
          <button class="view-all-btn">Lihat Semua Notifikasi</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isOpen: false,
      notifications: [
        { id: 1, title: 'Pengajuan Disetujui', message: 'Hore! Pengajuan Aula Utama untuk tanggal 12 Mei 2026 telah disetujui.', time: '10 menit yang lalu', type: 'success', read: false },
        { id: 2, title: 'Jadwal Bentrok', message: 'Maaf, Ruang Seminar pada 15 Mei sudah dibooking. Silakan pilih jadwal lain.', time: '1 jam yang lalu', type: 'warning', read: false },
        { id: 3, title: 'Pengajuan Ditolak', message: 'Pengajuan Aula Serbaguna ditolak karena berkas tidak lengkap.', time: 'Kemarin', type: 'danger', read: true },
        { id: 4, title: 'Pembaruan Sistem', message: 'Aplikasi E-Aula akan melakukan maintenance besok pukul 00:00.', time: '2 hari yang lalu', type: 'info', read: true }
      ]
    }
  },
  computed: {
    unreadCount() {
      return this.notifications.filter(n => !n.read).length;
    }
  },
  mounted() {
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  methods: {
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    closeDropdown() {
      if (this.isOpen) {
        this.isOpen = false;
      }
    },
    handleClickOutside(event) {
      if (!this.$el.contains(event.target)) {
        this.closeDropdown();
      }
    },
    markAllRead() {
      this.notifications.forEach(n => n.read = true);
    },
    markAsRead(notif) {
      notif.read = true;
    }
  }
}
</script>

<style scoped>
.notif-wrapper {
  position: relative;
  font-family: 'Outfit', sans-serif;
}

.notif-btn {
  background: white;
  border: 1px solid #e2e8f0;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: #64748b;
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.notif-btn:hover, .notif-btn.active {
  background: #f8fafc;
  color: #0f172a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

.badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 700;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
}

.notif-panel {
  position: absolute;
  top: calc(100% + 12px);
  right: -100px;
  width: 400px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px);
  border-radius: 24px;
  box-shadow: 0 20px 40px -10px rgba(15, 23, 42, 0.15), 0 0 0 1px rgba(226, 232, 240, 0.8);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

@media (max-width: 640px) {
  .notif-panel {
    position: fixed;
    top: 80px;
    left: 16px;
    right: 16px;
    width: auto;
  }
}

.panel-header {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  background: white;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-title h4 {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.count-badge {
  background: #e0e7ff;
  color: #4f46e5;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 12px;
}

.mark-read-btn {
  background: none;
  border: none;
  color: #6366f1;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
  padding: 6px 10px;
  border-radius: 8px;
}

.mark-read-btn:hover {
  background: #f1f5f9;
  color: #4f46e5;
}

.panel-body {
  max-height: 400px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.panel-body::-webkit-scrollbar {
  width: 6px;
}
.panel-body::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 10px;
}

.empty-notif {
  padding: 40px 20px;
  text-align: center;
  color: #64748b;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.notif-item {
  display: flex;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid #f8fafc;
  transition: all 0.2s ease;
  cursor: pointer;
  position: relative;
  background: white;
}

.notif-item:hover {
  background: #f8fafc;
}

.notif-item.is-unread {
  background: #fbfbfe;
}

.notif-icon-box {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notif-icon-box.success { background: #dcfce7; color: #16a34a; }
.notif-icon-box.warning { background: #fef3c7; color: #d97706; }
.notif-icon-box.danger { background: #fee2e2; color: #dc2626; }
.notif-icon-box.info { background: #e0f2fe; color: #0284c7; }

.notif-icon-box svg {
  width: 24px;
  height: 24px;
}

.notif-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.notif-content h5 {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 4px;
}

.notif-content p {
  font-size: 14px;
  color: #475569;
  line-height: 1.5;
  margin-bottom: 8px;
}

.notif-item.is-unread .notif-content h5,
.notif-item.is-unread .notif-content p {
  color: #0f172a;
}

.notif-item.is-unread .notif-content h5 {
  font-weight: 700;
}

.time {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 500;
}

.unread-dot {
  width: 10px;
  height: 10px;
  background: #6366f1;
  border-radius: 50%;
  position: absolute;
  top: 50%;
  right: 24px;
  transform: translateY(-50%);
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.panel-footer {
  padding: 16px;
  background: #f8fafc;
  border-top: 1px solid rgba(226, 232, 240, 0.8);
  text-align: center;
}

.view-all-btn {
  background: none;
  border: none;
  color: #64748b;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s;
}

.view-all-btn:hover {
  color: #0f172a;
}

/* Animations */
.dropdown-anim-enter-active,
.dropdown-anim-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform-origin: top center;
}

.dropdown-anim-enter-from,
.dropdown-anim-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}
</style>
