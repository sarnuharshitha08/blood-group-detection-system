import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Upload, Brain, BarChart, CheckCircle, AlertCircle, Play, Trash2, Eye, Download, Settings, TrendingUp, Users, Database } from 'lucide-react';

const MLTraining = () => {
  const { user } = useAuth();
  const [trainingData, setTrainingData] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [training, setTraining] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    bloodGroup: '',
    verified: false,
    notes: '',
    contributorName: user?.username || ''
  });

  useEffect(() => {
    fetchTrainingData();
    fetchStatistics();
  }, []);

  const fetchTrainingData = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/training/all');
      setTrainingData(response.data.trainingData);
    } catch (error) {
      console.error('Error fetching training data:', error);
      setError('Failed to fetch training data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/training/statistics');
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError('');
      setSuccess('');
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      setError('Please select a fingerprint image');
      return;
    }

    if (!formData.bloodGroup) {
      setError('Please select a blood group');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    const formDataToSend = new FormData();
    formDataToSend.append('fingerprint', selectedFile);
    formDataToSend.append('bloodGroup', formData.bloodGroup);
    formDataToSend.append('verified', formData.verified);
    formDataToSend.append('notes', formData.notes);
    formDataToSend.append('contributorName', formData.contributorName);

    try {
      const response = await axios.post('http://localhost:5000/api/training/upload', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Training data uploaded successfully!');
      setSelectedFile(null);
      setPreview(null);
      setFormData({
        bloodGroup: '',
        verified: false,
        notes: '',
        contributorName: user?.username || ''
      });
      
      // Refresh data
      fetchTrainingData();
      fetchStatistics();

    } catch (error) {
      setError(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleTrainModel = async () => {
    if (!statistics || statistics.verifiedSamples < 50) {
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

      setSuccess('Model training completed successfully!');
      fetchStatistics();

    } catch (error) {
      setError(error.response?.data?.message || 'Training failed');
    } finally {
      setTraining(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this training sample?')) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/training/${id}`);
      setSuccess('Training data deleted successfully');
      fetchTrainingData();
      fetchStatistics();
    } catch (error) {
      setError('Failed to delete training data');
    }
  };

  const handleVerify = async (id, verified) => {
    try {
      await axios.patch(`http://localhost:5000/api/training/${id}/verify`, { verified });
      setSuccess('Training data verification updated');
      fetchTrainingData();
      fetchStatistics();
    } catch (error) {
      setError('Failed to verify training data');
    }
  };

  const clearForm = () => {
    setSelectedFile(null);
    setPreview(null);
    setError('');
    setSuccess('');
    setFormData({
      bloodGroup: '',
      verified: false,
      notes: '',
      contributorName: user?.username || ''
    });
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fingerprint-blue"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4 flex items-center justify-center">
          <Brain className="h-8 w-8 mr-3 text-fingerprint-blue" />
          ML Training Center
        </h1>
        <p className="text-gray-600">Train and improve the blood group detection model</p>
      </div>

      {/* Statistics Overview */}
      {statistics && (
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Database className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{statistics.totalSamples}</div>
            <div className="text-sm text-gray-600">Total Samples</div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{statistics.verifiedSamples}</div>
            <div className="text-sm text-gray-600">Verified Samples</div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{statistics.verificationRate}%</div>
            <div className="text-sm text-gray-600">Verification Rate</div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-full">
                <Users className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{statistics.recentUploads}</div>
            <div className="text-sm text-gray-600">Recent Uploads</div>
          </div>
        </div>
      )}

      {/* Training Control Panel */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
            <Settings className="h-6 w-6 mr-2" />
            Training Control Panel
          </h2>
          <button
            onClick={handleTrainModel}
            disabled={training || !statistics?.readyForTraining}
            className="px-6 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center"
          >
            {training ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Training...
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Train Model
              </>
            )}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-700">Training Requirements</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Minimum Verified Samples:</span>
                <span className={`text-sm font-medium ${statistics?.verifiedSamples >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                  {statistics?.verifiedSamples || 0} / 50
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${statistics?.verifiedSamples >= 50 ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ width: `${Math.min(100, (statistics?.verifiedSamples || 0) / 50 * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-gray-700">Model Status</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Current Model:</span>
                <span className="text-sm font-medium text-fingerprint-blue">v2.0-real-ml</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Training Ready:</span>
                <span className={`text-sm font-medium ${statistics?.readyForTraining ? 'text-green-600' : 'text-red-600'}`}>
                  {statistics?.readyForTraining ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Training Data */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
          <Upload className="h-6 w-6 mr-2" />
          Upload Training Data
        </h2>

        <form onSubmit={handleUpload} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fingerprint Image
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {preview ? (
                  <div className="space-y-4">
                    <img
                      src={preview}
                      alt="Fingerprint preview"
                      className="max-w-full h-48 object-contain mx-auto rounded"
                    />
                    <button
                      type="button"
                      onClick={clearForm}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <label className="cursor-pointer">
                      <span className="text-fingerprint-blue hover:text-blue-700 font-medium">
                        Choose File
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileSelect}
                      />
                    </label>
                    <p className="text-sm text-gray-500 mt-2">
                      PNG, JPG, BMP, TIFF up to 5MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blood Group
                </label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue"
                  required
                >
                  <option value="">Select Blood Group</option>
                  {bloodGroups.map(group => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contributor Name
                </label>
                <input
                  type="text"
                  value={formData.contributorName}
                  onChange={(e) => setFormData({...formData, contributorName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue"
                  placeholder="Your name"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="verified"
                  checked={formData.verified}
                  onChange={(e) => setFormData({...formData, verified: e.target.checked})}
                  className="h-4 w-4 text-fingerprint-blue focus:ring-fingerprint-blue border-gray-300 rounded"
                />
                <label htmlFor="verified" className="ml-2 text-sm text-gray-700">
                  Verified Sample
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue"
                  rows={3}
                  placeholder="Any additional notes about this sample"
                />
              </div>
            </div>
          </div>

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

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={clearForm}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={uploading || !selectedFile || !formData.bloodGroup}
              className="px-6 py-2 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading...' : 'Upload Sample'}
            </button>
          </div>
        </form>
      </div>

      {/* Training Data Table */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
          <BarChart className="h-6 w-6 mr-2" />
          Training Data
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Blood Group
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contributor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Verified
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {trainingData.map((sample) => (
                <tr key={sample._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      sample.bloodGroup.includes('A') ? 'bg-red-100 text-red-800' :
                      sample.bloodGroup.includes('B') ? 'bg-blue-100 text-blue-800' :
                      sample.bloodGroup.includes('AB') ? 'bg-purple-100 text-purple-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {sample.bloodGroup}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sample.contributorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      sample.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {sample.verified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(sample.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleVerify(sample._id, !sample.verified)}
                        className="text-fingerprint-blue hover:text-blue-700"
                        title={sample.verified ? 'Mark as unverified' : 'Mark as verified'}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(sample._id)}
                        className="text-red-600 hover:text-red-700"
                        title="Delete sample"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MLTraining;
