import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { apiFetch } from '../api/apiClient';

const styles = {
  container: { padding: '0' },
  loading: { padding: '60px 40px', textAlign: 'center', color: '#6c757d', fontWeight: '500', fontSize: '16px' },
  heroHeader: { background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))', padding: '40px', borderRadius: '16px', marginBottom: '30px', border: '1px solid rgba(245, 158, 11, 0.2)' },
  heroContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
  },
  receptionistStatus: {
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
    marginTop: '10px',
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: '#d1fae5',
    color: '#059669',
    border: '1px solid rgba(0,0,0,0.1)',
  },
  alertBadge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: '1px solid rgba(0,0,0,0.1)',
  },
  quickActions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  quickActionBtn: {
    padding: '12px 20px',
    border: 'none',
    borderRadius: '25px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  registrationBtn: {
    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
    color: 'white',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
    },
  },
  checkInBtn: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
    },
  },
  filters: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  filterSelect: {
    padding: '8px 12px',
    border: '2px solid rgba(245, 158, 11, 0.2)',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'white',
    cursor: 'pointer',
  },
  title: { margin: '0 0 10px 0', fontSize: '32px', fontWeight: '700', color: '#1a1a2e' },
  subtitle: { margin: '0', color: '#6c757d', fontSize: '14px' },
  error: { padding: '16px 20px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '11px', marginBottom: '20px', border: '1px solid #fca5a5', fontWeight: '500' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' },
  statCard: { display: 'flex', alignItems: 'center', gap: '16px', padding: '24px', background: '#ffffff', borderRadius: '14px', border: '1px solid rgba(245, 158, 11, 0.1)', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.08)', transition: 'all 0.3s ease' },
  statIcon: { fontSize: '32px' },
  statNumber: { fontSize: '28px', fontWeight: '700', color: '#f59e0b' },
  statLabel: { fontSize: '13px', color: '#6c757d', fontWeight: '500' },
  tabs: { display: 'flex', gap: '12px', marginBottom: '30px', flexWrap: 'wrap' },
  tabButton: { padding: '12px 24px', border: '2px solid rgba(245, 158, 11, 0.2)', background: '#ffffff', color: '#1a1a2e', borderRadius: '11px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', transition: 'all 0.3s ease' },
  activeTab: { background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#ffffff', border: 'none', boxShadow: '0 8px 20px rgba(245, 158, 11, 0.3)' },
  section: { background: '#ffffff', padding: '40px', borderRadius: '16px', border: '1px solid rgba(245, 158, 11, 0.1)', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '16px' },
  sectionTitle: { margin: '0', fontSize: '22px', fontWeight: '700', color: '#1a1a2e' },
  primaryButton: { padding: '12px 24px', backgroundColor: '#f59e0b', color: '#1a1a2e', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.3s ease', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)' },
  emptyState: { textAlign: 'center', padding: '60px 40px', color: '#6c757d', fontSize: '14px' },
  queueList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  queueItem: { background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.02), rgba(217, 119, 6, 0.02))', border: '2px solid rgba(245, 158, 11, 0.15)', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', transition: 'all 0.3s ease' },
  queueNumber: { fontSize: '28px', fontWeight: '700', color: '#f59e0b', minWidth: '60px', textAlign: 'center', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', padding: '12px', border: '2px solid #f59e0b' },
  queueInfo: { flex: 1 },
  badge: { padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },
  button: { padding: '10px 16px', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', transition: 'all 0.3s ease' },
  buttonWarning: { background: '#fbbf24', color: '#1a1a2e' },
  buttonSuccess: { background: '#10b981', color: '#ffffff' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '20px', backgroundColor: 'transparent' },
  tableHead: { background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))', fontWeight: '700', fontSize: '14px', color: '#1a1a2e' },
  tableCell: { padding: '16px', borderBottom: '1px solid rgba(245, 158, 11, 0.1)', fontSize: '13px', color: '#6c757d' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { background: '#ffffff', padding: '40px', borderRadius: '16px', minWidth: '420px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  modalTitle: { margin: '0', fontSize: '24px', fontWeight: '700', color: '#1a1a2e' },
  closeBtn: { background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6c757d' },
  detailsBox: { background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.05), rgba(217, 119, 6, 0.05))', padding: '20px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.15)', marginBottom: '24px' },
  detailsRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px', borderBottom: '1px solid rgba(245, 158, 11, 0.1)' },
  modalActions: { display: 'flex', gap: '12px', marginTop: '24px' },
  formInput: { width: '100%', padding: '12px 16px', border: '2px solid rgba(245, 158, 11, 0.2)', borderRadius: '10px', fontSize: '14px', boxSizing: 'border-box', fontFamily: 'inherit' },
  formTextarea: { width: '100%', padding: '12px 16px', border: '2px solid rgba(245, 158, 11, 0.2)', borderRadius: '10px', fontSize: '14px', minHeight: '80px', boxSizing: 'border-box', fontFamily: 'inherit' },
};

export default function ReceptionistDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [queue, setQueue] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState('queue');
  const [checkInForm, setCheckInForm] = useState({});
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showPatientRegistrationModal, setShowPatientRegistrationModal] = useState(false);
  const [patientRegistrationForm, setPatientRegistrationForm] = useState({});
  const [selectedDoctor, setSelectedDoctor] = useState('all');
  const [emergencyAlerts, setEmergencyAlerts] = useState([]);

  useEffect(() => {
    fetchReceptionistData();
  }, []);

  const fetchReceptionistData = async () => {
    try {
      setLoading(true);
      const [appts, q, pats, docs] = await Promise.all([
        apiFetch('/receptionist/all-appointments'),
        apiFetch('/receptionist/queue'),
        apiFetch('/receptionist/patients'),
        apiFetch('/receptionist/doctors'),
      ]);
      setAppointments(appts);
      setQueue(q);
      setPatients(pats);
      setDoctors(docs);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckInPatient = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    try {
      await apiFetch('/receptionist/add-to-queue', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: selectedAppointment.id,
          patientId: selectedAppointment.patientId,
          patientName: selectedAppointment.patientName,
          doctorId: selectedAppointment.doctorId,
          doctorName: selectedAppointment.doctorName,
        }),
      });
      setCheckInForm({});
      setShowCheckInModal(false);
      await fetchReceptionistData();
      alert('Patient checked in successfully!');
    } catch (err) {
      setError('Failed to check in patient');
    }
  };

  const handleUpdateQueueStatus = async (queueId, newStatus) => {
    try {
      const updated = await apiFetch(`/receptionist/queue/${queueId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setQueue(prev => prev.map(q => q.id === queueId ? updated : q));
    } catch (err) {
      setError('Failed to update queue status');
    }
  };

  const handleUpdateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      const updated = await apiFetch(`/receptionist/appointment/${appointmentId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setAppointments(prev => prev.map(a => a.id === appointmentId ? updated : a));
    } catch (err) {
      setError('Failed to update appointment');
    }
  };

  const handleRegisterPatient = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/receptionist/register-patient', {
        method: 'POST',
        body: JSON.stringify(patientRegistrationForm),
      });
      setPatientRegistrationForm({});
      setShowPatientRegistrationModal(false);
      alert('Patient registered successfully!');
      fetchReceptionistData();
    } catch (err) {
      setError('Failed to register patient');
    }
  };

  const filteredQueue = selectedDoctor === 'all' ? queue : queue.filter(q => q.doctorId === selectedDoctor);

  if (loading) return <div style={styles.loading}>Loading dashboard...</div>;

  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed');

  return (
    <div style={styles.container}>
      <div style={styles.heroHeader}>
        <div style={styles.heroContent}>
          <div>
            <h1 style={styles.title}>👩‍💼 Receptionist Portal</h1>
            <p style={styles.subtitle}>Welcome, {user?.name}! Manage clinic operations</p>
            <div style={styles.receptionistStatus}>
              <span style={styles.statusBadge}>
                🟢 Active • {queue.length} in queue
              </span>
              <span style={styles.alertBadge}>
                🚨 {emergencyAlerts.length} alerts
              </span>
            </div>
          </div>
          <div style={styles.quickActions}>
            <button
              style={{...styles.quickActionBtn, ...styles.registrationBtn}}
              onClick={() => setShowPatientRegistrationModal(true)}
            >
              ➕ Register Patient
            </button>
            <button
              style={{...styles.quickActionBtn, ...styles.checkInBtn}}
              onClick={() => setShowCheckInModal(true)}
            >
              📋 Check In
            </button>
          </div>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>⏳</div>
          <div>
            <div style={styles.statNumber}>{pendingAppointments.length}</div>
            <div style={styles.statLabel}>Pending Appointments</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🏥</div>
          <div>
            <div style={styles.statNumber}>{queue.length}</div>
            <div style={styles.statLabel}>Patients in Queue</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>✓</div>
          <div>
            <div style={styles.statNumber}>{confirmedAppointments.length}</div>
            <div style={styles.statLabel}>Confirmed</div>
          </div>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'queue' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('queue')}
        >
          ⏳ Current Queue
        </button>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'pending' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('pending')}
        >
          📋 Pending
        </button>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'confirmed' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('confirmed')}
        >
          ✓ Confirmed
        </button>
      </div>

      {selectedTab === 'queue' && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Current Patient Queue</h2>
            <div style={styles.filters}>
              <select
                value={selectedDoctor}
                onChange={e => setSelectedDoctor(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="all">All Doctors</option>
                {doctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    Dr. {doctor.name} ({doctor.specialty})
                  </option>
                ))}
              </select>
            </div>
          </div>
          {filteredQueue.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏥</div>
              <p>No patients in queue</p>
            </div>
          ) : (
            <div style={styles.queueList}>
              {filteredQueue.map((item, idx) => {
                const statusColor = item.status === 'completed' ? { bg: '#d1fae5', text: '#059669', border: '#10b981' } : item.status === 'in-progress' ? { bg: '#fef3c7', text: '#d97706', border: '#f59e0b' } : { bg: '#e9d5ff', text: '#7c3aed', border: '#a855f7' };
                return (
                  <div key={item.id} style={styles.queueItem}>
                    <div style={styles.queueNumber}>#{idx + 1}</div>
                    <div style={styles.queueInfo}>
                      <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '700', color: '#1a1a2e' }}>{item.patientName}</h3>
                      <p style={{ margin: '2px 0', fontSize: '12px', color: '#6c757d' }}>👨‍⚕️ Dr. {item.doctorName}</p>
                      <p style={{ margin: '2px 0', fontSize: '12px', color: '#6c757d', fontWeight: '500' }}>🕐 Check-in: {new Date(item.checkInTime).toLocaleTimeString()}</p>
                    </div>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: statusColor.bg,
                      color: statusColor.text,
                      borderLeft: `4px solid ${statusColor.border}`,
                    }}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                    {item.status === 'waiting' && (
                      <button
                        style={{ ...styles.button, ...styles.buttonWarning }}
                        onClick={() => handleUpdateQueueStatus(item.id, 'in-progress')}
                      >
                        📢 Call Patient
                      </button>
                    )}
                    {item.status === 'in-progress' && (
                      <button
                        style={{ ...styles.button, ...styles.buttonSuccess }}
                        onClick={() => handleUpdateQueueStatus(item.id, 'completed')}
                      >
                        ✓ Complete
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedTab === 'pending' && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>📋 Pending Appointments</h2>
          </div>
          {pendingAppointments.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>✨</div>
              <p>All pending appointments cleared!</p>
            </div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Patient</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Doctor</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Date</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Time</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Reason</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingAppointments.map(apt => (
                  <tr key={apt.id} style={{ borderBottom: '1px solid rgba(245, 158, 11, 0.1)', transition: 'background 0.2s ease' }}>
                    <td style={styles.tableCell}>
                      <div style={{ fontWeight: '600', color: '#1a1a2e' }}>{apt.patientName}</div>
                    </td>
                    <td style={styles.tableCell}>Dr. {apt.doctorName}</td>
                    <td style={styles.tableCell}>{new Date(apt.date).toLocaleDateString()}</td>
                    <td style={styles.tableCell}><strong>{apt.time}</strong></td>
                    <td style={styles.tableCell}>{apt.reason}</td>
                    <td style={styles.tableCell}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          style={{ ...styles.button, ...styles.buttonWarning }}
                          onClick={() => {
                            setSelectedAppointment(apt);
                            setShowCheckInModal(true);
                          }}
                        >
                          Check-in
                        </button>
                        <button
                          style={{ ...styles.button, ...styles.buttonSuccess }}
                          onClick={() => handleUpdateAppointmentStatus(apt.id, 'confirmed')}
                        >
                          Confirm
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {selectedTab === 'confirmed' && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>✓ Confirmed Appointments</h2>
          {confirmedAppointments.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <p>No confirmed appointments</p>
            </div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Patient</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Doctor</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Date</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Time</th>
                  <th style={{ ...styles.tableCell, ...styles.tableHead }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {confirmedAppointments.map(apt => (
                  <tr key={apt.id} style={{ borderBottom: '1px solid rgba(245, 158, 11, 0.1)' }}>
                    <td style={styles.tableCell}>
                      <div style={{ fontWeight: '600', color: '#1a1a2e' }}>{apt.patientName}</div>
                    </td>
                    <td style={styles.tableCell}>Dr. {apt.doctorName}</td>
                    <td style={styles.tableCell}>{new Date(apt.date).toLocaleDateString()}</td>
                    <td style={styles.tableCell}><strong>{apt.time}</strong></td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: '#d1fae5',
                        color: '#059669',
                        borderLeft: '4px solid #10b981',
                      }}>
                        ✓ Confirmed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Check-in Modal */}
      {showCheckInModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>✓ Confirm Check-in</h2>
              <button style={styles.closeBtn} onClick={() => setShowCheckInModal(false)}>✕</button>
            </div>
            <div style={styles.detailsBox}>
              <div style={styles.detailsRow}>
                <strong>Patient:</strong>
                <span>{selectedAppointment?.patientName}</span>
              </div>
              <div style={styles.detailsRow}>
                <strong>Doctor:</strong>
                <span>Dr. {selectedAppointment?.doctorName}</span>
              </div>
              <div style={styles.detailsRow}>
                <strong>Date:</strong>
                <span>{new Date(selectedAppointment?.date).toLocaleDateString()}</span>
              </div>
              <div style={styles.detailsRow}>
                <strong>Time:</strong>
                <span>{selectedAppointment?.time}</span>
              </div>
              <div style={{ ...styles.detailsRow, borderBottom: 'none' }}>
                <strong>Reason:</strong>
                <span>{selectedAppointment?.reason}</span>
              </div>
            </div>
            <form onSubmit={handleCheckInPatient}>
              <div style={styles.modalActions}>
                <button type="submit" style={{ ...styles.primaryButton, flex: 1 }}>
                  ✓ Confirm Check-in
                </button>
                <button
                  type="button"
                  style={{ ...styles.primaryButton, backgroundColor: '#e5e7eb', color: '#1a1a2e', flex: 1 }}
                  onClick={() => {
                    setShowCheckInModal(false);
                    setSelectedAppointment(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
