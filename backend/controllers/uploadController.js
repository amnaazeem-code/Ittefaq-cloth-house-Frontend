// @desc    Upload single image
// @route   POST /api/upload
// @access  Private/Admin
exports.uploadSingle = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a file' });
  }

  // If Cloudinary is used, path is in req.file.path. Else local filename relative url
  const fileUrl = process.env.USE_CLOUDINARY === 'true' 
    ? req.file.path 
    : `/uploads/${req.file.filename}`;

  res.status(200).json({
    success: true,
    url: fileUrl,
  });
};

// @desc    Upload multiple images
// @route   POST /api/upload/multiple
// @access  Private/Admin
exports.uploadMultiple = (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: 'Please upload some files' });
  }

  const urls = req.files.map((file) => {
    return process.env.USE_CLOUDINARY === 'true' 
      ? file.path 
      : `/uploads/${file.filename}`;
  });

  res.status(200).json({
    success: true,
    urls,
  });
};
