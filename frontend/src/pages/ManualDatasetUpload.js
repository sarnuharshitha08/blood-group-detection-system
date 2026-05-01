import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Upload, FolderOpen, CheckCircle, AlertCircle, Brain, Database, BarChart, RefreshCw, X, Plus } from 'lucide-react';

const ManualDatasetUpload = () => {
  const { user } = useAuth();
  const [uploadStats, setUploadStats] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [training, setTraining] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentBloodGroup, setCurrentBloodGroup] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showInstructions, setShowInstructions] = useState(true);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  useEffect(() => {
    fetchUploadStats();
  }, []);

  const fetchUploadStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/training/statistics');
      setUploadStats(response.data);
    } catch (error) {
      console.error('Error fetching upload stats:', error);
    }
  };

  const handleFileUpload = async (event, bloodGroup) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      let successCount = 0;
      let failCount = 0;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('fingerprint', file);
        formData.append('bloodGroup', bloodGroup);
        formData.append('verified', 'true');
        formData.append('notes', `Manual upload - ${bloodGroup}`);
        formData.append('contributorName', user?.username || 'Manual Upload');

        try {
          await axios.post('http://localhost:5000/api/training/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
          successCount++;
        } catch (error) {
          console.error(`Failed to upload ${file.name}:`, error);
          failCount++;
        }
      }

      setSuccess(`Successfully uploaded ${successCount} files for ${bloodGroup}${failCount > 0 ? ` (${failCount} failed)` : ''}`);
      
      // Add to uploaded files list
      const newFiles = Array.from(files).map(f => ({
        name: f.name,
        bloodGroup: bloodGroup,
        status: 'uploaded'
      }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
      
      fetchUploadStats();

    } catch (error) {
      setError('Upload process failed');
    } finally {
      setUploading(false);
      // Clear the file input
      event.target.value = '';
    }
  };

  const handleTrainModel = async () => {
    if (!uploadStats || !uploadStats.readyForTraining) {
      setError('Need at least 50 verified samples to train the model');
      return;
    }

    setTraining(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('http://localhost:5000/api/training/train', {
        useVerifiedOnly: true,
        minSamples: 50
      });
      setSuccess('Model trained successfully with your dataset!');
      fetchUploadStats();
    } catch (error) {
      setError(error.response?.data?.message || 'Model training failed');
    } finally {
      setTraining(false);
    }
  };

  const getBloodGroupColor = (bloodGroup) => {
    if (bloodGroup.includes('A')) return 'bg-red-100 text-red-800';
    if (bloodGroup.includes('B')) return 'bg-blue-100 text-blue-800';
    if (bloodGroup.includes('AB')) return 'bg-purple-100 text-purple-800';
    if (bloodGroup.includes('O')) return 'bg-green-100 text-green-800';
    return 'bg-gray-100 text-gray-800';
  };

  const clearUploadedFiles = () => {
    setUploadedFiles([]);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4 flex items-center justify-center">
          <FolderOpen className="h-8 w-8 mr-3 text-fingerprint-blue" />
          Manual Dataset Upload
        </h1>
        <p className="text-gray-600">Upload your fingerprint dataset manually by blood group</p>
      </div>

      {/* Instructions */}
      {showInstructions && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-blue-800 mb-2">How to Upload Your Dataset</h3>
                <ol className="text-sm text-blue-700 space-y-2 list-decimal list-inside">
                  <li>Navigate to your dataset folder: <code className="bg-blue-100 px-2 py-1 rounded">C:\Users\harsh\Downloads\archive (1)\dataset_blood_group\</code></li>
                  <li>Open a blood group folder (e.g., "A+")</li>
                  <li>Select multiple BMP files (Ctrl+Click or drag to select)</li>
                  <li>Upload them using the corresponding blood group section below</li>
                  <li>Repeat for each blood group folder</li>
                  <li>Click "Train Model" when you have at least 50 verified samples</li>
                </ol>
              </div>
            </div>
            <button
              onClick={() => setShowInstructions(false)}
              className="text-blue-600 hover:text-blue-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Current Stats */}
      {uploadStats && (
        <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
            <BarChart className="h-6 w-6 mr-2" />
            Current Dataset Statistics
          </h2>

          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Database className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-800">{uploadStats.totalSamples}</div>
              <div className="text-sm text-gray-600">Total Samples</div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-800">{uploadStats.verifiedSamples}</div>
              <div className="text-sm text-gray-600">Verified Samples</div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-100 rounded-full">
                  <Brain className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-800">{uploadStats.verificationRate}%</div>
              <div className="text-sm text-gray-600">Verification Rate</div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Upload className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-800">
                {uploadStats.readyForTraining ? 'Yes' : 'No'}
              </div>
              <div className="text-sm text-gray-600">Ready for Training</div>
            </div>
          </div>

          {/* Blood Group Distribution */}
          {uploadStats.bloodGroupDistribution && uploadStats.bloodGroupDistribution.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Blood Group Distribution</h3>
              <div className="grid md:grid-cols-4 gap-4">
                {uploadStats.bloodGroupDistribution.map((stat) => (
                  <div key={stat._id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-1 rounded text-sm font-medium ${getBloodGroupColor(stat._id)}`}>
                        {stat._id}
                      </span>
                      <span className="text-sm text-gray-600">{stat.count} samples</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(stat.count / uploadStats.totalSamples) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Sections by Blood Group */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
          <Upload className="h-6 w-6 mr-2" />
          Upload by Blood Group
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {bloodGroups.map((bloodGroup) => (
            <div key={bloodGroup} className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-fingerprint-blue transition-colors">
              <div className="text-center mb-4">
                <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium mb-2 ${getBloodGroupColor(bloodGroup)}`}>
                  {bloodGroup}
                </div>
                <p className="text-sm text-gray-600">
                  Upload {bloodGroup} fingerprint images
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="file"
                  multiple
                  accept=".bmp,.jpg,.jpeg,.png,.tiff"
                  onChange={(e) => handleFileUpload(e, bloodGroup)}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-fingerprint-blue file:text-white hover:file:bg-blue-700 cursor-pointer"
                  disabled={uploading}
                />
                
                <div className="text-xs text-gray-500">
                  • Select multiple files (Ctrl+Click)<br/>
                  • Supports: BMP, JPG, PNG, TIFF<br/>
                  • Max 5MB per file
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recently Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recently Uploaded Files</h3>
            <button
              onClick={clearUploadedFiles}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear List
            </button>
          </div>
          
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {uploadedFiles.slice(-10).map((file, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 truncate flex-1">{file.name}</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getBloodGroupColor(file.bloodGroup)}`}>
                  {file.bloodGroup}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Training Control */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
          <Brain className="h-6 w-6 mr-2" />
          Model Training
        </h2>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 mb-2">
              Train the ML model with your uploaded dataset
            </p>
            <p className="text-sm text-gray-500">
              {uploadStats?.readyForTraining 
                ? `Ready to train with ${uploadStats.verifiedSamples} verified samples`
                : `Need at least 50 verified samples (currently ${uploadStats?.verifiedSamples || 0})`
              }
            </p>
          </div>
          
          <button
            onClick={handleTrainModel}
            disabled={training || !uploadStats?.readyForTraining}
            className="px-8 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center"
          >
            {training ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Training...
              </>
            ) : (
              <>
                <Brain className="h-5 w-5 mr-2" />
                Train Model
              </>
            )}
          </button>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="text-center">
        <button
          onClick={fetchUploadStats}
          className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          <RefreshCw className="h-5 w-5 mr-2" />
          Refresh Statistics
        </button>
      </div>

      {/* Error and Success Messages */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <p className="text-green-700">{success}</p>
        </div>
      )}
    </div>
  );
};

export default ManualDatasetUpload;
