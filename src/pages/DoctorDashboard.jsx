import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { apiFetch } from '../api/apiClient';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState('appointments');
  const [prescriptionForm, setPrescriptionForm] = useState({});
  const [recordForm, setRecordForm] = useState({});
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyForm, setEmergencyForm] = useState({});
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [consultationTime, setConsultationTime] = useState(0);
  const [patientsSeenToday, setPatientsSeenToday] = useState(0);

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      setLoading(true);
      const [appts, q] = await Promise.all([
        apiFetch('/doctor/appointments'),
        apiFetch('/doctor/queue'),
      ]);
      setAppointments(appts);
      setQueue(q);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAppointment = async (appointmentId, newStatus) => {
    try {
      const updated = await apiFetch(`/doctor/appointment/${appointmentId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setAppointments(prev => prev.map(a => a.id === appointmentId ? updated : a));
    } catch (err) {
      setError('Failed to update appointment');
    }
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    try {
      await apiFetch(`/doctor/prescription/${selectedAppointment.id}`, {
        method: 'POST',
        body: JSON.stringify({
          medications: prescriptionForm.medications.split(',').map(m => m.trim()),
          instructions: prescriptionForm.instructions,
        }),
      });
      setPrescriptionForm({});
      setShowPrescriptionModal(false);
      setSelectedAppointment(null);
      alert('Prescription added successfully!');
      // Refresh data to show updated information
      fetchDoctorData();
    } catch (err) {
      setError('Failed to add prescription');
      console.error('Prescription error:', err);
    }
  };

  const handleAddMedicalRecord = async (e) => {
    e.prevent.preventDefault();
    if (!selectedAppointment) return;

    try {
      await apiFetch(`/doctor/medical-record/${selectedAppointment.patientId}`, {
        method: 'POST',
        body: JSON.stringify({
          diagnosis: recordForm.diagnosis,
          notes: recordForm.notes,
        }),
      });
      setRecordForm({});
      setShowRecordModal(false);
      setSelectedAppointment(null);
      alert('Medical record added successfully!');
      // Refresh data to show updated information
      fetchDoctorData();
    } catch (err) {
      setError('Failed to add medical record');
      console.error('Medical record error:', err);
    }
  };

  const handleCallNext = async (queueItem) => {
    try {
      await apiFetch(`/receptionist/queue/${queueItem.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'in-progress' }),
      });
      setQueue(prev => prev.map(q => q.id === queueItem.id ? { ...q, status: 'in-progress' } : q));
    } catch (err) {
      setError('Failed to call next patient');
    }
  };

  const handleEmergencyCase = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/doctor/emergency', {
        method: 'POST',
        body: JSON.stringify({
          patientName: emergencyForm.patientName,
          condition: emergencyForm.condition,
          priority: emergencyForm.priority,
        }),
      });
      setEmergencyForm({});
      setShowEmergencyModal(false);
      alert('Emergency case registered successfully');
      fetchDoctorData(); // Refresh data
    } catch (err) {
      setError('Failed to register emergency case');
    }
  };

  const handleToggleBreak = async () => {
    try {
      await apiFetch('/doctor/break', {
        method: 'PATCH',
        body: JSON.stringify({ onBreak: !isOnBreak }),
      });
      setIsOnBreak(!isOnBreak);
    } catch (err) {
      setError('Failed to update break status');
    }
  };

  if (loading) return <div style={styles.loading}>Loading dashboard...</div>;

  const getStatusColor = (status) => {
    const colors = {
      completed: { bg: '#d1fae5', text: '#059669', border: '#10b981' },
      'in-progress': { bg: '#fef3c7', text: '#d97706', border: '#f59e0b' },
      pending: { bg: '#dbeafe', text: '#0284c7', border: '#0ea5e9' },
      confirmed: { bg: '#e9d5ff', text: '#7c3aed', border: '#a855f7' },
    };
    return colors[status] || colors.pending;
  };

  return (
    <div style={styles.container}>
      <div style={styles.heroHeader}>
        <div style={styles.heroContent}>
          <div>
            <h1 style={styles.title}>👨‍⚕️ Doctor Console</h1>
            <p style={styles.subtitle}>{user?.name} • {user?.specialty} Specialist • {user?.experience} years experience</p>
            <div style={styles.doctorStatus}>
              <span style={{
                ...styles.statusBadge,
                backgroundColor: isOnBreak ? '#fef3c7' : '#d1fae5',
                color: isOnBreak ? '#d97706' : '#059669',
              }}>
                {isOnBreak ? '⏸️ On Break' : '🟢 Available'}
              </span>
              <span style={styles.consultationTime}>
                🕐 Avg Consultation: {consultationTime || 15} mins
              </span>
            </div>
          </div>
          <div style={styles.quickActions}>
            <button
              style={{...styles.quickActionBtn, ...styles.emergencyBtn}}
              onClick={() => setShowEmergencyModal(true)}
            >
              🚨 Emergency
            </button>
            <button
              style={{
                ...styles.quickActionBtn,
                ...(isOnBreak ? styles.breakBtnActive : styles.breakBtn)
              }}
              onClick={handleToggleBreak}
            >
              {isOnBreak ? '▶️ Resume' : '⏸️ Break'}
            </button>
          </div>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📅</div>
          <div>
            <div style={styles.statNumber}>{appointments.length}</div>
            <div style={styles.statLabel}>Total Appointments</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>⏳</div>
          <div>
            <div style={styles.statNumber}>{queue.length}</div>
            <div style={styles.statLabel}>Patients Waiting</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>✅</div>
          <div>
            <div style={styles.statNumber}>{appointments.filter(a => a.status === 'completed').length}</div>
            <div style={styles.statLabel}>Completed Today</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>👥</div>
          <div>
            <div style={styles.statNumber}>{patientsSeenToday || appointments.filter(a => a.status === 'completed').length}</div>
            <div style={styles.statLabel}>Patients Seen Today</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🕐</div>
          <div>
            <div style={styles.statNumber}>{consultationTime || 15}</div>
            <div style={styles.statLabel}>Avg Consultation (mins)</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🚨</div>
          <div>
            <div style={styles.statNumber}>{queue.filter(q => q.priority === 'emergency').length}</div>
            <div style={styles.statLabel}>Emergency Cases</div>
          </div>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'appointments' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('appointments')}
        >
          📋 Appointments
        </button>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'queue' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('queue')}
        >
          ⏳ Queue
        </button>
      </div>

      {selectedTab === 'appointments' && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>My Appointments</h2>
          {appointments.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No appointments scheduled</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {appointments.map(apt => {
                const statusColor = getStatusColor(apt.status);
                return (
                  <div key={apt.id} style={styles.appointmentCard}>
                    <div style={styles.cardHeader}>
                      <h3 style={styles.cardTitle}>{apt.patientName}</h3>
                      <span style={{
                        ...styles.badge,
                        ...statusColor,
                        borderLeft: `4px solid ${statusColor.border}`,
                      }}>
                        {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                      </span>
                    </div>
                    <div style={styles.cardContent}>
                      <p><strong>Reason:</strong> {apt.reason}</p>
                      <p><strong>📅 Date:</strong> {new Date(apt.date).toLocaleDateString()}</p>
                      <p><strong>🕐 Time:</strong> {apt.time}</p>
                    </div>

                    <div style={styles.cardActions}>
                      {apt.status !== 'completed' && (
                        <>
                          <button
                            style={{...styles.button, ...styles.buttonWarning}}
                            onClick={() => handleUpdateAppointment(apt.id, 'in-progress')}
                          >
                            In Progress
                          </button>
                          <button
                            style={{...styles.button, ...styles.buttonSuccess}}
                            onClick={() => handleUpdateAppointment(apt.id, 'completed')}
                          >
                            Complete
                          </button>
                        </>
                      )}
                      <button
                        style={{...styles.button, ...styles.buttonInfo}}
                        onClick={() => {
                          setSelectedAppointment(apt);
                          setShowPrescriptionModal(true);
                        }}
                      >
                        + Prescription
                      </button>
                      <button
                        style={{...styles.button, ...styles.buttonPrimary}}
                        onClick={() => {
                          setSelectedAppointment(apt);
                          setShowRecordModal(true);
                        }}
                      >
                        + Record
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedTab === 'queue' && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Patient Queue</h2>
          {queue.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No patients in queue</p>
            </div>
          ) : (
            <div style={styles.queueList}>
              {queue.map((item, idx) => (
                <div key={item.id} style={styles.queueCard}>
                  <div style={styles.queueNumber}>#{idx + 1}</div>
                  <div style={styles.queueInfo}>
                    <h4 style={styles.queuePatientName}>{item.patientName}</h4>
                    <p style={styles.queueDetail}>Check-in: {new Date(item.checkInTime).toLocaleTimeString()}</p>
                  </div>
                  <div style={styles.queueWaitTime}>
                    <span style={styles.waitBadge}>{item.estimatedWaitTime || '15 mins'}</span>
                  </div>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: item.status === 'completed' ? '#d1fae5' : item.status === 'in-progress' ? '#fef3c7' : '#dbeafe',
                    color: item.status === 'completed' ? '#059669' : item.status === 'in-progress' ? '#d97706' : '#0284c7',
                  }}>
                    {item.status}
                  </span>
                  {item.status === 'waiting' && (
                    <button
                      style={{...styles.button, ...styles.buttonSuccess}}
                      onClick={() => handleCallNext(item)}
                    >
                      Call Next
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2>🚨 Register Emergency Case</h2>
              <button style={styles.closeBtn} onClick={() => setShowEmergencyModal(false)}>✕</button>
            </div>
            <form onSubmit={handleEmergencyCase}>
              <input
                type="text"
                placeholder="Patient Name"
                value={emergencyForm.patientName || ''}
                onChange={e => setEmergencyForm({ ...emergencyForm, patientName: e.target.value })}
                required
                style={styles.modalInput}
              />
              <input
                type="text"
                placeholder="Medical Condition"
                value={emergencyForm.condition || ''}
                onChange={e => setEmergencyForm({ ...emergencyForm, condition: e.target.value })}
                required
                style={styles.modalInput}
              />
              <select
                value={emergencyForm.priority || 'high'}
                onChange={e => setEmergencyForm({ ...emergencyForm, priority: e.target.value })}
                style={styles.modalInput}
              >
                <option value="critical">🔴 Critical</option>
                <option value="high">🟠 High</option>
                <option value="medium">🟡 Medium</option>
              </select>
              <div style={styles.modalActions}>
                <button type="submit" style={{...styles.button, ...styles.buttonDanger}}>Register Emergency</button>
                <button
                  type="button"
                  style={{...styles.button, ...styles.buttonCancel}}
                  onClick={() => setShowEmergencyModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {showPrescriptionModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2>Add Prescription</h2>
              <button style={styles.closeBtn} onClick={() => {
                setShowPrescriptionModal(false);
                setPrescriptionForm({});
                setSelectedAppointment(null);
              }}>✕</button>
            </div>
            <p style={styles.modalSubtitle}><strong>Patient:</strong> {selectedAppointment?.patientName}</p>
            <form onSubmit={handleAddPrescription}>
              <input
                type="text"
                placeholder="Medications (e.g., Aspirin 500mg, Paracetamol 250mg)"
                value={prescriptionForm.medications || ''}
                onChange={e => setPrescriptionForm({ ...prescriptionForm, medications: e.target.value })}
                required
                style={styles.modalInput}
              />
              <textarea
                placeholder="Instructions (e.g., Take one tablet twice daily after meals)"
                value={prescriptionForm.instructions || ''}
                onChange={e => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
                style={styles.modalTextarea}
              />
              <div style={styles.modalActions}>
                <button type="submit" style={{...styles.button, ...styles.buttonSuccess}}>Add Prescription</button>
                <button
                  type="button"
                  style={{...styles.button, ...styles.buttonCancel}}
                  onClick={() => {
                    setShowPrescriptionModal(false);
                    setPrescriptionForm({});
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
      {showRecordModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2>Add Medical Record</h2>
              <button style={styles.closeBtn} onClick={() => {
                setShowRecordModal(false);
                setRecordForm({});
                setSelectedAppointment(null);
              }}>✕</button>
            </div>
            <p style={styles.modalSubtitle}><strong>Patient:</strong> {selectedAppointment?.patientName}</p>
            <form onSubmit={handleAddMedicalRecord}>
              <input
                type="text"
                placeholder="Diagnosis"
                value={recordForm.diagnosis || ''}
                onChange={e => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                required
                style={styles.modalInput}
              />
              <textarea
                placeholder="Clinical Notes"
                value={recordForm.notes || ''}
                onChange={e => setRecordForm({ ...recordForm, notes: e.target.value })}
                style={styles.modalTextarea}
              />
              <div style={styles.modalActions}>
                <button type="submit" style={{...styles.button, ...styles.buttonSuccess}}>Add Record</button>
                <button
                  type="button"
                  style={{...styles.button, ...styles.buttonCancel}}
                  onClick={() => {
                    setShowRecordModal(false);
                    setRecordForm({});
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

const styles = {
  container: {
    padding: '0',
  },
  loading: {
    padding: '60px 40px',
    textAlign: 'center',
    color: '#6c757d',
    fontWeight: '500',
    fontSize: '16px',
  },
  heroContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
  },
  doctorStatus: {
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
    border: '1px solid rgba(0,0,0,0.1)',
  },
  consultationTime: {
    fontSize: '14px',
    color: '#6c757d',
    fontWeight: '500',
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
  emergencyBtn: {
    background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
    color: 'white',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
    },
  },
  breakBtn: {
    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
    color: 'white',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
    },
  },
  breakBtnActive: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
    },
  },
  title: {
    margin: '0 0 10px 0',
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a1a2e',
  },
  subtitle: {
    margin: '0',
    color: '#6c757d',
    fontSize: '14px',
  },
  error: {
    padding: '16px 20px',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    borderRadius: '11px',
    marginBottom: '20px',
    border: '1px solid #fca5a5',
    fontWeight: '500',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '24px',
    background: '#ffffff',
    borderRadius: '14px',
    border: '1px solid rgba(102, 126, 234, 0.1)',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.08)',
    transition: 'all 0.3s ease',
  },
  statIcon: {
    fontSize: '32px',
  },
  statNumber: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#667eea',
  },
  statLabel: {
    fontSize: '13px',
    color: '#6c757d',
    fontWeight: '500',
  },
  tabs: {
    display: 'flex',
    gap: '12px',
    marginBottom: '30px',
  },
  tabButton: {
    padding: '12px 24px',
    border: '2px solid rgba(102, 126, 234, 0.2)',
    background: '#ffffff',
    color: '#1a1a2e',
    borderRadius: '11px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.3s ease',
  },
  activeTab: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#ffffff',
    border: 'none',
    boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)',
  },
  section: {
    background: '#ffffff',
    padding: '40px',
    borderRadius: '16px',
    border: '1px solid rgba(102, 126, 234, 0.1)',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
  },
  sectionTitle: {
    margin: '0 0 24px 0',
    fontSize: '22px',
    fontWeight: '700',
    color: '#1a1a2e',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  appointmentCard: {
    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.02), rgba(79, 70, 229, 0.02))',
    border: '2px solid rgba(102, 126, 234, 0.15)',
    borderRadius: '14px',
    padding: '20px',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
    gap: '12px',
  },
  cardTitle: {
    margin: '0',
    fontSize: '18px',
    fontWeight: '700',
    color: '#1a1a2e',
  },
  badge: {
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  cardContent: {
    marginBottom: '16px',
    fontSize: '13px',
    color: '#6c757d',
  },
  cardActions: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
  },
  button: {
    padding: '10px 14px',
    border: 'none',
    borderRadius: '9px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
  },
  buttonSuccess: {
    background: '#10b981',
    color: '#ffffff',
  },
  buttonWarning: {
    background: '#f59e0b',
    color: '#ffffff',
  },
  buttonInfo: {
    background: '#06b6d4',
    color: '#ffffff',
  },
  buttonPrimary: {
    background: '#667eea',
    color: '#ffffff',
  },
  buttonCancel: {
    background: '#e5e7eb',
    color: '#1a1a2e',
  },
  queueList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  queueCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05), rgba(79, 70, 229, 0.05))',
    border: '2px solid rgba(102, 126, 234, 0.15)',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
  },
  queueNumber: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#667eea',
    minWidth: '50px',
    textAlign: 'center',
  },
  queueInfo: {
    flex: 1,
  },
  queuePatientName: {
    margin: '0',
    fontSize: '16px',
    fontWeight: '700',
    color: '#1a1a2e',
  },
  queueDetail: {
    margin: '6px 0 0 0',
    fontSize: '12px',
    color: '#6c757d',
  },
  queueWaitTime: {
    minWidth: '80px',
    textAlign: 'center',
  },
  waitBadge: {
    padding: '6px 12px',
    background: '#fef3c7',
    color: '#d97706',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 40px',
    color: '#6c757d',
    fontSize: '14px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    background: '#ffffff',
    padding: '40px',
    borderRadius: '16px',
    minWidth: '420px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#6c757d',
  },
  modalSubtitle: {
    marginBottom: '20px',
    fontSize: '14px',
    color: '#6c757d',
  },
  modalInput: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid rgba(102, 126, 234, 0.2)',
    borderRadius: '10px',
    fontSize: '14px',
    marginBottom: '16px',
    boxSizing: 'border-box',
  },
  modalTextarea: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid rgba(102, 126, 234, 0.2)',
    borderRadius: '10px',
    fontSize: '14px',
    minHeight: '120px',
    marginBottom: '20px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
  },
};
