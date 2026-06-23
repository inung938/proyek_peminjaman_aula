<template>
  <aside class="sidebar" :class="{ 'sidebar-open': isOpen }">
    <div class="sidebar-header">
      <img src="/unira.png.webp" alt="Logo" class="sidebar-logo" />
      <span class="sidebar-title">E-Aula</span>
      <button class="close-sidebar" @click="$emit('close')">&times;</button>
    </div>

    <ul class="sidebar-menu">
      <li :class="{ active: $route.path === '/admin/dashboard' }" @click="go('/admin/dashboard')">
        <LayoutDashboard class="icon" size="20" /> Dashboard
      </li>
      <li :class="{ active: $route.path === '/admin/users' }" @click="go('/admin/users')">
        <Users class="icon" size="20" /> User
      </li>
      <li :class="{ active: $route.path === '/admin/aula' }" @click="go('/admin/aula')">
        <Building class="icon" size="20" /> Aula
      </li>
      <li :class="{ active: $route.path === '/admin/peminjaman' }" @click="go('/admin/peminjaman')">
        <FileText class="icon" size="20" /> Peminjaman
      </li>
      <li :class="{ active: $route.path === '/admin/jadwal' }" @click="go('/admin/jadwal')">
        <CalendarDays class="icon" size="20" /> Jadwal
      </li>
      <li :class="{ active: $route.path === '/admin/dokumen' }" @click="go('/admin/dokumen')">
        <FolderOpen class="icon" size="20" /> Dokumen
      </li>
      <li :class="{ active: $route.path === '/admin/pengumuman' }" @click="go('/admin/pengumuman')">
        <Megaphone class="icon" size="20" /> Pengumuman
      </li>
      <li :class="{ active: $route.path === '/admin/aktivitas' }" @click="go('/admin/aktivitas')">
        <Activity class="icon" size="20" /> Aktivitas
      </li>
    </ul>

    <div class="sidebar-footer">
      <button class="logout-btn" @click="logout">
        <LogOut size="20" /> Logout
      </button>
    </div>
  </aside>
</template>

<script>
import { LayoutDashboard, Users, Building, FileText, CalendarDays, FolderOpen, Megaphone, Activity, LogOut } from 'lucide-vue-next'

export default {
  components: {
    LayoutDashboard, Users, Building, FileText, CalendarDays, FolderOpen, Megaphone, Activity, LogOut
  },
  props: {
    isOpen: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    go(path) {
      this.$router.push(path)
    },
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.$router.push('/')
    }
  }
}
</script>