const fs = require('fs').promises;
const path = require('path');
const TrainingData = require('../models/TrainingData');
const realMLAnalyzer = require('./realMLAnalyzer');

class DatasetImporter {
  constructor() {
    this.datasetPath = 'C:\\Users\\harsh\\Downloads\\archive (1)\\dataset_blood_group';
    this.bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    this.importStats = {
      totalProcessed: 0,
      successful: 0,
      failed: 0,
      byBloodGroup: {}
    };
  }

  async importDataset() {
    console.log('🚀 Starting dataset import...');
    console.log('📁 Dataset path:', this.datasetPath);

    try {
      // Initialize stats for each blood group
      this.bloodGroups.forEach(bg => {
        this.importStats.byBloodGroup[bg] = { processed: 0, successful: 0, failed: 0 };
      });

      // Process each blood group folder
      for (const bloodGroup of this.bloodGroups) {
        await this.processBloodGroupFolder(bloodGroup);
      }

      // Generate final report
      const report = this.generateImportReport();
      console.log('✅ Dataset import completed!');
      console.log('📊 Import Report:', JSON.stringify(report, null, 2));

      return report;

    } catch (error) {
      console.error('❌ Dataset import failed:', error);
      throw error;
    }
  }

  async processBloodGroupFolder(bloodGroup) {
    const folderPath = path.join(this.datasetPath, bloodGroup);
    
    try {
      // Check if folder exists
      const folderExists = await this.checkFolderExists(folderPath);
      if (!folderExists) {
        console.log(`⚠️  Folder not found: ${bloodGroup}`);
        // Initialize stats for this blood group if not already done
        if (!this.importStats.byBloodGroup[bloodGroup]) {
          this.importStats.byBloodGroup[bloodGroup] = { processed: 0, successful: 0, failed: 0 };
        }
        return;
      }

      console.log(`📂 Processing ${bloodGroup} folder...`);

      // Get all BMP files in the folder
      const files = await this.getBmpFiles(folderPath);
      console.log(`📁 Found ${files.length} files in ${bloodGroup} folder`);

      // Initialize stats for this blood group if not already done
      if (!this.importStats.byBloodGroup[bloodGroup]) {
        this.importStats.byBloodGroup[bloodGroup] = { processed: 0, successful: 0, failed: 0 };
      }

      // Process files in batches to avoid overwhelming the system
      const batchSize = 10;
      for (let i = 0; i < files.length; i += batchSize) {
        const batch = files.slice(i, i + batchSize);
        await this.processBatch(batch, bloodGroup);
        
        // Small delay between batches
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`✅ Completed ${bloodGroup} folder`);

    } catch (error) {
      console.error(`❌ Error processing ${bloodGroup} folder:`, error);
      // Initialize stats for this blood group if not already done
      if (!this.importStats.byBloodGroup[bloodGroup]) {
        this.importStats.byBloodGroup[bloodGroup] = { processed: 0, successful: 0, failed: 0 };
      }
      this.importStats.byBloodGroup[bloodGroup].failed = 1;
    }
  }

  async checkFolderExists(folderPath) {
    try {
      await fs.access(folderPath);
      return true;
    } catch {
      return false;
    }
  }

  async getBmpFiles(folderPath) {
    try {
      const files = await fs.readdir(folderPath);
      return files
        .filter(file => file.toLowerCase().endsWith('.bmp'))
        .map(file => path.join(folderPath, file));
    } catch (error) {
      console.error(`Error reading folder ${folderPath}:`, error);
      return [];
    }
  }

  async processBatch(files, bloodGroup) {
    const promises = files.map(file => this.processSingleFile(file, bloodGroup));
    const results = await Promise.allSettled(promises);

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        this.importStats.successful++;
        this.importStats.byBloodGroup[bloodGroup].successful++;
      } else {
        this.importStats.failed++;
        this.importStats.byBloodGroup[bloodGroup].failed++;
        console.error(`❌ Failed to process ${files[index]}:`, result.reason);
      }
      this.importStats.totalProcessed++;
      this.importStats.byBloodGroup[bloodGroup].processed++;
    });
  }

  async processSingleFile(filePath, bloodGroup) {
    try {
      // Check if this file has already been imported
      const fileName = path.basename(filePath);
      const existingRecord = await TrainingData.findOne({
        'fingerprintImage.originalName': fileName
      });

      if (existingRecord) {
        console.log(`⏭️  Skipping already imported: ${fileName}`);
        return { skipped: true, fileName };
      }

      // Copy file to uploads directory for proper ML processing
      const uploadsDir = path.join(__dirname, '../uploads');
      const uploadFileName = `dataset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${fileName}`;
      const uploadPath = path.join(uploadsDir, uploadFileName);

      // Ensure uploads directory exists
      await fs.mkdir(uploadsDir, { recursive: true });

      // Copy the file to uploads directory
      await fs.copyFile(filePath, uploadPath);

      // Get file stats
      const fileStats = await fs.stat(uploadPath);

      // Create training data record with proper upload structure
      const trainingSample = new TrainingData({
        bloodGroup: bloodGroup,
        verified: true, // Mark all dataset samples as verified
        notes: `Imported from dataset - ${bloodGroup}`,
        contributorName: 'Dataset Import',
        fingerprintImage: {
          filename: uploadFileName,
          originalName: fileName,
          path: uploadPath,
          size: fileStats.size,
          mimetype: 'image/bmp'
        }
      });

      await trainingSample.save();
      
      console.log(`✅ Imported: ${fileName} (${bloodGroup})`);
      return { success: true, fileName, bloodGroup };

    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error);
      throw error;
    }
  }

  generateImportReport() {
    const report = {
      summary: {
        totalProcessed: this.importStats.totalProcessed,
        successful: this.importStats.successful,
        failed: this.importStats.failed,
        successRate: this.importStats.totalProcessed > 0 
          ? (this.importStats.successful / this.importStats.totalProcessed * 100).toFixed(2) + '%'
          : '0%'
      },
      byBloodGroup: {}
    };

    // Generate detailed report for each blood group
    this.bloodGroups.forEach(bloodGroup => {
      const stats = this.importStats.byBloodGroup[bloodGroup];
      report.byBloodGroup[bloodGroup] = {
        processed: stats.processed,
        successful: stats.successful,
        failed: stats.failed,
        successRate: stats.processed > 0 
          ? (stats.successful / stats.processed * 100).toFixed(2) + '%'
          : '0%'
      };
    });

    return report;
  }

  async getImportProgress() {
    // Get current training data statistics
    const totalSamples = await TrainingData.countDocuments();
    const verifiedSamples = await TrainingData.countDocuments({ verified: true });
    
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

    return {
      totalSamples,
      verifiedSamples,
      verificationRate: totalSamples > 0 ? (verifiedSamples / totalSamples * 100).toFixed(1) : 0,
      bloodGroupDistribution: bloodGroupStats,
      readyForTraining: verifiedSamples >= 50
    };
  }

  async trainModelAfterImport() {
    console.log('🧠 Starting model training with imported dataset...');
    
    try {
      // Get training data
      const trainingData = await TrainingData.find({ verified: true });
      
      if (trainingData.length < 50) {
        throw new Error(`Insufficient training data. Need at least 50 samples, have ${trainingData.length}`);
      }

      console.log(`📊 Training with ${trainingData.length} verified samples...`);

      // Prepare training data for ML model
      const preparedData = await this.prepareTrainingData(trainingData);
      
      // Train the model
      const trainingResult = await realMLAnalyzer.trainModel(preparedData);
      
      if (trainingResult) {
        console.log('✅ Model training completed successfully!');
        return {
          success: true,
          trainingSamples: trainingData.length,
          modelVersion: 'v2.0-real-ml-dataset-trained',
          timestamp: new Date().toISOString()
        };
      } else {
        throw new Error('Model training failed');
      }

    } catch (error) {
      console.error('❌ Model training failed:', error);
      throw error;
    }
  }

  async prepareTrainingData(trainingData) {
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

  async clearImportedData() {
    console.log('🗑️  Clearing imported dataset...');
    
    try {
      const result = await TrainingData.deleteMany({
        contributorName: 'Dataset Import'
      });
      
      console.log(`✅ Deleted ${result.deletedCount} imported samples`);
      return result.deletedCount;
      
    } catch (error) {
      console.error('❌ Error clearing imported data:', error);
      throw error;
    }
  }

  async importSampleSubset(bloodGroups, samplesPerGroup = 50) {
    console.log(`🎯 Importing sample subset: ${samplesPerGroup} samples per group`);
    
    try {
      // Reset stats for this import
      this.importStats = {
        totalProcessed: 0,
        successful: 0,
        failed: 0,
        byBloodGroup: {}
      };

      for (const bloodGroup of bloodGroups) {
        const folderPath = path.join(this.datasetPath, bloodGroup);
        
        // Initialize stats for this blood group
        this.importStats.byBloodGroup[bloodGroup] = { processed: 0, successful: 0, failed: 0 };
        
        const files = await this.getBmpFiles(folderPath);
        
        // Take only the first N files
        const sampleFiles = files.slice(0, samplesPerGroup);
        console.log(`📁 Processing ${sampleFiles.length} samples for ${bloodGroup}`);
        
        if (sampleFiles.length > 0) {
          await this.processBatch(sampleFiles, bloodGroup);
        } else {
          console.log(`⚠️  No files found for ${bloodGroup}`);
        }
      }
      
      return this.generateImportReport();
      
    } catch (error) {
      console.error('❌ Error importing sample subset:', error);
      throw error;
    }
  }
}

module.exports = new DatasetImporter();
