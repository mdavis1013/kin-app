require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const discoverRoutes = require('./routes/discover');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/discover', discoverRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Kin API listening on port ${PORT}`));