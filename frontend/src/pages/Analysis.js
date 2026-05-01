import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Fingerprint, Upload, X, CheckCircle, AlertCircle, BarChart, Clock, Target } from 'lucide-react';

const Analysis = () => {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setError('');
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.bmp', '.tiff']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
  });

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select a fingerprint image first');
      return;
    }

    setAnalyzing(true);
    setError('');

    const formData = new FormData();
    formData.append('fingerprint', selectedFile);
    formData.append('userId', user?._id || user?.id);

    try {
      const response = await axios.post('http://localhost:5000/api/fingerprint/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResults(response.data);
      setSelectedFile(null);
      setPreview(null);

    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setError('');
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBg = (confidence) => {
    if (confidence >= 80) return 'bg-green-100';
    if (confidence >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Fingerprint Analysis</h1>
        <p className="text-gray-600">Upload your fingerprint image to determine your blood group</p>
      </div>

      {/* Upload Section */}
      {!results && (
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div
            {...getRootProps()}
            className={`upload-zone border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-fingerprint-blue bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <input {...getInputProps()} />
            
            {preview ? (
              <div className="space-y-4">
                <div className="relative inline-block">
                  <img
                    src={preview}
                    alt="Fingerprint preview"
                    className="max-w-full h-64 object-contain rounded-lg"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      clearSelection();
                    }}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-sm text-gray-600">
                  <p className="font-medium">{selectedFile.name}</p>
                  <p>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <Upload className="h-16 w-16 text-gray-400" />
                </div>
                <div>
                  <p className="text-lg font-medium text-gray-700">
                    {isDragActive ? 'Drop your fingerprint image here' : 'Upload fingerprint image'}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Drag and drop or click to browse
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Supported formats: JPEG, PNG, BMP, TIFF (Max 5MB)
                  </p>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {selectedFile && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="px-8 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
              >
                {analyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="h-5 w-5" />
                    <span>Analyze Fingerprint</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results Section */}
      {results && (
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Analysis Complete</h2>
            <p className="text-gray-600">Your blood group has been determined</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Blood Group Result */}
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
              <div className="text-sm font-medium text-gray-600 mb-2">Predicted Blood Group</div>
              <div className="text-5xl font-bold text-fingerprint-blue mb-4">
                {results.bloodGroup || 'Processing...'}
              </div>
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getConfidenceBg(results.confidence || 0)} ${getConfidenceColor(results.confidence || 0)}`}>
                <Target className="h-4 w-4 mr-1" />
                {results.confidence || 0}% Confidence
              </div>
            </div>

            {/* Analysis Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <BarChart className="h-5 w-5 mr-2" />
                Analysis Details
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Pattern Type</span>
                  <span className="font-medium text-gray-800 capitalize">
                    {results.features?.patternType || 'Unknown'}
                  </span>
                </div>
                
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Ridge Count</span>
                  <span className="font-medium text-gray-800">
                    {results.features?.minutiaeCount || 'Unknown'}
                  </span>
                </div>
                
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Minutiae Points</span>
                  <span className="font-medium text-gray-800">
                    {results.features?.minutiaeCount || 'Unknown'}
                  </span>
                </div>
                
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Quality Score</span>
                  <span className="font-medium text-gray-800">
                    {results.features?.qualityScore || 'Unknown'}/100
                  </span>
                </div>
                
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Processing Time</span>
                  <span className="font-medium text-gray-800 flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {results.processingTime || 'Unknown'}ms
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800 text-center">
              <strong>Note:</strong> This prediction is based on fingerprint analysis and should be confirmed with medical testing for clinical use.
            </p>
          </div>

          <div className="mt-6 flex justify-center">
            <button
              onClick={() => setResults(null)}
              className="px-6 py-2 border-2 border-fingerprint-blue text-fingerprint-blue rounded-lg hover:bg-blue-50 transition-colors font-medium"
            >
              Analyze Another Fingerprint
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analysis;
