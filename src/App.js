import React, { useState } from 'react';
import Login from './auth/Login';
import Appointments from './api/Patient';
import { AuthProvider, useAuth } from './auth/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import QueueView from './pages/Queue';
import PrescriptionsView from './pages/Prescriptions';
import ReportsView from './pages/Reports';
import AdminView from './pages/Admin';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import './App.css';

function AppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Login />;
  }

  let pageContent;

  // Role-based routing
  if (user.role === 'doctor') {
    switch (activePage) {
      case 'dashboard':
      default:
        pageContent = <DoctorDashboard />;
        break;
    }
  } else if (user.role === 'patient') {
    switch (activePage) {
      case 'dashboard':
      default:
        pageContent = <PatientDashboard />;
        break;
    }
  } else if (user.role === 'receptionist') {
    switch (activePage) {
      case 'dashboard':
      default:
        pageContent = <ReceptionistDashboard />;
        break;
    }
  } else {
    // Admin or other roles - show generic pages
    switch (activePage) {
      case 'queue':
        pageContent = <QueueView />;
        break;
      case 'prescriptions':
        pageContent = <PrescriptionsView />;
        break;
      case 'reports':
        pageContent = <ReportsView />;
        break;
      case 'admin':
        pageContent = <AdminView />;
        break;
      default:
        pageContent = <Appointments />;
        break;
    }
  }

  return (
    <div className="app-shell">
      <Header activePage={activePage} onNavigate={setActivePage} userRole={user.role} />
      <main className="app-content">{pageContent}</main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
