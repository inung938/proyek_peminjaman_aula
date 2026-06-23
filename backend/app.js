require('dotenv').config()
const express = require('express');
const app = express();
const userRoutes = require('./routers/index');
const cors = require('cors')

require('./scheduler/jadwalStatus');

app.use(cors());
app.use(express.json());
app.use('/api/users', userRoutes);

app.listen(3000, () => {
    console.log('server berjalan di http://localhost:3000');
})