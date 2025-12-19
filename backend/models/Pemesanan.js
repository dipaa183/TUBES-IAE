const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pemesanan = sequelize.define('Pemesanan', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  nama_pelanggan: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  file_upload: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  jenis_pemesanan: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  jenis_warna: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  ukuran_kertas: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  jumlah_copy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  catatan: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tanggal_pemesanan: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'completed'),
    defaultValue: 'pending'
  },
  total_harga: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Pemesanan;