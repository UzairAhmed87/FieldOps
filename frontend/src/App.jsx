import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AppLayout from './components/common/AppLayout';

// Admin pages
import Jobs from './pages/Jobs';
import Technicians from './pages/Technicians';
import Categories from './pages/Categories';
import CalendarPage from './pages/CalendarPage';

// Technician pages
import Tasks from './pages/Tasks';
import MapView from './pages/MapView';
import History from './pages/History';

// Client pages
import ClientOverview from './pages/ClientOverview';
import NewRequest from './pages/NewRequest';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  
  if (!user) return <Navigate to="/auth" />;

  // If allowedRoles is specified, check if user's role is allowed
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }
  
  return (
    <AppLayout>
      {children}
    </AppLayout>
  );
};

const AppDefault = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          
          {/* Common dashboard - renders role-specific overview */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* ─── Admin Routes ───────────────────────────── */}
          <Route 
            path="/jobs" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Jobs />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/technicians" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Technicians />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/categories" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Categories />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/calendar" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CalendarPage />
              </ProtectedRoute>
            } 
          />

          {/* ─── Technician Routes ──────────────────────── */}
          <Route 
            path="/tasks" 
            element={
              <ProtectedRoute allowedRoles={['technician']}>
                <Tasks />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/map" 
            element={
              <ProtectedRoute allowedRoles={['technician']}>
                <MapView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/history" 
            element={
              <ProtectedRoute allowedRoles={['technician']}>
                <History />
              </ProtectedRoute>
            } 
          />

          {/* ─── Client Routes ──────────────────────────── */}
          <Route 
            path="/my-requests" 
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <ClientOverview />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/new-request" 
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <NewRequest />
              </ProtectedRoute>
            } 
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default AppDefault;
