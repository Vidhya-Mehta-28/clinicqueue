import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/apiClient';

export default function QueueView() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/queue');
      setQueue(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const updateStatus = async (item, status) => {
    try {
      await apiFetch(`/queue/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      fetchQueue();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Queue</h2>
      {loading && <p>Loading queue...</p>}
      {error && <p className="error">{error}</p>}
      {queue.length === 0 && !loading && <p>The queue is empty.</p>}
      {queue.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Appointment</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.appointmentId}</td>
                <td>{item.status}</td>
                <td>{new Date(item.createdAt).toLocaleString()}</td>
                <td>
                  <button onClick={() => updateStatus(item, 'active')} className="btn-small">
                    Active
                  </button>
                  <button onClick={() => updateStatus(item, 'done')} className="btn-small">
                    Done
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
