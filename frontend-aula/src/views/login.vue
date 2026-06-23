<template>
  <div class="login-wrapper">
    <!-- Animated background shapes -->
    <div class="shape shape-1"></div>
    <div class="shape shape-2"></div>
    <div class="shape shape-3"></div>

    <transition name="fade" appear>
      <div class="login-box">
        <div class="logo-container">
          <img src="/unira.png.webp" class="logo" alt="Logo Unira" />
        </div>

        <h2 class="title">Selamat Datang</h2>
        <p class="subtitle">Sistem Peminjaman Aula</p>

        <transition name="slide-down">
          <div v-if="error" class="error-alert">
            <span class="icon">⚠️</span> {{ error }}
          </div>
        </transition>

        <form @submit.prevent="login" class="login-form">
          <div class="input-container" :class="{ 'focused': isEmailFocused || email }">
            <div class="input-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </div>
            <div class="input-wrapper">
              <label>Email</label>
              <input 
                type="email" 
                v-model="email" 
                @focus="isEmailFocused = true" 
                @blur="isEmailFocused = false" 
              />
            </div>
          </div>

          <div class="input-container" :class="{ 'focused': isPasswordFocused || password }">
            <div class="input-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            </div>
            <div class="input-wrapper">
              <label>Password</label>
              <input 
                :type="showPassword ? 'text' : 'password'" 
                v-model="password" 
                @focus="isPasswordFocused = true" 
                @blur="isPasswordFocused = false" 
              />
            </div>
            <div class="eye-btn" @click="showPassword = !showPassword">
              <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
            </div>
          </div>

          <button type="submit" class="login-btn" :class="{ 'loading': loading }" :disabled="loading">
            <span v-if="!loading">Login Sekarang</span>
            <div v-else class="loader"></div>
          </button>
        </form>
      </div>
    </transition>
  </div>
</template>

<script>
import api from '../services/api'
import '../assets/css/login.css'
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-vue-next'

export default {
  components: {
    Mail, Lock, Eye, EyeOff, Loader2, AlertCircle
  },
  data() {
    return {
      email: '',
      password: '',
      showPassword: false,
      error: '',
      loading: false
    }
  },

  methods: {
    async login() {
      this.error = ''

      if (!this.email || !this.password) {
        this.error = "Email dan password wajib diisi!"
        return
      }

      this.loading = true

      try {
        const res = await api.post('/login', {
          email: this.email,
          password: this.password
        })

        // ✅ simpan token & user
        localStorage.setItem("token", res.data.token)
        localStorage.setItem("user", JSON.stringify(res.data.user))
        
        const role = res.data.user.role

        if (role === 'ADMIN') {
          console.log('Admin login success')
          this.$router.push('/admin/dashboard')
        } else {
          console.log('User login success')
          this.$router.push('/user/dashboard')
        }

      } catch (err) {
        // 🔥 ambil error dari backend
        if (err.response && err.response.data) {
          this.error = err.response.data.message
        } else {
          this.error = "Tidak bisa terhubung ke server. Silakan coba lagi."
        }
      }

      this.loading = false
    }
  }
}
</script>

<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
