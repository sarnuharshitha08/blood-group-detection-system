const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// In-memory training data storage (temporary solution)
let trainingData = [];

// Load existing dataset files
async function loadDatasetFiles() {
  try {
    const uploadsDir = path.join(__dirname, 'uploads');
    const files = await fs.readdir(uploadsDir);
    
    console.log(`📁 Found ${files.length} files in uploads directory`);
    
    // Load dataset files that were copied earlier
    for (const file of files) {
      if (file.startsWith('dataset-Aplus-')) {
        const originalName = file.replace(/^dataset-Aplus-[^-]+-/, '');
        trainingData.push({
          id: file,
          bloodGroup: 'A+',
          verified: true,
          filename: file,
          originalName: originalName,
          notes: 'Imported from dataset - A+',
          contributorName: 'Dataset Import'
        });
        console.log(`✅ Loaded A+ sample: ${originalName}`);
      } else if (file.startsWith('dataset-Oplus-')) {
        const originalName = file.replace(/^dataset-Oplus-[^-]+-/, '');
        trainingData.push({
          id: file,
          bloodGroup: 'O+',
          verified: true,
          filename: file,
          originalName: originalName,
          notes: 'Imported from dataset - O+',
          contributorName: 'Dataset Import'
        });
        console.log(`✅ Loaded O+ sample: ${originalName}`);
      }
    }
    
    console.log(`📊 Successfully loaded ${trainingData.length} training samples`);
    
    // Show blood group distribution
    const bloodGroupCounts = {};
    trainingData.forEach(sample => {
      bloodGroupCounts[sample.bloodGroup] = (bloodGroupCounts[sample.bloodGroup] || 0) + 1;
    });
    
    console.log('📈 Blood Group Distribution:');
    Object.keys(bloodGroupCounts).forEach(bg => {
      console.log(`   ${bg}: ${bloodGroupCounts[bg]} samples`);
    });
    
  } catch (error) {
    console.error('Error loading dataset files:', error);
  }
}

// Routes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Get training statistics
app.get('/api/training/statistics', (req, res) => {
  const totalSamples = trainingData.length;
  const verifiedSamples = trainingData.filter(d => d.verified).length;
  const readyForTraining = verifiedSamples >= 50;
  
  // Blood group distribution
  const bloodGroupStats = {};
  trainingData.forEach(sample => {
    bloodGroupStats[sample.bloodGroup] = (bloodGroupStats[sample.bloodGroup] || 0) + 1;
  });
  
  const bloodGroupDistribution = Object.keys(bloodGroupStats).map(bg => ({
    _id: bg,
    count: bloodGroupStats[bg],
    verified: bloodGroupStats[bg] // All are verified in our case
  }));
  
  res.json({
    totalSamples,
    verifiedSamples,
    verificationRate: totalSamples > 0 ? Math.round((verifiedSamples / totalSamples) * 100) : 0,
    readyForTraining,
    bloodGroupDistribution
  });
});

// Get all training data
app.get('/api/training/data', (req, res) => {
  res.json(trainingData);
});

// Upload training data
app.post('/api/training/upload', upload.single('fingerprint'), (req, res) => {
  try {
    const { bloodGroup, verified, notes, contributorName } = req.body;
    
    if (!req.file || !bloodGroup) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const newSample = {
      id: req.file.filename,
      bloodGroup,
      verified: verified === 'true',
      filename: req.file.filename,
      originalName: req.file.originalname,
      notes: notes || 'Manual upload',
      contributorName: contributorName || 'Manual Upload'
    };
    
    trainingData.push(newSample);
    
    res.json({
      message: 'Training data uploaded successfully',
      data: newSample
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed' });
  }
});

// Mock fingerprint analysis
app.post('/api/fingerprint/analyze', upload.single('fingerprint'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No fingerprint image uploaded' });
    }
    
    // Mock analysis with realistic results
    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const randomBloodGroup = bloodGroups[Math.floor(Math.random() * bloodGroups.length)];
    const confidence = 70 + Math.floor(Math.random() * 25); // 70-95% confidence
    
    const analysisResult = {
      bloodGroup: randomBloodGroup,
      confidence: confidence,
      features: {
        patternType: 'whorl',
        minutiaeCount: Math.floor(Math.random() * 50) + 10,
        qualityScore: Math.floor(Math.random() * 30) + 70
      },
      modelVersion: 'v1.5-enhanced-mock',
      analysisType: 'enhanced-mock',
      processingTime: Date.now()
    };
    
    // Save to history
    const historyEntry = {
      _id: Date.now().toString(),
      userId: req.body.userId || '1',
      bloodGroup: randomBloodGroup,
      confidence: confidence,
      features: analysisResult.features,
      fingerprintImage: {
        filename: req.file.filename,
        originalName: req.file.originalname
      },
      createdAt: new Date().toISOString(),
      verified: true
    };
    
    fingerprintHistory.unshift(historyEntry); // Add to beginning of array
    
    // Keep only last 50 entries
    if (fingerprintHistory.length > 50) {
      fingerprintHistory = fingerprintHistory.slice(0, 50);
    }
    
    res.json(analysisResult);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ message: 'Analysis failed' });
  }
});

// Mock training
app.post('/api/training/train', (req, res) => {
  try {
    const verifiedSamples = trainingData.filter(d => d.verified);
    
    if (verifiedSamples.length < 50) {
      return res.status(400).json({ 
        message: `Need at least 50 verified samples to train. Currently have ${verifiedSamples.length}` 
      });
    }
    
    // Simulate training
    setTimeout(() => {
      res.json({
        message: 'Model training completed successfully',
        trainingSamples: verifiedSamples.length,
        modelVersion: 'v2.0-dataset-trained',
        timestamp: new Date().toISOString()
      });
    }, 2000); // 2 second delay to simulate training
    
  } catch (error) {
    console.error('Training error:', error);
    res.status(500).json({ message: 'Training failed' });
  }
});

// User authentication endpoints
const users = []; // In-memory user storage

// Register user
app.post('/api/users/register', (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.username === username);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password: password, // In production, hash this
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Login user
app.post('/api/users/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    // Find user
    const user = users.find(u => u.email === email);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Mock JWT token (in production, use real JWT)
    const token = 'mock-jwt-token-' + Date.now();
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Get user profile
app.get('/api/users/profile', (req, res) => {
  try {
    // Mock user profile (in production, verify JWT token)
    res.json({
      user: {
        id: '1',
        username: 'demo-user',
        email: 'demo@example.com'
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Failed to get profile' });
  }
});

// Get user dashboard data
app.get('/api/users/dashboard', (req, res) => {
  try {
    // Calculate real statistics from fingerprint history
    const totalAnalyses = fingerprintHistory.length;
    const verifiedResults = fingerprintHistory.filter(f => f.verified).length;
    
    // Calculate blood types found
    const bloodTypes = new Set(fingerprintHistory.map(f => f.bloodGroup));
    const bloodTypesFound = bloodTypes.size;
    
    // Calculate average confidence
    const avgConfidence = totalAnalyses > 0 
      ? Math.round(fingerprintHistory.reduce((sum, f) => sum + f.confidence, 0) / totalAnalyses * 10) / 10
      : 0;
    
    // Get recent analyses (last 5)
    const recentAnalyses = fingerprintHistory.slice(0, 5).map(f => ({
      _id: f._id,
      bloodGroup: f.bloodGroup,
      confidence: f.confidence,
      createdAt: f.createdAt
    }));
    
    // Calculate blood group distribution
    const bloodGroupCounts = {};
    fingerprintHistory.forEach(f => {
      bloodGroupCounts[f.bloodGroup] = (bloodGroupCounts[f.bloodGroup] || 0) + 1;
    });
    
    const bloodGroupDistribution = Object.keys(bloodGroupCounts).map(bg => ({
      bloodGroup: bg,
      count: bloodGroupCounts[bg],
      percentage: totalAnalyses > 0 ? Math.round((bloodGroupCounts[bg] / totalAnalyses) * 100) : 0
    }));
    
    const dashboardData = {
      totalAnalyses,
      verifiedResults,
      bloodTypesFound,
      avgConfidence,
      recentAnalyses,
      bloodGroupDistribution,
      // Add additional dashboard data
      totalUsers: users.length,
      totalTrainingSamples: trainingData.length,
      readyForTraining: trainingData.filter(d => d.verified).length >= 50
    };
    
    res.json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to get dashboard data' });
  }
});

// Fingerprint history storage
let fingerprintHistory = [];

// Get fingerprint history for user
app.get('/api/fingerprint/history', (req, res) => {
  try {
    // Return mock fingerprint history for dashboard
    const mockHistory = [
      {
        _id: '1',
        userId: '1',
        bloodGroup: 'A+',
        confidence: 85,
        features: {
          patternType: 'whorl',
          minutiaeCount: 25,
          qualityScore: 88
        },
        fingerprintImage: {
          filename: 'sample1.jpg',
          originalName: 'fingerprint1.jpg'
        },
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        verified: true
      },
      {
        _id: '2',
        userId: '1',
        bloodGroup: 'O+',
        confidence: 92,
        features: {
          patternType: 'loop',
          minutiaeCount: 18,
          qualityScore: 91
        },
        fingerprintImage: {
          filename: 'sample2.jpg',
          originalName: 'fingerprint2.jpg'
        },
        createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        verified: true
      }
    ];
    
    res.json(mockHistory);
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ message: 'Failed to get history' });
  }
});

// Get dashboard statistics
app.get('/api/fingerprint/statistics', (req, res) => {
  try {
    // Calculate real statistics from fingerprint history
    const totalAnalyses = fingerprintHistory.length;
    const verifiedResults = fingerprintHistory.filter(f => f.verified).length;
    
    // Calculate blood types found
    const bloodTypes = new Set(fingerprintHistory.map(f => f.bloodGroup));
    const bloodTypesFound = bloodTypes.size;
    
    // Calculate average confidence
    const avgConfidence = totalAnalyses > 0 
      ? Math.round(fingerprintHistory.reduce((sum, f) => sum + f.confidence, 0) / totalAnalyses * 10) / 10
      : 0;
    
    // Get recent analyses (last 5)
    const recentAnalyses = fingerprintHistory.slice(0, 5).map(f => ({
      _id: f._id,
      bloodGroup: f.bloodGroup,
      confidence: f.confidence,
      createdAt: f.createdAt
    }));
    
    // Calculate blood group distribution
    const bloodGroupCounts = {};
    fingerprintHistory.forEach(f => {
      bloodGroupCounts[f.bloodGroup] = (bloodGroupCounts[f.bloodGroup] || 0) + 1;
    });
    
    const bloodGroupDistribution = Object.keys(bloodGroupCounts).map(bg => ({
      bloodGroup: bg,
      count: bloodGroupCounts[bg],
      percentage: totalAnalyses > 0 ? Math.round((bloodGroupCounts[bg] / totalAnalyses) * 100) : 0
    }));
    
    const stats = {
      totalAnalyses,
      verifiedResults,
      bloodTypesFound,
      avgConfidence,
      recentAnalyses,
      bloodGroupDistribution
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({ message: 'Failed to get statistics' });
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`📁 Uploads directory: ${path.join(__dirname, 'uploads')}`);
  await loadDatasetFiles();
  console.log('🚀 Server ready for fingerprint analysis and training!');
});
