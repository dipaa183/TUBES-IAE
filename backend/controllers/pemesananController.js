const Pemesanan = require('../models/Pemesanan');
const { getIO } = require('../socket'); // TAMBAHAN

// Fungsi hitung harga
function calculatePrice(jenis_warna, ukuran_kertas, jumlah_copy) {
  let harga = jenis_warna === 'Berwarna' ? 1000 : 500;

  switch (ukuran_kertas) {
    case 'A3':
      harga *= 1.5;
      break;
    case 'Legal':
      harga *= 1.2;
      break;
    case 'F4':
      harga *= 1.1;
      break;
  }

  return harga * jumlah_copy;
}

exports.getAllPemesanan = async (req, res) => {
  try {
    const pemesanans = await Pemesanan.findAll({
      order: [['created_at', 'DESC']]
    });
    res.json(pemesanans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPemesananById = async (req, res) => {
  try {
    const pemesanan = await Pemesanan.findByPk(req.params.id);

    if (!pemesanan) {
      return res.status(404).json({ message: 'Pemesanan not found' });
    }

    res.json(pemesanan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserPemesanan = async (req, res) => {
  try {
    const pemesanans = await Pemesanan.findAll({
      where: { user_id: req.userId },
      order: [['created_at', 'DESC']]
    });
    res.json(pemesanans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createPemesanan = async (req, res) => {
  try {
    const { nama_pelanggan, jenis_pemesanan, jenis_warna, ukuran_kertas, jumlah_copy, catatan, tanggal_pemesanan } = req.body;

    const total_harga = calculatePrice(jenis_warna, ukuran_kertas, jumlah_copy);

    const pemesanan = await Pemesanan.create({
      user_id: req.userId,
      nama_pelanggan,
      file_upload: req.file ? req.file.filename : null,
      jenis_pemesanan,
      jenis_warna,
      ukuran_kertas,
      jumlah_copy,
      catatan,
      tanggal_pemesanan,
      total_harga,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Pemesanan created successfully',
      pemesanan
    });

    // SOCKET.IO NOTIFICATION: CREATE
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'create',
        emoji: '🟢',
        message: `🟢 Pemesanan baru oleh ${nama_pelanggan}`,
        data: pemesanan,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.log('Socket error (create):', err.message);
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updatePemesanan = async (req, res) => {
  try {
    const { nama_pelanggan, jenis_pemesanan, jenis_warna, ukuran_kertas, jumlah_copy, catatan, tanggal_pemesanan, status } = req.body;

    const pemesanan = await Pemesanan.findByPk(req.params.id);

    if (!pemesanan) {
      return res.status(404).json({ message: 'Pemesanan not found' });
    }

    const total_harga = calculatePrice(
      jenis_warna || pemesanan.jenis_warna,
      ukuran_kertas || pemesanan.ukuran_kertas,
      jumlah_copy || pemesanan.jumlah_copy
    );

    await pemesanan.update({
      nama_pelanggan: nama_pelanggan || pemesanan.nama_pelanggan,
      file_upload: req.file ? req.file.filename : pemesanan.file_upload,
      jenis_pemesanan: jenis_pemesanan || pemesanan.jenis_pemesanan,
      jenis_warna: jenis_warna || pemesanan.jenis_warna,
      ukuran_kertas: ukuran_kertas || pemesanan.ukuran_kertas,
      jumlah_copy: jumlah_copy || pemesanan.jumlah_copy,
      catatan: catatan || pemesanan.catatan,
      tanggal_pemesanan: tanggal_pemesanan || pemesanan.tanggal_pemesanan,
      status: status || pemesanan.status,
      total_harga
    });

    res.json({
      message: 'Pemesanan updated successfully',
      pemesanan
    });

    // SOCKET.IO NOTIFICATION: UPDATE
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'update',
        emoji: '✏️',
        message: `✏️ Pemesanan oleh ${pemesanan.nama_pelanggan} diperbarui`,
        data: pemesanan,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.log('Socket error (update):', err.message);
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deletePemesanan = async (req, res) => {
  try {
    const pemesanan = await Pemesanan.findByPk(req.params.id);

    if (!pemesanan) {
      return res.status(404).json({ message: 'Pemesanan not found' });
    }

    await pemesanan.destroy();

    res.json({ message: 'Pemesanan deleted successfully' });

    // SOCKET.IO NOTIFICATION: DELETE
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'delete',
        emoji: '🗑️',
        message: `🗑️ Pemesanan oleh ${pemesanan.nama_pelanggan} telah dihapus`,
        data: { id: pemesanan.id },
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.log('Socket error (delete):', err.message);
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const pemesanan = await Pemesanan.findByPk(req.params.id);

    if (!pemesanan) {
      return res.status(404).json({ message: 'Pemesanan not found' });
    }

    await pemesanan.update({ status });

    res.json({
      message: 'Status updated successfully',
      pemesanan
    });

    // SOCKET.IO NOTIFICATION: STATUS UPDATE
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'status',
        emoji: '🔄',
        message: `🔄 Status pemesanan ${pemesanan.nama_pelanggan} → ${status}`,
        data: pemesanan,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.log('Socket error (status):', err.message);
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
