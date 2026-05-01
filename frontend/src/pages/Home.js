import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Fingerprint, Brain, Shield, Zap, BarChart, Users, ArrowRight, CheckCircle } from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced machine learning algorithms analyze fingerprint patterns to determine blood groups with high accuracy.'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your biometric data is encrypted and stored securely. We prioritize your privacy and data protection.'
    },
    {
      icon: Zap,
      title: 'Instant Results',
      description: 'Get your blood group analysis results in seconds with our optimized processing pipeline.'
    },
    {
      icon: BarChart,
      title: 'Detailed Analytics',
      description: 'View comprehensive analysis reports with confidence scores and feature extraction details.'
    }
  ];

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-fingerprint-blue/10 rounded-full">
              <Fingerprint className="h-16 w-16 text-fingerprint-blue" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-fingerprint-blue to-blood-red bg-clip-text text-transparent">
            Blood Group Detection
            <br />
            <span className="text-3xl md:text-4xl">Using Fingerprint Analysis</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Discover your blood type through cutting-edge biometric technology. 
            Our AI analyzes unique fingerprint patterns to provide accurate blood group predictions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <Link
                to="/analysis"
                className="inline-flex items-center px-8 py-4 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium"
              >
                Start Analysis
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center px-8 py-4 bg-fingerprint-blue text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center px-8 py-4 border-2 border-fingerprint-blue text-fingerprint-blue rounded-lg hover:bg-blue-50 transition-colors text-lg font-medium"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Blood Groups Display */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Supported Blood Groups
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bloodGroups.map((group) => (
              <div
                key={group}
                className="blood-group-card bg-white rounded-lg p-6 text-center shadow-lg border-2 border-gray-100"
              >
                <div className="text-3xl font-bold text-fingerprint-blue mb-2">
                  {group}
                </div>
                <div className="text-sm text-gray-600">
                  {group.includes('+') ? 'Rh Positive' : 'Rh Negative'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Why Choose Our Platform?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-lg bg-white shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-fingerprint-blue/10 rounded-full">
                    <feature.icon className="h-8 w-8 text-fingerprint-blue" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            How It Works
          </h2>
          <div className="space-y-8">
            {[
              { step: 1, title: 'Upload Fingerprint', description: 'Capture and upload a clear image of your fingerprint' },
              { step: 2, title: 'AI Analysis', description: 'Our ML model extracts features and analyzes patterns' },
              { step: 3, title: 'Get Results', description: 'Receive your blood group prediction with confidence score' }
            ].map((item) => (
              <div key={item.step} className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-fingerprint-blue text-white rounded-full flex items-center justify-center font-bold">
                  {item.step}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 px-4 bg-white/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8 text-gray-800">
            Trusted by Researchers
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-fingerprint-blue mb-2">95%</div>
              <div className="text-gray-600">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-fingerprint-blue mb-2">10K+</div>
              <div className="text-gray-600">Analyses Completed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-fingerprint-blue mb-2">24/7</div>
              <div className="text-gray-600">Available</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
