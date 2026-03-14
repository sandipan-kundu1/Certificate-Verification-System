const express = require('express');
const multer = require('multer');
const ExcelJS = require('exceljs');
const Certificate = require('../models/Certificate');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/certificates/upload  (admin only)
router.post('/upload', protect, adminOnly, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);
    const sheet = workbook.worksheets[0];

    if (!sheet || sheet.rowCount < 2)
      return res.status(400).json({ message: 'Excel file is empty or has no data rows' });

    // Build header map from first row
    const headers = {};
    sheet.getRow(1).eachCell((cell, col) => {
      headers[cell.value?.toString().trim()] = col;
    });

    const required = ['certificateId', 'studentName', 'domain', 'startDate', 'endDate'];
    const missing = required.filter(f => !(f in headers));
    if (missing.length)
      return res.status(400).json({ message: `Missing columns: ${missing.join(', ')}` });

    const docs = [];
    sheet.eachRow((row, rowNum) => {
      if (rowNum === 1) return;
      const get = (col) => row.getCell(headers[col]).value;
      const startDate = new Date(get('startDate'));
      const endDate = new Date(get('endDate'));
      const certId = String(get('certificateId') ?? '').trim();
      if (!certId) return;
      if (isNaN(startDate) || isNaN(endDate))
        throw new Error(`Invalid date on row ${rowNum} (certificateId: ${certId})`);
      docs.push({
        certificateId: certId,
        studentName: String(get('studentName') ?? '').trim(),
        domain: String(get('domain') ?? '').trim(),
        startDate,
        endDate,
        uploadedBy: req.user._id,
      });
    });

    if (!docs.length) return res.status(400).json({ message: 'No valid data rows found' });

    const result = await Certificate.insertMany(docs, { ordered: false }).catch(err => {
      if (err.code === 11000) throw new Error('Duplicate certificate IDs found in file');
      throw err;
    });

    res.status(201).json({ message: `${result.length} certificates uploaded successfully` });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/certificates/search?id=CERT123  (public)
router.get('/search', async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ message: 'Certificate ID is required' });

    const cert = await Certificate.findOne({ certificateId: id.trim() });
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });

    res.json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/certificates  (admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const query = search
      ? { $or: [{ studentName: new RegExp(search, 'i') }, { certificateId: new RegExp(search, 'i') }] }
      : {};
    const total = await Certificate.countDocuments(query);
    const certs = await Certificate.find(query)
      .skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ certs, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/certificates/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const cert = await Certificate.findByIdAndDelete(req.params.id);
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json({ message: 'Certificate deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
