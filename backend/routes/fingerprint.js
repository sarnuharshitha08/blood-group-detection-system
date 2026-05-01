const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Fingerprint = require('../models/Fingerprint');
const TrainingData = require('../models/TrainingData');
const hybridAnalyzer = require('../services/hybridAnalyzer');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|bmp|tiff/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// POST /api/fingerprint/analyze - Analyze fingerprint for blood group
router.post('/analyze', upload.single('fingerprint'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No fingerprint image uploaded' });
    }

    if (!req.body.userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Analyze fingerprint using hybrid analyzer service
    const startTime = Date.now();
    const analysisResult = await hybridAnalyzer.analyzeFingerprint(req.file.path);
    const processingTime = Date.now() - startTime;

    // Create fingerprint record
    const fingerprint = new Fingerprint({
      userId: req.body.userId,
      fingerprintImage: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      },
      analysisResults: {
        bloodGroup: analysisResult.bloodGroup,
        confidence: analysisResult.confidence,
        features: analysisResult.features,
        processingTime: processingTime,
        modelVersion: analysisResult.modelVersion || 'v1.0'
      }
    });

    await fingerprint.save();

    res.status(201).json({
      success: true,
      fingerprintId: fingerprint._id,
      results: fingerprint.analysisResults,
      processingTime: processingTime
    });

  } catch (error) {
    console.error('Fingerprint analysis error:', error);
    res.status(500).json({ 
      message: 'Error analyzing fingerprint', 
      error: error.message 
    });
  }
});

// GET /api/fingerprint/user/:userId - Get all fingerprints for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const fingerprints = await Fingerprint.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'username email');

    const total = await Fingerprint.countDocuments({ userId });

    res.json({
      fingerprints,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Error fetching fingerprints:', error);
    res.status(500).json({ message: 'Error fetching fingerprints' });
  }
});

// GET /api/fingerprint/:id - Get specific fingerprint analysis
router.get('/:id', async (req, res) => {
  try {
    const fingerprint = await Fingerprint.findById(req.params.id)
      .populate('userId', 'username email');

    if (!fingerprint) {
      return res.status(404).json({ message: 'Fingerprint not found' });
    }

    res.json(fingerprint);

  } catch (error) {
    console.error('Error fetching fingerprint:', error);
    res.status(500).json({ message: 'Error fetching fingerprint' });
  }
});

// PUT /api/fingerprint/:id/verify - Verify fingerprint analysis
router.put('/:id/verify', async (req, res) => {
  try {
    const { verified, notes } = req.body;

    const fingerprint = await Fingerprint.findByIdAndUpdate(
      req.params.id,
      { 
        verified: verified,
        notes: notes || '',
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!fingerprint) {
      return res.status(404).json({ message: 'Fingerprint not found' });
    }

    res.json({
      success: true,
      message: 'Fingerprint verification updated',
      fingerprint
    });

  } catch (error) {
    console.error('Error updating verification:', error);
    res.status(500).json({ message: 'Error updating verification' });
  }
});

// DELETE /api/fingerprint/:id - Delete fingerprint record
router.delete('/:id', async (req, res) => {
  try {
    const fingerprint = await Fingerprint.findByIdAndDelete(req.params.id);

    if (!fingerprint) {
      return res.status(404).json({ message: 'Fingerprint not found' });
    }

    // TODO: Delete the actual file from filesystem

    res.json({
      success: true,
      message: 'Fingerprint deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting fingerprint:', error);
    res.status(500).json({ message: 'Error deleting fingerprint' });
  }
});

// GET /api/fingerprint/statistics - Get analysis statistics
router.get('/statistics', async (req, res) => {
  try {
    const stats = await Fingerprint.aggregate([
      {
        $group: {
          _id: '$analysisResults.bloodGroup',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$analysisResults.confidence' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const totalAnalyses = await Fingerprint.countDocuments();
    const verifiedAnalyses = await Fingerprint.countDocuments({ verified: true });

    res.json({
      totalAnalyses,
      verifiedAnalyses,
      bloodGroupDistribution: stats
    });

  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
});

module.exports = router;
