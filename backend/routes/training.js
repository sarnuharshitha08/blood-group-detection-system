const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const TrainingData = require('../models/TrainingData');
const realMLAnalyzer = require('../services/realMLAnalyzer');

// Configure multer for training data uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/training/');
  },
  filename: (req, file, cb) => {
    cb(null, 'training-' + Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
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

// Upload training data
router.post('/upload', upload.single('fingerprint'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No fingerprint image uploaded' });
    }

    const { bloodGroup, verified, notes, contributorName } = req.body;
    
    if (!bloodGroup) {
      return res.status(400).json({ message: 'Blood group is required' });
    }

    // Validate blood group
    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    if (!validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({ message: 'Invalid blood group' });
    }

    // Create training data record
    const trainingSample = new TrainingData({
      bloodGroup: bloodGroup,
      verified: verified === 'true',
      notes: notes || '',
      contributorName: contributorName || 'Anonymous',
      fingerprintImage: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });

    await trainingSample.save();

    res.status(201).json({
      message: 'Training data uploaded successfully',
      trainingData: trainingSample
    });

  } catch (error) {
    console.error('Error uploading training data:', error);
    res.status(500).json({ message: 'Failed to upload training data' });
  }
});

// Get all training data
router.get('/all', async (req, res) => {
  try {
    const { page = 1, limit = 20, bloodGroup, verified } = req.query;
    
    const filter = {};
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (verified !== undefined) filter.verified = verified === 'true';

    const trainingData = await TrainingData.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('bloodGroup verified notes contributorName createdAt fingerprintImage.filename');

    const total = await TrainingData.countDocuments(filter);

    res.json({
      trainingData,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      statistics: await getTrainingStatistics()
    });

  } catch (error) {
    console.error('Error fetching training data:', error);
    res.status(500).json({ message: 'Failed to fetch training data' });
  }
});

// Get training statistics
router.get('/statistics', async (req, res) => {
  try {
    const statistics = await getTrainingStatistics();
    res.json(statistics);
  } catch (error) {
    console.error('Error fetching training statistics:', error);
    res.status(500).json({ message: 'Failed to fetch training statistics' });
  }
});

// Train model with collected data
router.post('/train', async (req, res) => {
  try {
    const { useVerifiedOnly = true, minSamples = 50 } = req.body;
    
    // Get training data
    const filter = useVerifiedOnly ? { verified: true } : {};
    const trainingData = await TrainingData.find(filter);
    
    if (trainingData.length < minSamples) {
      return res.status(400).json({ 
        message: `Insufficient training data. Need at least ${minSamples} samples, have ${trainingData.length}` 
      });
    }

    // Prepare training data for ML model
    const preparedData = await prepareTrainingData(trainingData);
    
    // Train the model
    const trainingResult = await realMLAnalyzer.trainModel(preparedData);
    
    if (trainingResult) {
      res.json({
        message: 'Model training completed successfully',
        trainingSamples: trainingData.length,
        modelVersion: 'v2.0-real-ml',
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(500).json({ message: 'Model training failed' });
    }

  } catch (error) {
    console.error('Error training model:', error);
    res.status(500).json({ message: 'Failed to train model' });
  }
});

// Delete training data
router.delete('/:id', async (req, res) => {
  try {
    const trainingData = await TrainingData.findById(req.params.id);
    
    if (!trainingData) {
      return res.status(404).json({ message: 'Training data not found' });
    }

    // Delete the image file
    try {
      await fs.unlink(trainingData.fingerprintImage.path);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }

    // Delete the database record
    await TrainingData.findByIdAndDelete(req.params.id);

    res.json({ message: 'Training data deleted successfully' });

  } catch (error) {
    console.error('Error deleting training data:', error);
    res.status(500).json({ message: 'Failed to delete training data' });
  }
});

// Verify training data
router.patch('/:id/verify', async (req, res) => {
  try {
    const { verified, notes } = req.body;
    
    const trainingData = await TrainingData.findById(req.params.id);
    
    if (!trainingData) {
      return res.status(404).json({ message: 'Training data not found' });
    }

    trainingData.verified = verified;
    if (notes) trainingData.notes = notes;
    trainingData.verifiedAt = new Date();
    
    await trainingData.save();

    res.json({
      message: 'Training data verification updated',
      trainingData
    });

  } catch (error) {
    console.error('Error verifying training data:', error);
    res.status(500).json({ message: 'Failed to verify training data' });
  }
});

// Helper function to get training statistics
async function getTrainingStatistics() {
  const total = await TrainingData.countDocuments();
  const verified = await TrainingData.countDocuments({ verified: true });
  
  const bloodGroupStats = await TrainingData.aggregate([
    {
      $group: {
        _id: '$bloodGroup',
        count: { $sum: 1 },
        verified: { $sum: { $cond: ['$verified', 1, 0] } }
      }
    },
    { $sort: { count: -1 } }
  ]);

  const recentUploads = await TrainingData.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
  });

  return {
    totalSamples: total,
    verifiedSamples: verified,
    verificationRate: total > 0 ? (verified / total * 100).toFixed(1) : 0,
    bloodGroupDistribution: bloodGroupStats,
    recentUploads,
    readyForTraining: verified >= 50 // Minimum samples needed for training
  };
}

// Helper function to prepare training data
async function prepareTrainingData(trainingData) {
  const preparedData = [];
  
  for (const sample of trainingData) {
    try {
      // Extract features from the fingerprint image
      const features = await realMLAnalyzer.featureExtractor.extractComprehensiveFeatures(
        await realMLAnalyzer.advancedPreprocessing(sample.fingerprintImage.path)
      );
      
      preparedData.push({
        features: features,
        label: sample.bloodGroup,
        verified: sample.verified,
        id: sample._id
      });
    } catch (error) {
      console.error('Error processing training sample:', sample._id, error);
    }
  }
  
  return preparedData;
}

module.exports = router;
