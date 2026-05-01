import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Fingerprint, BarChart, Clock, CheckCircle, TrendingUp, Users, Activity, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up auto-refresh every 5 seconds
    const interval = setInterval(fetchDashboardData, 5000);
    
    return () => clearInterval(interval);
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-fingerprint-blue"></div>
      </div>
    );
  }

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

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg shadow-lg p-6 glass-effect fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-gray-600">
              Here's your fingerprint analysis dashboard
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={fetchDashboardData}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              <BarChart className="h-5 w-5 mr-2" />
              Refresh
            </button>
            <Link
              to="/analysis"
              className="inline-flex items-center px-6 py-3 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Fingerprint className="h-5 w-5 mr-2" />
              New Analysis
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <BarChart className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {dashboardData?.totalAnalyses || 0}
          </div>
          <div className="text-sm text-gray-600">Total Analyses</div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {dashboardData?.verifiedResults || 0}
          </div>
          <div className="text-sm text-gray-600">Verified Results</div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <Activity className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {dashboardData?.bloodTypesFound || 0}
          </div>
          <div className="text-sm text-gray-600">Blood Types Found</div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {dashboardData?.avgConfidence || 0}%
          </div>
          <div className="text-sm text-gray-600">Avg Confidence</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Recent Analyses */}
        <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Recent Analyses</h2>
            <Link
              to="/history"
              className="text-fingerprint-blue hover:text-blue-700 text-sm font-medium flex items-center"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
          
          {dashboardData?.recentAnalyses?.length > 0 ? (
            <div className="space-y-4">
              {dashboardData.recentAnalyses.map((analysis, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${bloodGroupColors[analysis.bloodGroup]}`}>
                      {analysis.bloodGroup}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-800">
                        {Math.round(analysis.confidence)}% Confidence
                      </div>
                      <div className="text-xs text-gray-500 flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(analysis.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    {analysis.verified ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <div className="h-5 w-5 border-2 border-gray-300 rounded-full"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Fingerprint className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No analyses yet</p>
              <Link
                to="/analysis"
                className="inline-flex items-center mt-4 text-fingerprint-blue hover:text-blue-700 font-medium"
              >
                Start your first analysis
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          )}
        </div>

        {/* Blood Group Distribution */}
        <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Blood Group Distribution</h2>
          
          {dashboardData?.bloodGroupStats?.length > 0 ? (
            <div className="space-y-4">
              {dashboardData.bloodGroupStats.map((stat, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`px-2 py-1 rounded text-sm font-medium ${bloodGroupColors[stat._id]}`}>
                        {stat._id}
                      </div>
                      <span className="text-sm text-gray-600">{stat.count} analysis</span>
                    </div>
                    <span className="text-sm text-gray-800 font-medium">
                      {Math.round(stat.avgConfidence)}% avg
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-fingerprint-blue h-2 rounded-full"
                      style={{
                        width: `${(stat.count / dashboardData.totalAnalyses) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BarChart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-lg p-6 stat-card slide-in">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <Link
            to="/analysis"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-fingerprint-blue hover:bg-blue-50 transition-colors text-center"
          >
            <Fingerprint className="h-8 w-8 mx-auto mb-2 text-fingerprint-blue" />
            <div className="font-medium text-gray-800">New Analysis</div>
            <div className="text-sm text-gray-600">Upload fingerprint</div>
          </Link>
          
          <Link
            to="/history"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-fingerprint-blue hover:bg-blue-50 transition-colors text-center"
          >
            <Clock className="h-8 w-8 mx-auto mb-2 text-fingerprint-blue" />
            <div className="font-medium text-gray-800">View History</div>
            <div className="text-sm text-gray-600">Past analyses</div>
          </Link>
          
          <Link
            to="/profile"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-fingerprint-blue hover:bg-blue-50 transition-colors text-center"
          >
            <Users className="h-8 w-8 mx-auto mb-2 text-fingerprint-blue" />
            <div className="font-medium text-gray-800">Profile</div>
            <div className="text-sm text-gray-600">Account settings</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
