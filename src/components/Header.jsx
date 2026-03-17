import React from 'react';
import { useAuth } from '../auth/AuthContext';

export default function Header({ activePage, onNavigate, userRole }) {
  const { user, logout } = useAuth();

  const getRoleDisplay = () => {
    const roles = {
      doctor: '👨‍⚕️ Doctor',
      patient: '👤 Patient',
      receptionist: '👩‍💼 Receptionist',
      admin: '⚙️ Admin',
    };
    return roles[userRole] || 'User';
  };

  return (
    <header className="header">
      <div className="header__brand">
        <h1>Clinic Queue Management</h1>
        {user && (
          <p className="header__subtitle">
            {getRoleDisplay()} • {user.name}
            {user.specialty && ` (${user.specialty})`}
          </p>
        )}
      </div>

      <nav className="header__nav">
        {/* Doctor Navigation */}
        {userRole === 'doctor' && (
          <>
            <button
              className={activePage === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('dashboard')}
            >
              My Dashboard
            </button>
          </>
        )}

        {/* Patient Navigation */}
        {userRole === 'patient' && (
          <>
            <button
              className={activePage === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('dashboard')}
            >
              My Dashboard
            </button>
          </>
        )}

        {/* Receptionist Navigation */}
        {userRole === 'receptionist' && (
          <>
            <button
              className={activePage === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('dashboard')}
            >
              Queue Management
            </button>
          </>
        )}

        {/* Admin Navigation */}
        {(!userRole || userRole === 'admin') && (
          <>
            <button
              className={activePage === 'appointments' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('appointments')}
            >
              Appointments
            </button>
            <button
              className={activePage === 'queue' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('queue')}
            >
              Queue
            </button>
            <button
              className={activePage === 'prescriptions' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('prescriptions')}
            >
              Prescriptions
            </button>
            <button
              className={activePage === 'reports' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('reports')}
            >
              Reports
            </button>
            <button
              className={activePage === 'admin' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate('admin')}
            >
              Admin
            </button>
          </>
        )}
      </nav>

      <div className="header__actions">
        <button className="btn-link" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

