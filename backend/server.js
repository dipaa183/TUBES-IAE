// server.js (FINAL VERSION WITH SOCKET.IO) — Diva

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const http = require('http'); // WAJIB untuk socket.io
const { init } = require('./socket'); // import modul socket.io (buat nanti tambahkan filenya)

const { connectDB } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const pemesananRoutes = require('./routes/pemesananRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pemesanan', pemesananRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'EAI Backend API is running' });
});

// Start server
const PORT = process.env.PORT || 5000;

// WAJIB: Ubah dari app.listen menjadi server.listen
const server = http.createServer(app);

connectDB().then(() => {

  // Inisialisasi Socket.IO
  init(server, {
    origin: 'http://localhost:3000',     // frontend URL
  });

  server.listen(PORT, () => {
    console.log(`🚀 Server running with WebSocket on http://localhost:${PORT}`);
  });
});
