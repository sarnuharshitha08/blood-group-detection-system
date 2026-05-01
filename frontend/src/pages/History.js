import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Fingerprint, Calendar, Clock, CheckCircle, XCircle, Search, Filter, Eye, Download } from 'lucide-react';

const History = () => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchAnalyses();
  }, [currentPage, filter]);

  const fetchAnalyses = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/fingerprint/user/${localStorage.getItem('userId')}`, {
        params: {
          page: currentPage,
          limit: 10,
          verified: filter === 'verified' ? true : filter === 'unverified' ? false : undefined
        }
      });
      setAnalyses(response.data.fingerprints);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching analyses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (fingerprintId, verified) => {
    try {
      await axios.put(`http://localhost:5000/api/fingerprint/${fingerprintId}/verify`, {
        verified,
        notes: verified ? 'Verified by user' : 'Unverified by user'
      });
      fetchAnalyses();
    } catch (error) {
      console.error('Error updating verification:', error);
    }
  };

  const filteredAnalyses = analyses.filter(analysis => 
    analysis.analysisResults.bloodGroup.toLowerCase().includes(searchTerm.toLowerCase()) ||
    new Date(analysis.createdAt).toLocaleDateString().includes(searchTerm)
  );

  const bloodGroupColors = {
    'A+': 'bg-red-100 text-red-800',
    'A-': 'bg-red-100 text-red-800',
    'B+': 'bg-blue-100 text-blue-800',
    'B-': 'bg-blue-100 text-blue-800',
    'AB+': 'bg-purple-100 text-purple-800',
    'AB-': 'bg-purple-100 text-purple-800',
    'O+': 'bg-green-100 text-green-800',
    'O-': 'bg-green-100 text-green-800'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fingerprint-blue"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Analysis History</h1>
            <p className="text-gray-600">View your past fingerprint analyses</p>
          </div>
          <Link
            to="/analysis"
            className="inline-flex items-center px-6 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Fingerprint className="h-5 w-5 mr-2" />
            New Analysis
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by blood group or date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fingerprint-blue focus:border-transparent"
            >
              <option value="all">All Analyses</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredAnalyses.length > 0 ? (
        <div className="space-y-4">
          {filteredAnalyses.map((analysis) => (
            <div key={analysis._id} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <div className="flex items-center space-x-4">
                  <div className={`px-4 py-2 rounded-full text-lg font-bold ${bloodGroupColors[analysis.analysisResults.bloodGroup]}`}>
                    {analysis.analysisResults.bloodGroup}
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">
                      Confidence: {Math.round(analysis.analysisResults.confidence)}%
                    </div>
                    <div className="text-sm text-gray-500 flex items-center space-x-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(analysis.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(analysis.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Processing Time</div>
                    <div className="font-medium text-gray-800">
                      {analysis.analysisResults.processingTime}ms
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {analysis.verified ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : (
                      <XCircle className="h-6 w-6 text-gray-400" />
                    )}
                    
                    <div className="flex flex-col space-y-1">
                      {analysis.verified ? (
                        <button
                          onClick={() => handleVerification(analysis._id, false)}
                          className="text-xs text-gray-600 hover:text-red-600"
                        >
                          Unverify
                        </button>
                      ) : (
                        <button
                          onClick={() => handleVerification(analysis._id, true)}
                          className="text-xs text-gray-600 hover:text-green-600"
                        >
                          Verify
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <Link
                    to={`/analysis/${analysis._id}`}
                    className="p-2 text-fingerprint-blue hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye className="h-5 w-5" />
                  </Link>
                </div>
              </div>
              
              {/* Additional Details */}
              <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Pattern Type</div>
                  <div className="font-medium capitalize">
                    {analysis.analysisResults.features.patternType}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Ridge Count</div>
                  <div className="font-medium">
                    {analysis.analysisResults.features.ridgeCount}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Minutiae Points</div>
                  <div className="font-medium">
                    {analysis.analysisResults.features.minutiaePoints}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Quality Score</div>
                  <div className="font-medium">
                    {analysis.analysisResults.features.qualityScore}/100
                  </div>
                </div>
              </div>
              
              {analysis.notes && (
                <div className="mt-4 pt-4 border-t">
                  <div className="text-sm text-gray-600">Notes</div>
                  <div className="text-gray-800">{analysis.notes}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <Fingerprint className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No analyses found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filter !== 'all' 
              ? 'Try adjusting your search or filters' 
              : 'Start by uploading your first fingerprint'
            }
          </p>
          <Link
            to="/analysis"
            className="inline-flex items-center px-6 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Fingerprint className="h-5 w-5 mr-2" />
            Start Analysis
          </Link>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <div className="flex items-center space-x-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-4 py-2 rounded-lg ${currentPage === page 
                  ? 'bg-fingerprint-blue text-white' 
                  : 'border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default History;
