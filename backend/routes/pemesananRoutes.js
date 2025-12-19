const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const pemesananController = require('../controllers/pemesananController');
const exportController = require('../controllers/exportController');
const auth = require('../middleware/auth');

// Setup multer untuk upload file
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '_' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const filetypes = /pdf|doc|docx|xls|xlsx|jpg|jpeg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only documents and images are allowed!'));
    }
  }
});

// CRUD Routes
router.get('/', auth, pemesananController.getAllPemesanan);
router.get('/user', auth, pemesananController.getUserPemesanan);
router.get('/:id', auth, pemesananController.getPemesananById);
router.post('/', auth, upload.single('file_upload'), pemesananController.createPemesanan);
router.put('/:id', auth, upload.single('file_upload'), pemesananController.updatePemesanan);
router.patch('/:id/status', auth, pemesananController.updateStatus);
router.delete('/:id', auth, pemesananController.deletePemesanan);

// Export Routes
router.get('/export/excel', auth, exportController.exportExcel);
router.get('/export/pdf', auth, exportController.exportPDF);

module.exports = router;