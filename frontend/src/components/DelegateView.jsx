import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function DelegateView() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  const loadRequests = async () => {
    const { data } = await API.get('/requests');
    setRequests(data);
  };

  useEffect(() => { loadRequests(); }, []);

  const handleAction = async (id, status) => {
    setError('');
    try {
      await API.patch(`/requests/${id}/status`, { status });
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Action rejected: Delegation inactive or unauthorized');
    }
  };

  return (
    <div>
      <h3>Delegated Requests — Approval Action View</h3>
      {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}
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
