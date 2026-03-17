import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/apiClient';

export default function AdminView() {
  const [clinicInfo, setClinicInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    loadAdmin();
  }, []);

  const loadAdmin = async () => {
    setLoading(true);
    setError(null);
    try {
      const [clinic, users] = await Promise.all([apiFetch('/admin/clinic'), apiFetch('/admin/users')]);
      setClinicInfo(clinic);
      setUsers(users);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role: 'user' }),
      });
      setName('');
      setEmail('');
      setPassword('');
      loadAdmin();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h2>Admin</h2>
      {loading && <p>Loading admin data...</p>}
      {error && <p className="error">{error}</p>}

      {clinicInfo && (
        <div className="card">
          <h3>Clinic</h3>
          <p>
            <strong>Name:</strong> {clinicInfo.name}
          </p>
          <p>
            <strong>Version:</strong> {clinicInfo.version}
          </p>
        </div>
      )}

      <div className="card">
        <h3>Users</h3>
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Create User</h3>
        <form className="form" onSubmit={handleCreateUser}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
          </label>
          <label>
            Password
            <input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" />
          </label>
          <button className="btn-primary" type="submit">
            Create
          </button>
        </form>
      </div>
    </div>
  );
}
