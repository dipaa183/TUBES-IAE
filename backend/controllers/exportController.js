const Pemesanan = require('../models/Pemesanan');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { getIO } = require('../socket'); // TAMBAHAN

exports.exportExcel = async (req, res) => {
  try {
    const pemesanans = await Pemesanan.findAll({
      order: [['created_at', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Daftar Pemesanan');

    worksheet.columns = [
      { header: '#', key: 'no', width: 5 },
      { header: 'Nama Pelanggan', key: 'nama_pelanggan', width: 25 },
      { header: 'File Upload', key: 'file_upload', width: 30 },
      { header: 'Jenis Pemesanan', key: 'jenis_pemesanan', width: 20 },
      { header: 'Jenis Warna', key: 'jenis_warna', width: 15 },
      { header: 'Ukuran Kertas', key: 'ukuran_kertas', width: 15 },
      { header: 'Jumlah Copy', key: 'jumlah_copy', width: 12 },
      { header: 'Catatan', key: 'catatan', width: 30 },
      { header: 'Tanggal Pemesanan', key: 'tanggal_pemesanan', width: 18 },
      { header: 'Total Harga', key: 'total_harga', width: 15 },
      { header: 'Status', key: 'status', width: 12 }
    ];

    pemesanans.forEach((p, index) => {
      worksheet.addRow({
        no: index + 1,
        nama_pelanggan: p.nama_pelanggan,
        file_upload: p.file_upload || '-',
        jenis_pemesanan: p.jenis_pemesanan || '-',
        jenis_warna: p.jenis_warna,
        ukuran_kertas: p.ukuran_kertas,
        jumlah_copy: p.jumlah_copy,
        catatan: p.catatan || '-',
        tanggal_pemesanan: p.tanggal_pemesanan,
        total_harga: parseFloat(p.total_harga),
        status: p.status
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4361EE' }
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Socket Export Excel
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'export',
        emoji: '📤',
        message: '📤 Data pemesanan diexport ke Excel',
        data: null,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.log('Socket emit error (export excel):', err.message);
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=daftar_pemesanan.xlsx');

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    res.status(500).json({ message: 'Error exporting to Excel', error: error.message });
  }
};

exports.exportPDF = async (req, res) => {
  try {
    const pemesanans = await Pemesanan.findAll({
      order: [['created_at', 'DESC']]
    });

    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });

    // Socket Export PDF
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'export',
        emoji: '📄',
        message: '📄 Data pemesanan diexport ke PDF',
        data: null,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.log('Socket emit error (export pdf):', err.message);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=daftar_pemesanan.pdf');

    doc.pipe(res);

    doc.fontSize(16).text('Daftar Pemesanan', { align: 'center' });
    doc.moveDown();

    const tableTop = 100;
    const rowHeight = 25;
    let y = tableTop;

    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('#', 50, y, { width: 20 });
    doc.text('Nama', 70, y, { width: 80 });
    doc.text('File', 150, y, { width: 80 });
    doc.text('Jenis', 230, y, { width: 60 });
    doc.text('Warna', 290, y, { width: 50 });
    doc.text('Ukuran', 340, y, { width: 45 });
    doc.text('Copy', 385, y, { width: 30 });
    doc.text('Catatan', 415, y, { width: 100 });
    doc.text('Tanggal', 515, y, { width: 60 });
    doc.text('Harga', 575, y, { width: 60 });
    doc.text('Status', 635, y, { width: 50 });

    y += rowHeight;
    doc.moveTo(50, y).lineTo(750, y).stroke();

    doc.font('Helvetica');

    pemesanans.forEach((p, index) => {
      y += rowHeight;

      if (y > 500) {
        doc.addPage();
        y = 50;
      }

      doc.fontSize(8);
      doc.text(index + 1, 50, y, { width: 20 });
      doc.text(p.nama_pelanggan, 70, y, { width: 80 });
      doc.text(p.file_upload || '-', 150, y, { width: 80 });
      doc.text(p.jenis_pemesanan || '-', 230, y, { width: 60 });
      doc.text(p.jenis_warna, 290, y, { width: 50 });
      doc.text(p.ukuran_kertas, 340, y, { width: 45 });
      doc.text(String(p.jumlah_copy), 385, y, { width: 30 });
      doc.text(p.catatan || '-', 415, y, { width: 100 });
      doc.text(p.tanggal_pemesanan, 515, y, { width: 60 });
      doc.text('Rp ' + parseFloat(p.total_harga).toLocaleString('id-ID'), 575, y, { width: 60 });
      doc.text(p.status, 635, y, { width: 50 });
    });

    doc.end();

  } catch (error) {
    res.status(500).json({ message: 'Error exporting to PDF', error: error.message });
  }
};
