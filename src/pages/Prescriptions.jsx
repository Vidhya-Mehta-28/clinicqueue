import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/apiClient';

export default function PrescriptionsView() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointmentId, setAppointmentId] = useState('');
  const [medications, setMedications] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/prescriptions/my');
      setItems(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch(`/prescriptions/${appointmentId}`, {
        method: 'POST',
        body: JSON.stringify({
          medications: medications
            .split(',')
            .map((m) => m.trim())
            .filter(Boolean)
            .map((name) => ({ name, dose: '' })),
          notes,
        }),
      });
      setAppointmentId('');
      setMedications('');
      setNotes('');
      fetchPrescriptions();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Prescriptions</h2>
      {loading && <p>Loading prescriptions...</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Appointment ID
          <input
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            placeholder="1"
            required
          />
        </label>
        <label>
          Medications (comma-separated)
          <input
            value={medications}
            onChange={(e) => setMedications(e.target.value)}
            placeholder="Aspirin, Paracetamol"
            required
          />
        </label>
        <label>
          Notes
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Take after food" />
        </label>
        <button className="btn-primary" type="submit">
          Add Prescription
        </button>
      </form>

      {items.length === 0 && !loading ? (
        <p>No prescriptions yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Appointment</th>
              <th>Medications</th>
              <th>Notes</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.appointmentId}</td>
                <td>{item.medications.map((m) => m.name).join(', ')}</td>
                <td>{item.notes}</td>
                <td>{new Date(item.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
