const fs = require('fs').promises;
const path = require('path');

async function directDatasetImport() {
  console.log('🚀 Starting direct dataset import...');
  
  const datasetPath = 'C:\\Users\\harsh\\Downloads\\archive (1)\\dataset_blood_group';
  const bloodGroups = ['A+', 'O+']; // Start with just these two
  const samplesPerGroup = 10; // Just 10 samples per group for testing
  
  try {
    let totalImported = 0;
    let totalFailed = 0;
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    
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
            
            // Copy to uploads directory
            const uploadFileName = `dataset-${bloodGroup.replace('+', 'plus')}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file}`;
            const uploadPath = path.join(uploadsDir, uploadFileName);
            
            await fs.copyFile(filePath, uploadPath);
            
            console.log(`✅ Copied ${file} to uploads as ${uploadFileName}`);
            totalImported++;
            
          } catch (fileError) {
            console.error(`❌ Failed to copy ${file}:`, fileError.message);
            totalFailed++;
          }
        }
        
      } catch (folderError) {
        console.error(`❌ Error accessing ${bloodGroup} folder:`, folderError.message);
        totalFailed++;
      }
    }
    
    console.log(`\n🎯 Import Summary:`);
    console.log(`✅ Successfully copied: ${totalImported}`);
    console.log(`❌ Failed to copy: ${totalFailed}`);
    console.log(`📊 Total processed: ${totalImported + totalFailed}`);
    
    // List the uploaded files
    console.log(`\n📁 Uploaded files in uploads directory:`);
    try {
      const uploadedFiles = await fs.readdir(uploadsDir);
      const datasetFiles = uploadedFiles.filter(file => file.startsWith('dataset-'));
      console.log(`📊 Found ${datasetFiles.length} dataset files in uploads`);
      
      // Show first few files as examples
      datasetFiles.slice(0, 5).forEach(file => {
        console.log(`   - ${file}`);
      });
      
      if (datasetFiles.length > 5) {
        console.log(`   ... and ${datasetFiles.length - 5} more files`);
      }
      
    } catch (listError) {
      console.error(`❌ Error listing uploaded files:`, listError.message);
    }
    
    return {
      success: true,
      imported: totalImported,
      failed: totalFailed,
      total: totalImported + totalFailed,
      message: `Dataset files copied to uploads directory. Ready for manual upload to training system.`
    };
    
  } catch (error) {
    console.error('❌ Direct import failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Run the import
directDatasetImport().then(result => {
  console.log('\n🏁 Import completed:', result);
  console.log('\n📋 Next Steps:');
  console.log('1. Go to Manual Upload page in your application');
  console.log('2. Upload the copied files from the uploads directory');
  console.log('3. Assign correct blood groups to each file');
  console.log('4. Train the ML model when you have 50+ samples');
  process.exit(0);
}).catch(error => {
  console.error('💥 Import crashed:', error);
  process.exit(1);
});
