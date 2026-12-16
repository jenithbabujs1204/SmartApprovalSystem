import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function ManagerView() {
  const [requests, setRequests] = useState([]);
  const [delegates, setDelegates] = useState([]);
  const [delegateId, setDelegateId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [endDate, setEndDate] = useState('');
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const [reqRes, delRes] = await Promise.all([
      API.get('/requests'),
      API.get('/users/delegates'),
    ]);
    setRequests(reqRes.data);
    setDelegates(delRes.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleDelegate = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await API.post('/delegations', { delegateId, isActive, endDate: endDate || null });
      setMsg('Delegation updated successfully!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update delegation');
    }
  };

  const handleAction = async (id, status) => {
    await API.patch(`/requests/${id}/status`, { status });
    loadData();
  };

  return (
    <div>
      <h3>Delegation Management</h3>
      {msg && <p style={{ color: 'green' }}>{msg}</p>}
      <form onSubmit={handleDelegate} style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center' }}>
        <select value={delegateId} onChange={(e) => setDelegateId(e.target.value)} required>
          <option value="">Select Delegate</option>
          {delegates.map((d) => (
            <option key={d._id} value={d._id}>{d.name} ({d.email})</option>
          ))}
        </select>
        <label>
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          Active
        </label>
        <input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <button type="submit">Save Delegation</button>
      </form>

      <h3>Pending & All Requests</h3>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>Title</th><th>Details</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r._id}>
              <td>{r.title}</td>
              <td>{r.description}</td>
              <td><strong>{r.status}</strong></td>
              <td>
                {r.status === 'PENDING' && (
                  <>
                    <button onClick={() => handleAction(r._id, 'APPROVED')}>Approve</button>{' '}
                    <button onClick={() => handleAction(r._id, 'REJECTED')}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
