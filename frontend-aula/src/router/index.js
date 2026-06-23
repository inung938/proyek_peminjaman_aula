import { createRouter, createWebHistory } from 'vue-router'

import Login from '../views/login.vue'
import AdminDashboard from '../views/admin/dashboard-admin.vue'
import UserDashboard from '../views/user/dashboard-user.vue'

import AdminUsers from '../views/admin/users.vue'
import AdminAula from '../views/admin/aula.vue'
import AdminPeminjaman from '../views/admin/peminjaman.vue'
import AdminJadwal from '../views/admin/jadwal.vue'
import AdminDokumen from '../views/admin/dokumen.vue'
import AdminPengumuman from '../views/admin/pengumuman.vue'
import AdminAktivitas from '../views/admin/aktivitas.vue'

const routes = [
  { path: '/', component: Login },

  {
    path: '/admin/dashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/users',
    component: AdminUsers,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/aula',
    component: AdminAula,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/peminjaman',
    component: AdminPeminjaman,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/jadwal',
    component: AdminJadwal,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/dokumen',
    component: AdminDokumen,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/pengumuman',
    component: AdminPengumuman,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },
  {
    path: '/admin/aktivitas',
    component: AdminAktivitas,
    meta: { requiresAuth: true, role: 'ADMIN' }
  },

  {
    path: '/user/dashboard',
    component: UserDashboard,
    meta: { requiresAuth: true, role: 'USER' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})


// 🔐 MIDDLEWARE (ROUTE GUARD)
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user'))

  // kalau sudah login & ke login page
  if (to.path === '/' && token) {
    if (user.role === 'ADMIN') {
      return next('/admin/dashboard')
    } else {
      return next('/user/dashboard')
    }
  }

  if (to.meta.requiresAuth && !token) {
    return next('/')
  }

  if (to.meta.role && user && user.role !== to.meta.role) {
    return next(user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard')
  }

  next()
})


export default router