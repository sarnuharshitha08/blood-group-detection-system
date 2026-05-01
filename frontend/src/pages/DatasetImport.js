import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Database, Upload, Play, Trash2, BarChart, CheckCircle, AlertCircle, RefreshCw, Download, Settings, TrendingUp, Users, FolderOpen, Brain, Zap } from 'lucide-react';

const DatasetImport = () => {
  const { user } = useAuth();
  const [importStats, setImportStats] = useState(null);
  const [importing, setImporting] = useState(false);
  const [training, setTraining] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [importProgress, setImportProgress] = useState(null);

  useEffect(() => {
    fetchImportProgress();
  }, []);

  const fetchImportProgress = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/dataset/progress');
      setImportProgress(response.data);
    } catch (error) {
      console.error('Error fetching import progress:', error);
    }
  };

  const handleFullImport = async () => {
    if (!window.confirm('This will import the entire dataset (4000+ images). This may take several minutes. Continue?')) {
      return;
    }

    setImporting(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('http://localhost:5000/api/dataset/import');
      setSuccess('Dataset imported successfully!');
      setImportStats(response.data.report);
      fetchImportProgress();
    } catch (error) {
      setError(error.response?.data?.message || 'Dataset import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleSampleImport = async () => {
    setImporting(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('http://localhost:5000/api/dataset/import-sample', {
        bloodGroups: ['A+', 'O+', 'B+', 'AB+'],
        samplesPerGroup: 25
      });
      setSuccess('Sample subset imported successfully!');
      setImportStats(response.data.report);
      fetchImportProgress();
    } catch (error) {
      setError(error.response?.data?.message || 'Sample import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleTrainModel = async () => {
    if (!importProgress || !importProgress.readyForTraining) {
      setError('Need at least 50 verified samples to train the model');
      return;
    }

    setTraining(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('http://localhost:5000/api/dataset/train-model');
      setSuccess('Model trained successfully with real dataset!');
      fetchImportProgress();
    } catch (error) {
      setError(error.response?.data?.message || 'Model training failed');
    } finally {
      setTraining(false);
    }
  };

  const handleClearData = async () => {
    if (!window.confirm('This will delete all imported dataset data. This action cannot be undone. Continue?')) {
      return;
    }

    try {
      const response = await axios.delete('http://localhost:5000/api/dataset/clear');
      setSuccess('Dataset cleared successfully');
      setImportStats(null);
      fetchImportProgress();
    } catch (error) {
      setError('Failed to clear dataset');
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getBloodGroupColor = (bloodGroup) => {
    if (bloodGroup.includes('A')) return 'bg-red-100 text-red-800';
    if (bloodGroup.includes('B')) return 'bg-blue-100 text-blue-800';
    if (bloodGroup.includes('AB')) return 'bg-purple-100 text-purple-800';
    if (bloodGroup.includes('O')) return 'bg-green-100 text-green-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4 flex items-center justify-center">
          <Database className="h-8 w-8 mr-3 text-fingerprint-blue" />
          Dataset Import Center
        </h1>
        <p className="text-gray-600">Import and train ML model with real fingerprint dataset</p>
      </div>

      {/* Dataset Overview */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
            <FolderOpen className="h-6 w-6 mr-2" />
            Dataset Overview
          </h2>
          <button
            onClick={fetchImportProgress}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Database className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{importProgress?.totalSamples || 0}</div>
            <div className="text-sm text-gray-600">Total Samples</div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{importProgress?.verifiedSamples || 0}</div>
            <div className="text-sm text-gray-600">Verified Samples</div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">{importProgress?.verificationRate || 0}%</div>
            <div className="text-sm text-gray-600">Verification Rate</div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-full">
                <Brain className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {importProgress?.readyForTraining ? 'Yes' : 'No'}
            </div>
            <div className="text-sm text-gray-600">Ready for Training</div>
          </div>
        </div>

        {/* Blood Group Distribution */}
        {importProgress?.bloodGroupDistribution && importProgress.bloodGroupDistribution.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Blood Group Distribution</h3>
            <div className="grid md:grid-cols-4 gap-4">
              {importProgress.bloodGroupDistribution.map((stat) => (
                <div key={stat._id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 rounded text-sm font-medium ${getBloodGroupColor(stat._id)}`}>
                      {stat._id}
                    </span>
                    <span className="text-sm text-gray-600">{stat.count} samples</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getProgressColor((stat.count / importProgress.totalSamples) * 100)}`}
                      style={{ width: `${(stat.count / importProgress.totalSamples) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Import Controls */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
          <Settings className="h-6 w-6 mr-2" />
          Import Controls
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-700">Quick Import Options</h3>
            <div className="space-y-3">
              <button
                onClick={handleSampleImport}
                disabled={importing}
                className="w-full px-6 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
              >
                {importing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Importing Sample...
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 mr-2" />
                    Import Sample Dataset (100 images)
                  </>
                )}
              </button>

              <button
                onClick={handleFullImport}
                disabled={importing}
                className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
              >
                {importing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Importing Full Dataset...
                  </>
                ) : (
                  <>
                    <Database className="h-5 w-5 mr-2" />
                    Import Full Dataset (4000+ images)
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-gray-700">Model Training</h3>
            <div className="space-y-3">
              <button
                onClick={handleTrainModel}
                disabled={training || !importProgress?.readyForTraining}
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
              >
                {training ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Training Model...
                  </>
                ) : (
                  <>
                    <Brain className="h-5 w-5 mr-2" />
                    Train ML Model
                  </>
                )}
              </button>

              <button
                onClick={handleClearData}
                className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center"
              >
                <Trash2 className="h-5 w-5 mr-2" />
                Clear Dataset
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-800 mb-1">Dataset Information</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Full dataset contains 4000+ fingerprint images across all blood groups</li>
                <li>• Sample dataset contains 100 images (25 per major blood group)</li>
                <li>• All imported samples are automatically marked as verified</li>
                <li>• Need at least 50 verified samples to train the ML model</li>
                <li>• Training may take several minutes with large datasets</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Import Results */}
      {importStats && (
        <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
            <BarChart className="h-6 w-6 mr-2" />
            Import Results
          </h2>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">{importStats.summary.successful}</div>
              <div className="text-sm text-gray-600">Successfully Imported</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-3xl font-bold text-red-600">{importStats.summary.failed}</div>
              <div className="text-sm text-gray-600">Failed to Import</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-blue-600">{importStats.summary.successRate}</div>
              <div className="text-sm text-gray-600">Success Rate</div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Results by Blood Group</h3>
            <div className="grid md:grid-cols-4 gap-4">
              {Object.keys(importStats.byBloodGroup).map((bloodGroup) => {
                const stats = importStats.byBloodGroup[bloodGroup];
                return (
                  <div key={bloodGroup} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-1 rounded text-sm font-medium ${getBloodGroupColor(bloodGroup)}`}>
                        {bloodGroup}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Processed:</span>
                        <span className="font-medium">{stats.processed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Success:</span>
                        <span className="font-medium text-green-600">{stats.successful}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Failed:</span>
                        <span className="font-medium text-red-600">{stats.failed}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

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

export default DatasetImport;
