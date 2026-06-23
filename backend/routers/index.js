const express = require('express');
const { registerUser, loginUser} = require('../controllers/auth');
const { createAula, updateAula, deleteAula, getallAula, getbyidAula} = require('../controllers/aula');
const { createPeminjaman, updatePeminjaman, deletePeminjaman, getallPeminjaman, getbyidPeminjaman, updateStatus, getRecentPeminjaman} = require('../controllers/peminjaman');
const { createAktivitas, deleteAktivitas, getallAktivitas, getbyidAktivitas} = require('../controllers/longaktivitas');
const { createJadwal, updateJadwal, deleteJadwal, getallJadwal, getbyidJadwal} = require('../controllers/jadwal');
const { createPengumuman, updatePengumuman, deletePengumuman, getallPengumuman, getbyidPengumuman} = require('../controllers/pengumuman');
const { createDokumen, updateDokumen, deleteDokumen, getallDokumen, getbyidDokumen} = require('../controllers/dokumen');
const { getStats } = require('../controllers/dashboard');
const { getallUser, getbyidUser, createUser, updateUser, deleteUser } = require('../controllers/user');
// const auth = require('../middleware/cek_auth');
const isAdmin = require('../middleware/isAdmin');
const isLogin = require('../middleware/isLogin')
const upload = require('../middleware/upload')

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/user/get-all', isLogin, isAdmin, getallUser);
router.get('/user/get-by-id/:id', isLogin, isAdmin, getbyidUser);
router.post('/user/create', isLogin, isAdmin, createUser);
router.put('/user/update/:id', isLogin, isAdmin, updateUser);
router.delete('/user/delete/:id', isLogin, isAdmin, deleteUser);

router.get('/dashboard/stats', isLogin, isAdmin, getStats);

router.get('/peminjaman/recent', isLogin, isAdmin, getRecentPeminjaman);

router.get('/aula/get-all', isLogin, getallAula);
router.get('/aula/get-by-id/:id', isLogin, getbyidAula);
router.post('/aula/create', isLogin, isAdmin, createAula);
router.put('/aula/update/:id', isLogin, isAdmin, updateAula);
router.delete('/aula/delete/:id', isLogin, isAdmin, deleteAula);

router.get('/peminjaman/get-all', isLogin, getallPeminjaman);
router.get('/peminjaman/get-by-id/:id', isLogin, getbyidPeminjaman);
router.post('/peminjaman/create', isLogin, createPeminjaman);
router.put('/peminjaman/update/:id', isLogin, updatePeminjaman);
router.patch('/peminjaman/update-status/:id/status', isLogin, isAdmin, updateStatus);
router.delete('/peminjaman/delete/:id', isLogin, deletePeminjaman);

router.get('/aktivitas/get-all', isLogin, getallAktivitas);
router.get('/aktivitas/get-by-id/:id', isLogin, getbyidAktivitas);
router.post('/aktivitas/create', isLogin, createAktivitas);
router.delete('/aktivitas/delete/:id', isLogin, deleteAktivitas);

router.get('/jadwal/get-all', isLogin, getallJadwal);
router.get('/jadwal/get-by-id/:id', isLogin, getbyidJadwal);
router.post('/jadwal/create', isLogin, isAdmin, createJadwal);
router.put('/jadwal/update/:id', isLogin, isAdmin, updateJadwal);
router.delete('/jadwal/delete/:id', isLogin, isAdmin, deleteJadwal);

router.get('/pengumuman/get-all', isLogin, getallPengumuman);
router.get('/pengumuman/get-by-id/:id', isLogin, getbyidPengumuman);
router.post('/pengumuman/create', isLogin, isAdmin, createPengumuman);
router.put('/pengumuman/update/:id', isLogin, isAdmin, updatePengumuman);
router.delete('/pengumuman/delete/:id', isLogin, isAdmin, deletePengumuman);

router.get('/dokumen/get-all', isLogin, getallDokumen);
router.get('/dokumen/get-by-id/:id', isLogin, getbyidDokumen);
router.post('/dokumen/create', isLogin, upload.single('file'), createDokumen);
router.put('/dokumen/update/:id', isLogin, upload.single('file'), updateDokumen);
router.delete('/dokumen/delete/:id', isLogin, deleteDokumen);

module.exports = router;