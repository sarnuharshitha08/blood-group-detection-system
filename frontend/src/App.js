import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import History from './pages/History';
import Profile from './pages/Profile';
import Compatibility from './pages/Compatibility';
import QualityAssessment from './pages/QualityAssessment';
import MLTraining from './pages/MLTraining';
import DatasetImport from './pages/DatasetImport';
import ManualDatasetUpload from './pages/ManualDatasetUpload';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 fade-in">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            <Route path="/analysis" element={
              <PrivateRoute>
                <Analysis />
              </PrivateRoute>
            } />
            <Route path="/history" element={
              <PrivateRoute>
                <History />
              </PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } />
            <Route path="/compatibility" element={
              <PrivateRoute>
                <Compatibility />
              </PrivateRoute>
            } />
            <Route path="/quality" element={
              <PrivateRoute>
                <QualityAssessment />
              </PrivateRoute>
            } />
            <Route path="/training" element={
              <PrivateRoute>
                <MLTraining />
              </PrivateRoute>
            } />
            <Route path="/dataset" element={
              <PrivateRoute>
                <DatasetImport />
              </PrivateRoute>
            } />
            <Route path="/manual-upload" element={
              <PrivateRoute>
                <ManualDatasetUpload />
              </PrivateRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
