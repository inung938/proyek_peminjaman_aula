<template>
  <header class="navbar">
    <div class="navbar-left">
      <button class="menu-toggle" @click="$emit('toggle-sidebar')">
        <Menu size="24" />
      </button>
      <h3 class="navbar-title">{{ pageTitle }}</h3>
    </div>

    <div class="navbar-right">
      <button class="notification-btn">
        <Bell size="20" />
        <span class="badge"></span>
      </button>
      
      <div class="user-profile">
        <div class="user-avatar">
          {{ initial }}
        </div>
        <div class="user-info">
          <span class="user-name">{{ userName }}</span>
          <span class="user-role">Administrator</span>
        </div>
        <ChevronDown size="16" class="dropdown-icon" />
      </div>
    </div>
  </header>
</template>

<script>
import { Bell, ChevronDown, Menu } from 'lucide-vue-next'

export default {
  components: {
    Bell, ChevronDown, Menu
  },
  data() {
    return {
      user: null
    }
  },
  computed: {
    pageTitle() {
      const path = this.$route.path;
      if (path === '/dashboard') return 'Dashboard';
      if (!path || path === '/') return 'Beranda';
      return path.replace('/', '').charAt(0).toUpperCase() + path.slice(2);
    },
    userName() {
      if (this.user && this.user.nama) return this.user.nama;
      if (this.user && this.user.email) return this.user.email.split('@')[0];
      return 'Admin';
    },
    initial() {
      return this.userName.charAt(0).toUpperCase();
    }
  },
  mounted() {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this.user = JSON.parse(storedUser);
    }
  }
}
</script>

<style scoped>
.notification-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  transition: background 0.2s;
}

.notification-btn:hover {
  background: #f3f4f6;
  color: #111827;
}

.badge {
  position: absolute;
  top: 8px;
  right: 10px;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
  border: 2px solid white;
}

.dropdown-icon {
  color: #9ca3af;
  margin-left: 4px;
}
</style>