import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { apiFetch } from '../api/apiClient';

const styles = {
  container: { padding: '0' },
  loading: { padding: '60px 40px', textAlign: 'center', color: '#6c757d', fontWeight: '500', fontSize: '16px' },
  heroHeader: { background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(34, 197, 94, 0.1))', padding: '40px', borderRadius: '16px', marginBottom: '30px', border: '1px solid rgba(16, 185, 129, 0.2)' },
  heroContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
  },
  patientInfo: {
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
    marginTop: '10px',
  },
  healthStatus: {
    fontSize: '14px',
    color: '#6c757d',
    fontWeight: '500',
  },
  nextAppointment: {
    fontSize: '14px',
    color: '#10b981',
    fontWeight: '600',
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
  bookingBtn: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
    },
  },
  healthAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
    borderRadius: '14px',
    border: '1px solid #f59e0b',
    marginBottom: '30px',
    boxShadow: '0 4px 15px rgba(245, 158, 11, 0.1)',
  },
  alertIcon: {
    fontSize: '32px',
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: '700',
    color: '#92400e',
  },
  alertText: {
    margin: '0',
    fontSize: '14px',
    color: '#a16207',
  },
  title: { margin: '0 0 10px 0', fontSize: '32px', fontWeight: '700', color: '#1a1a2e' },
  subtitle: { margin: '0', color: '#6c757d', fontSize: '14px' },
  error: { padding: '16px 20px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '11px', marginBottom: '20px', border: '1px solid #fca5a5', fontWeight: '500' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' },
  statCard: { display: 'flex', alignItems: 'center', gap: '16px', padding: '24px', background: '#ffffff', borderRadius: '14px', border: '1px solid rgba(16, 185, 129, 0.1)', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.08)', transition: 'all 0.3s ease' },
  statIcon: { fontSize: '32px' },
  statNumber: { fontSize: '28px', fontWeight: '700', color: '#10b981' },
  statLabel: { fontSize: '13px', color: '#6c757d', fontWeight: '500' },
  tabs: { display: 'flex', gap: '12px', marginBottom: '30px' },
  tabButton: { padding: '12px 24px', border: '2px solid rgba(16, 185, 129, 0.2)', background: '#ffffff', color: '#1a1a2e', borderRadius: '11px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', transition: 'all 0.3s ease' },
  activeTab: { background: 'linear-gradient(135deg, #10b981, #059669)', color: '#ffffff', border: 'none', boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)' },
  section: { background: '#ffffff', padding: '40px', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.1)', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '16px' },
  sectionTitle: { margin: '0', fontSize: '22px', fontWeight: '700', color: '#1a1a2e' },
  primaryButton: { padding: '12px 24px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.3s ease', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)' },
  emptyState: { textAlign: 'center', padding: '60px 40px', color: '#6c757d', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' },
  appointmentCard: { background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.02), rgba(34, 197, 94, 0.02))', border: '2px solid rgba(16, 185, 129, 0.15)', borderRadius: '14px', padding: '20px', transition: 'all 0.3s ease' },
  card: { background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.02), rgba(34, 197, 94, 0.02))', border: '2px solid rgba(16, 185, 129, 0.15)', borderRadius: '14px', padding: '20px', transition: 'all 0.3s ease' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '12px' },
  cardTitle: { margin: '0', fontSize: '18px', fontWeight: '700', color: '#1a1a2e' },
  badge: { padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', backgroundColor: '#dbeafe', color: '#0284c7', whiteSpace: 'nowrap' },
  cardContent: { marginBottom: '16px', fontSize: '13px', color: '#6c757d' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { background: '#ffffff', padding: '40px', borderRadius: '16px', minWidth: '420px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  closeBtn: { background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#6c757d' },
  formGroup: { marginBottom: '20px' },
  formInput: { width: '100%', padding: '12px 16px', border: '2px solid rgba(16, 185, 129, 0.2)', borderRadius: '10px', fontSize: '14px', boxSizing: 'border-box', fontFamily: 'inherit' },
  formTextarea: { width: '100%', padding: '12px 16px', border: '2px solid rgba(16, 185, 129, 0.2)', borderRadius: '10px', fontSize: '14px', minHeight: '120px', boxSizing: 'border-box', fontFamily: 'inherit' },
  modalActions: { display: 'flex', gap: '12px', marginTop: '24px' },
  buttonSuccess: { background: '#10b981', color: '#ffffff' },
  buttonCancel: { background: '#e5e7eb', color: '#1a1a2e' },
};

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState('appointments');
  const [bookingForm, setBookingForm] = useState({});
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showEmergencyContactModal, setShowEmergencyContactModal] = useState(false);
  const [emergencyContact, setEmergencyContact] = useState({});
  const [healthReminders, setHealthReminders] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState(0);

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      const [appts, docs, presc] = await Promise.all([
        apiFetch('/patient/appointments'),
        apiFetch('/patient/available-doctors'),
        apiFetch('/patient/prescriptions'),
      ]);
      setAppointments(appts);
      setDoctors(docs);
      setPrescriptions(presc);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const newAppointment = await apiFetch('/patient/book-appointment', {
        method: 'POST',
        body: JSON.stringify(bookingForm),
      });
      setAppointments([...appointments, newAppointment]);
      setBookingForm({});
      setShowBookingModal(false);
      alert('Appointment booked successfully!');
    } catch (err) {
      setError('Failed to book appointment');
    }
  };

  const handleUpdateEmergencyContact = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/patient/emergency-contact', {
        method: 'PUT',
        body: JSON.stringify(emergencyContact),
      });
      setEmergencyContact({});
      setShowEmergencyContactModal(false);
      alert('Emergency contact updated successfully!');
    } catch (err) {
      setError('Failed to update emergency contact');
    }
  };

  const handleRescheduleAppointment = async (appointmentId, newDate, newTime) => {
    try {
      await apiFetch(`/patient/appointment/${appointmentId}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ date: newDate, time: newTime }),
      });
      alert('Appointment rescheduled successfully!');
      fetchPatientData();
    } catch (err) {
      setError('Failed to reschedule appointment');
    }
  };

  if (loading) return <div style={styles.loading}>Loading dashboard...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.heroHeader}>
        <div style={styles.heroContent}>
          <div>
            <h1 style={styles.title}>👤 Patient Portal</h1>
            <p style={styles.subtitle}>Welcome, {user?.name}! Age: {user?.age} | Phone: {user?.phone}</p>
            <div style={styles.patientInfo}>
              <span style={styles.healthStatus}>
                🩺 Blood Type: {user?.bloodType || 'Not specified'}
              </span>
              <span style={styles.nextAppointment}>
                📅 Next: {upcomingAppointments > 0 ? `${upcomingAppointments} upcoming` : 'No upcoming appointments'}
              </span>
            </div>
          </div>
          <div style={styles.quickActions}>
            <button
              style={{...styles.quickActionBtn, ...styles.emergencyBtn}}
              onClick={() => setShowEmergencyContactModal(true)}
            >
              🚨 Emergency Contact
            </button>
            <button
              style={{...styles.quickActionBtn, ...styles.bookingBtn}}
              onClick={() => setShowBookingModal(true)}
            >
              📅 Book Appointment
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
          <div style={styles.statIcon}>💊</div>
          <div>
            <div style={styles.statNumber}>{prescriptions.length}</div>
            <div style={styles.statLabel}>Active Prescriptions</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>✅</div>
          <div>
            <div style={styles.statNumber}>{appointments.filter(a => a.status === 'completed').length}</div>
            <div style={styles.statLabel}>Completed Visits</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>⏰</div>
          <div>
            <div style={styles.statNumber}>{upcomingAppointments}</div>
            <div style={styles.statLabel}>Upcoming Appointments</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🔔</div>
          <div>
            <div style={styles.statNumber}>{healthReminders.length}</div>
            <div style={styles.statLabel}>Health Reminders</div>
          </div>
        </div>
      </div>

      {/* Health Reminders Alert */}
      {healthReminders.length > 0 && (
        <div style={styles.healthAlert}>
          <div style={styles.alertIcon}>🔔</div>
          <div style={styles.alertContent}>
            <h3 style={styles.alertTitle}>Health Reminders</h3>
            <p style={styles.alertText}>You have {healthReminders.length} active health reminders. Check your prescriptions and upcoming appointments.</p>
          </div>
        </div>
      )}

      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'appointments' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('appointments')}
        >
          📋 My Appointments
        </button>
        <button
          style={{
            ...styles.tabButton,
            ...(selectedTab === 'prescriptions' && styles.activeTab),
          }}
          onClick={() => setSelectedTab('prescriptions')}
        >
          💊 My Prescriptions
        </button>
      </div>

      {selectedTab === 'appointments' && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>My Appointments</h2>
            <button
              style={styles.primaryButton}
              onClick={() => setShowBookingModal(true)}
            >
              + Book Appointment
            </button>
          </div>

          {appointments.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📅</div>
              <p>No appointments yet</p>
              <button
                style={styles.primaryButton}
                onClick={() => setShowBookingModal(true)}
              >
                Book Your First Appointment
              </button>
            </div>
          ) : (
            <div style={styles.grid}>
              {appointments.map(apt => {
                const statusColor = apt.status === 'completed' ? { bg: '#d1fae5', text: '#059669', border: '#10b981' } : apt.status === 'in-progress' ? { bg: '#fef3c7', text: '#d97706', border: '#f59e0b' } : apt.status === 'confirmed' ? { bg: '#e9d5ff', text: '#7c3aed', border: '#a855f7' } : { bg: '#dbeafe', text: '#0284c7', border: '#0ea5e9' };
                return (
                  <div key={apt.id} style={styles.appointmentCard}>
                    <div style={styles.cardHeader}>
                      <div>
                        <h3 style={styles.cardTitle}>{apt.doctorName}</h3>
                        <p style={{ margin: '4px 0', fontSize: '12px', color: '#6c757d' }}>Dr. {apt.doctorName}</p>
                      </div>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: statusColor.bg,
                        color: statusColor.text,
                        borderLeft: `4px solid ${statusColor.border}`,
                        padding: '8px 12px',
                      }}>
                        {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                      </span>
                    </div>
                    <div style={styles.cardContent}>
                      <p><strong>📝 Reason:</strong> {apt.reason}</p>
                      <p><strong>📅 Date:</strong> {new Date(apt.date).toLocaleDateString()}</p>
                      <p><strong>🕐 Time:</strong> {apt.time}</p>
                      <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>Booked: {new Date(apt.bookedAt).toLocaleString()}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedTab === 'prescriptions' && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>📋 My Prescriptions</h2>
          {prescriptions.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>💊</div>
              <p>No prescriptions yet</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {prescriptions.map(presc => (
                <div key={presc.id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <div>
                      <h3 style={styles.cardTitle}>{presc.doctorName}</h3>
                      <p style={{ margin: '4px 0', fontSize: '12px', color: '#6c757d' }}>Dr. {presc.doctorName}</p>
                    </div>
                    <span style={{...styles.badge, backgroundColor: '#fce7f3', color: '#be123c'}}>Rx</span>
                  </div>
                  <div style={styles.cardContent}>
                    <p><strong>Medicines:</strong></p>
                    <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                      {presc.medications.map((med, idx) => (
                        <li key={idx} style={{ fontSize: '13px', marginBottom: '4px' }}>{med}</li>
                      ))}
                    </ul>
                    <p><strong>Instructions:</strong> {presc.instructions}</p>
                    <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>{new Date(presc.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2>📅 Book an Appointment</h2>
              <button style={styles.closeBtn} onClick={() => setShowBookingModal(false)}>✕</button>
            </div>
            <form onSubmit={handleBookAppointment}>
              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>Select a Doctor:</label>
                <select
                  value={bookingForm.doctorId || ''}
                  onChange={e => setBookingForm({ ...bookingForm, doctorId: parseInt(e.target.value) })}
                  required
                  style={styles.formInput}
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.id}>
                      Dr. {doc.name} - {doc.specialty}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>📅 Preferred Date:</label>
                <input
                  type="date"
                  value={bookingForm.date || ''}
                  onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })}
                  required
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>🕐 Preferred Time:</label>
                <input
                  type="time"
                  value={bookingForm.time || ''}
                  onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })}
                  required
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>📝 Reason for Visit:</label>
                <textarea
                  value={bookingForm.reason || ''}
                  onChange={e => setBookingForm({ ...bookingForm, reason: e.target.value })}
                  required
                  style={styles.formTextarea}
                  placeholder="Describe your symptoms or reason for visit..."
                />
              </div>

              <div style={styles.modalActions}>
                <button type="submit" style={{...styles.primaryButton, flex: 1}}>Book Appointment</button>
                <button
                  type="button"
                  style={{...styles.primaryButton, ...styles.buttonCancel, flex: 1}}
                  onClick={() => {
                    setShowBookingModal(false);
                    setBookingForm({});
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Emergency Contact Modal */}
      {showEmergencyContactModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2>🚨 Emergency Contact</h2>
              <button style={styles.closeBtn} onClick={() => setShowEmergencyContactModal(false)}>✕</button>
            </div>
            <form onSubmit={handleUpdateEmergencyContact}>
              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>👤 Contact Name:</label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={emergencyContact.name || ''}
                  onChange={e => setEmergencyContact({ ...emergencyContact, name: e.target.value })}
                  required
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>📞 Phone Number:</label>
                <input
                  type="tel"
                  placeholder="Emergency contact phone"
                  value={emergencyContact.phone || ''}
                  onChange={e => setEmergencyContact({ ...emergencyContact, phone: e.target.value })}
                  required
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={{ fontWeight: '600', color: '#1a1a2e' }}>🔗 Relationship:</label>
                <select
                  value={emergencyContact.relationship || ''}
                  onChange={e => setEmergencyContact({ ...emergencyContact, relationship: e.target.value })}
                  required
                  style={styles.formInput}
                >
                  <option value="">Select relationship</option>
                  <option value="spouse">Spouse</option>
                  <option value="parent">Parent</option>
                  <option value="child">Child</option>
                  <option value="sibling">Sibling</option>
                  <option value="friend">Friend</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div style={styles.modalActions}>
                <button type="submit" style={{...styles.primaryButton, flex: 1}}>Update Contact</button>
                <button
                  type="button"
                  style={{...styles.primaryButton, ...styles.buttonCancel, flex: 1}}
                  onClick={() => {
                    setShowEmergencyContactModal(false);
                    setEmergencyContact({});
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
  )};

