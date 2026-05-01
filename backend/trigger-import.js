const axios = require('axios');

async function triggerFullImport() {
  try {
    console.log('🚀 Starting full dataset import...');
    
    const response = await axios.post('http://localhost:5000/api/dataset/import', {
      timeout: 300000 // 5 minutes timeout
    });
    
    console.log('✅ Full dataset import completed!');
    console.log('📊 Results:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ Import failed:', error.response?.data || error.message);
  }
}

triggerFullImport();
