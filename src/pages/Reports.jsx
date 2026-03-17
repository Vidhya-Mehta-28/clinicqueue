import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/apiClient';

export default function ReportsView() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointmentId, setAppointmentId] = useState('');
  const [summary, setSummary] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/reports/my');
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
      await apiFetch(`/reports/${appointmentId}`, {
        method: 'POST',
        body: JSON.stringify({ summary }),
      });
      setAppointmentId('');
      setSummary('');
      fetchReports();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Reports</h2>
      {loading && <p>Loading reports...</p>}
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
          Summary
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Symptoms and notes"
            required
          />
        </label>
        <button className="btn-primary" type="submit">
          Add Report
        </button>
      </form>

      {items.length === 0 && !loading ? (
        <p>No reports yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Appointment</th>
              <th>Summary</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.appointmentId}</td>
                <td>{item.summary}</td>
                <td>{new Date(item.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
