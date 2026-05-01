const express = require('express');
const router = express.Router();
const datasetImporter = require('../services/datasetImporter');

// Import entire dataset
router.post('/import', async (req, res) => {
  try {
    console.log('🚀 Starting dataset import...');
    
    // Start the import process
    const report = await datasetImporter.importDataset();
    
    res.json({
      message: 'Dataset import completed successfully',
      report: report
    });

  } catch (error) {
    console.error('❌ Dataset import failed:', error);
    res.status(500).json({ 
      message: 'Dataset import failed', 
      error: error.message 
    });
  }
});

// Import sample subset for testing
router.post('/import-sample', async (req, res) => {
  try {
    const { bloodGroups = ['A+', 'O+'], samplesPerGroup = 20 } = req.body;
    
    console.log(`🎯 Importing sample subset: ${samplesPerGroup} samples per group`);
    
    const report = await datasetImporter.importSampleSubset(bloodGroups, samplesPerGroup);
    
    res.json({
      message: 'Sample subset imported successfully',
      report: report
    });

  } catch (error) {
    console.error('❌ Sample import failed:', error);
    res.status(500).json({ 
      message: 'Sample import failed', 
      error: error.message 
    });
  }
});

// Get import progress
router.get('/progress', async (req, res) => {
  try {
    const progress = await datasetImporter.getImportProgress();
    res.json(progress);
  } catch (error) {
    console.error('❌ Error getting progress:', error);
    res.status(500).json({ 
      message: 'Failed to get progress', 
      error: error.message 
    });
  }
});

// Train model with imported dataset
router.post('/train-model', async (req, res) => {
  try {
    const result = await datasetImporter.trainModelAfterImport();
    res.json(result);
  } catch (error) {
    console.error('❌ Model training failed:', error);
    res.status(500).json({ 
      message: 'Model training failed', 
      error: error.message 
    });
  }
});

// Clear imported data
router.delete('/clear', async (req, res) => {
  try {
    const deletedCount = await datasetImporter.clearImportedData();
    res.json({
      message: 'Imported data cleared successfully',
      deletedCount: deletedCount
    });
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    res.status(500).json({ 
      message: 'Failed to clear data', 
      error: error.message 
    });
  }
});

module.exports = router;
