import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Upload, X, CheckCircle, AlertCircle, Eye, Download, RefreshCw, Zap, Shield, Target } from 'lucide-react';

const QualityAssessment = () => {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [qualityReport, setQualityReport] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setError('');
      setQualityReport(null);
      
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
    maxSize: 5 * 1024 * 1024,
  });

  const analyzeQuality = async () => {
    if (!selectedFile) {
      setError('Please select a fingerprint image first');
      return;
    }

    setAnalyzing(true);
    setError('');

    const formData = new FormData();
    formData.append('fingerprint', selectedFile);

    try {
      // Simulate quality assessment (in real app, this would call a quality analysis API)
      const mockQualityReport = {
        overallScore: Math.floor(Math.random() * 30) + 70, // 70-100
        clarity: Math.floor(Math.random() * 20) + 80, // 80-100
        contrast: Math.floor(Math.random() * 25) + 75, // 75-100
        completeness: Math.floor(Math.random() * 30) + 70, // 70-100
        noiseLevel: Math.floor(Math.random() * 40) + 10, // 10-50
        recommendations: [
          'Ensure proper lighting during capture',
          'Clean scanner surface before use',
          'Apply consistent pressure during scanning',
          'Use high-resolution scanner (300+ DPI)'
        ],
        suitableForAnalysis: true,
        estimatedAccuracy: Math.floor(Math.random() * 20) + 80 // 80-100%
      };

      setQualityReport(mockQualityReport);

    } catch (err) {
      setError(err.response?.data?.message || 'Quality assessment failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setError('');
    setQualityReport(null);
  };

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 85) return 'bg-green-100';
    if (score >= 70) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getScoreIcon = (score) => {
    if (score >= 85) return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (score >= 70) return <AlertCircle className="h-5 w-5 text-yellow-600" />;
    return <AlertCircle className="h-5 w-5 text-red-600" />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Fingerprint Quality Assessment</h1>
        <p className="text-gray-600">Analyze fingerprint image quality before blood group detection</p>
      </div>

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
              onClick={analyzeQuality}
              disabled={analyzing}
              className="px-8 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
            >
              {analyzing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Analyzing Quality...</span>
                </>
              ) : (
                <>
                  <Target className="h-5 w-5" />
                  <span>Analyze Quality</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {qualityReport && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className={`p-4 rounded-full ${getScoreBg(qualityReport.overallScore)}`}>
                  {getScoreIcon(qualityReport.overallScore)}
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Quality Assessment Complete</h2>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-5xl font-bold text-gray-800">
                  {qualityReport.overallScore}
                </span>
                <span className="text-xl text-gray-600">/100</span>
              </div>
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium mt-4 ${getScoreBg(qualityReport.overallScore)} ${getScoreColor(qualityReport.overallScore)}`}>
                {qualityReport.overallScore >= 85 ? 'Excellent Quality' : 
                 qualityReport.overallScore >= 70 ? 'Good Quality' : 'Poor Quality'}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <Eye className="h-5 w-5 mr-2" />
                  Quality Metrics
                </h3>
                
                {[
                  { label: 'Clarity', value: qualityReport.clarity, icon: <Eye className="h-4 w-4" /> },
                  { label: 'Contrast', value: qualityReport.contrast, icon: <Zap className="h-4 w-4" /> },
                  { label: 'Completeness', value: qualityReport.completeness, icon: <Target className="h-4 w-4" /> },
                  { label: 'Noise Level', value: 100 - qualityReport.noiseLevel, icon: <Shield className="h-4 w-4" /> }
                ].map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className={`p-1 rounded ${getScoreBg(metric.value)}`}>
                        {metric.icon}
                      </div>
                      <span className="text-sm font-medium text-gray-700">{metric.label}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            metric.value >= 85 ? 'bg-green-500' : 
                            metric.value >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${metric.value}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-bold ${getScoreColor(metric.value)}`}>
                        {metric.value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <RefreshCw className="h-5 w-5 mr-2" />
                  Analysis Results
                </h3>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-800">Suitable for Analysis</span>
                    {qualityReport.suitableForAnalysis ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                  <p className="text-xs text-blue-700">
                    {qualityReport.suitableForAnalysis 
                      ? 'This fingerprint meets quality standards for blood group analysis'
                      : 'Improve image quality before proceeding with analysis'
                    }
                  </p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-green-800">Estimated Accuracy</span>
                    <span className="text-sm font-bold text-green-600">
                      {qualityReport.estimatedAccuracy}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${qualityReport.estimatedAccuracy}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              Recommendations
            </h3>
            <ul className="space-y-2">
              {qualityReport.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <div className="p-1 bg-blue-100 rounded-full mt-0.5">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                  <span className="text-sm text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={clearSelection}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Analyze Another Image
            </button>
            {qualityReport.suitableForAnalysis && (
              <button
                className="px-6 py-2 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Proceed to Blood Group Analysis
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QualityAssessment;
