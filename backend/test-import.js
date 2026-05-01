const axios = require('axios');

async function testSampleImport() {
  try {
    console.log('🎯 Testing sample dataset import...');
    
    const response = await axios.post('http://localhost:5000/api/dataset/import-sample', {
      bloodGroups: ['A+', 'O+'],
      samplesPerGroup: 10
    });
    
    console.log('✅ Sample import completed!');
    console.log('📊 Results:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ Sample import failed:', error.response?.data || error.message);
  }
}

testSampleImport();
