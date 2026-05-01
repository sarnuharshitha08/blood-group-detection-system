const fs = require('fs').promises;
const path = require('path');
const TrainingData = require('./models/TrainingData');

async function simpleDatasetImport() {
  console.log('🚀 Starting simple dataset import...');
  
  const datasetPath = 'C:\\Users\\harsh\\Downloads\\archive (1)\\dataset_blood_group';
  const bloodGroups = ['A+', 'O+']; // Start with just these two
  const samplesPerGroup = 10; // Just 10 samples per group for testing
  
  try {
    let totalImported = 0;
    let totalFailed = 0;
    
    for (const bloodGroup of bloodGroups) {
      const folderPath = path.join(datasetPath, bloodGroup);
      console.log(`📁 Processing ${bloodGroup} folder...`);
      
      try {
        const files = await fs.readdir(folderPath);
        const bmpFiles = files.filter(file => file.toLowerCase().endsWith('.bmp'));
        const sampleFiles = bmpFiles.slice(0, samplesPerGroup);
        
        console.log(`📊 Found ${bmpFiles.length} BMP files, importing ${sampleFiles.length} samples`);
        
        for (const file of sampleFiles) {
          try {
            const filePath = path.join(folderPath, file);
            
            // Check if already imported
            const existing = await TrainingData.findOne({
              'fingerprintImage.originalName': file
            });
            
            if (existing) {
              console.log(`⏭️  Skipping ${file} (already imported)`);
              continue;
            }
            
            // Copy to uploads directory
            const uploadsDir = path.join(__dirname, 'uploads');
            await fs.mkdir(uploadsDir, { recursive: true });
            
            const uploadFileName = `dataset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file}`;
            const uploadPath = path.join(uploadsDir, uploadFileName);
            
            await fs.copyFile(filePath, uploadPath);
            
            // Create training data record
            const trainingSample = new TrainingData({
              bloodGroup: bloodGroup,
              verified: true,
              notes: `Simple import - ${bloodGroup}`,
              contributorName: 'Simple Dataset Import',
              fingerprintImage: {
                filename: uploadFileName,
                originalName: file,
                path: uploadPath,
                size: (await fs.stat(uploadPath)).size,
                mimetype: 'image/bmp'
              }
            });
            
            await trainingSample.save();
            console.log(`✅ Imported ${file} (${bloodGroup})`);
            totalImported++;
            
          } catch (fileError) {
            console.error(`❌ Failed to import ${file}:`, fileError.message);
            totalFailed++;
          }
        }
        
      } catch (folderError) {
        console.error(`❌ Error accessing ${bloodGroup} folder:`, folderError.message);
        totalFailed++;
      }
    }
    
    console.log(`\n🎯 Import Summary:`);
    console.log(`✅ Successfully imported: ${totalImported}`);
    console.log(`❌ Failed to import: ${totalFailed}`);
    console.log(`📊 Total processed: ${totalImported + totalFailed}`);
    
    return {
      success: true,
      imported: totalImported,
      failed: totalFailed,
      total: totalImported + totalFailed
    };
    
  } catch (error) {
    console.error('❌ Simple import failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Run the import
simpleDatasetImport().then(result => {
  console.log('\n🏁 Import completed:', result);
  process.exit(0);
}).catch(error => {
  console.error('💥 Import crashed:', error);
  process.exit(1);
});
