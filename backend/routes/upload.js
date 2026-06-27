const express = require('express');
const router = express.Router();
const { uploadSingle, uploadMultiple } = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.use(protect, authorize('admin'));

router.post('/', upload.single('image'), uploadSingle);
router.post('/multiple', upload.array('images', 5), uploadMultiple);

module.exports = router;
