import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function RequesterView() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requests, setRequests] = useState([]);

  const fetchMyRequests = async () => {
    const { data } = await API.get('/requests/my');
    setRequests(data);
  };

  useEffect(() => { fetchMyRequests(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await API.post('/requests', { title, description });
    setTitle('');
    setDescription('');
    fetchMyRequests();
  };

  return (
    <div>
      <h3>Create Approval Request</h3>
      <form onSubmit={handleCreate} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input placeholder="Details" value={description} onChange={(e) => setDescription(e.target.value)} required />
        <button type="submit">Submit Request</button>
      </form>

      <h3>My Requests</h3>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>Title</th><th>Details</th><th>Status</th></tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r._id}>
              <td>{r.title}</td>
              <td>{r.description}</td>
              <td><strong>{r.status}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
