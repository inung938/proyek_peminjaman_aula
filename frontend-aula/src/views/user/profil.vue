<template>
  <div class="profile-container">
    <div class="profile-header-bg"></div>
    
    <div class="profile-avatar-wrapper">
      <div class="avatar-large">
        {{ userInitials }}
      </div>
      <button class="edit-avatar-btn" title="Ubah Foto Profil">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
      </button>
    </div>

    <div class="profile-content">
      <div class="profile-sidebar">
        <h3>Menu Profil</h3>
        <ul class="profile-menu">
          <li :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">Informasi Pribadi</li>
          <li :class="{ active: activeTab === 'password' }" @click="activeTab = 'password'">Keamanan & Sandi</li>
        </ul>
      </div>

      <div class="profile-main">
        <!-- TAB INFORMASI PRIBADI -->
        <div v-if="activeTab === 'info'" class="tab-pane fade-in">
          <div class="pane-header">
            <h3>Informasi Pribadi</h3>
            <p>Perbarui detail informasi profil dan kontak Anda di sini.</p>
          </div>
          
          <form class="profile-form" @submit.prevent="saveProfile">
            <div class="form-row">
              <div class="form-group">
                <label>Nama Lengkap</label>
                <input type="text" v-model="profile.nama" required />
              </div>
              <div class="form-group">
                <label>NIM / NIP</label>
                <input type="text" v-model="profile.nim" required />
              </div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input type="email" v-model="profile.email" disabled class="disabled-input" />
              <span class="help-text">Email tidak dapat diubah karena terhubung dengan akun institusi.</span>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Fakultas</label>
                <input type="text" v-model="profile.fakultas" />
              </div>
              <div class="form-group">
                <label>Program Studi</label>
                <input type="text" v-model="profile.prodi" />
              </div>
            </div>

            <div class="form-group">
              <label>Nomor Telepon / WhatsApp</label>
              <input type="tel" v-model="profile.telepon" placeholder="Contoh: 081234567890" />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-save">Simpan Perubahan</button>
            </div>
          </form>
        </div>

        <!-- TAB KATA SANDI -->
        <div v-if="activeTab === 'password'" class="tab-pane fade-in">
          <div class="pane-header">
            <h3>Ubah Kata Sandi</h3>
            <p>Pastikan akun Anda tetap aman dengan menggunakan kata sandi yang kuat.</p>
          </div>
          
          <form class="profile-form" @submit.prevent="updatePassword">
            <div class="form-group">
              <label>Kata Sandi Saat Ini</label>
              <input type="password" v-model="password.current" required />
            </div>
            
            <div class="form-group">
              <label>Kata Sandi Baru</label>
              <input type="password" v-model="password.new" required />
            </div>
            
            <div class="form-group">
              <label>Konfirmasi Kata Sandi Baru</label>
              <input type="password" v-model="password.confirm" required />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-save">Perbarui Kata Sandi</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    const user = JSON.parse(localStorage.getItem("user")) || { email: "mahasiswa@gmail.com" };
    return {
      activeTab: 'info',
      profile: {
        nama: user.email.split('@')[0],
        nim: '210123456',
        email: user.email,
        fakultas: 'Fakultas Teknik',
        prodi: 'Teknik Informatika',
        telepon: '081234567890'
      },
      password: {
        current: '',
        new: '',
        confirm: ''
      }
    }
  },
  computed: {
    userInitials() {
      return this.profile.nama.charAt(0).toUpperCase();
    }
  },
  methods: {
    saveProfile() {
      alert("Informasi profil berhasil diperbarui!");
    },
    updatePassword() {
      if (this.password.new !== this.password.confirm) {
        alert("Konfirmasi kata sandi tidak cocok!");
        return;
      }
      alert("Kata sandi berhasil diperbarui!");
      this.password = { current: '', new: '', confirm: '' };
    }
  }
}
</script>

<style scoped>
.profile-container {
  background: white;
  border-radius: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
  overflow: hidden;
  width: 100%;
  position: relative;
}

.profile-header-bg {
  height: 140px;
  background: linear-gradient(135deg, #a5b4fc, #818cf8);
}

.profile-avatar-wrapper {
  position: absolute;
  top: 90px;
  left: 40px;
  z-index: 20;
}

.avatar-large {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  font-size: 40px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 6px solid white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.edit-avatar-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  transition: all 0.2s;
}

.edit-avatar-btn:hover {
  color: #6366f1;
  transform: scale(1.05);
}

.profile-content {
  display: flex;
  padding: 80px 40px 40px;
  gap: 40px;
}

.profile-sidebar {
  width: 240px;
  flex-shrink: 0;
}

.profile-sidebar h3 {
  font-size: 13px;
  text-transform: uppercase;
  color: #94a3b8;
  letter-spacing: 1px;
  margin-bottom: 16px;
  padding-left: 16px;
}

.profile-menu {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.profile-menu li {
  padding: 12px 16px;
  border-radius: 12px;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.profile-menu li:hover {
  background: #f8fafc;
  color: #334155;
}

.profile-menu li.active {
  background: #e0e7ff;
  color: #4f46e5;
  font-weight: 600;
}

.profile-main {
  flex: 1;
}

.pane-header {
  margin-bottom: 32px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 20px;
}

.pane-header h3 {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 8px;
}

.pane-header p {
  color: #64748b;
  font-size: 14px;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 600px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

label {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  font-size: 14px;
  color: #0f172a;
  background: #f8fafc;
  transition: all 0.3s ease;
  font-family: inherit;
}

input:focus {
  outline: none;
  border-color: #6366f1;
  background: white;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.disabled-input {
  background: #f1f5f9;
  color: #94a3b8;
  cursor: not-allowed;
}

.help-text {
  font-size: 12px;
  color: #94a3b8;
  margin-top: -4px;
}

.form-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-start;
}

.btn-save {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  color: white;
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
}

.btn-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.3);
}

.fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .profile-content {
    flex-direction: column;
    padding: 80px 20px 20px;
  }
  
  .profile-sidebar {
    width: 100%;
    margin-bottom: 24px;
  }
  
  .profile-menu {
    flex-direction: row;
    overflow-x: auto;
  }
  
  .profile-menu li {
    white-space: nowrap;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
