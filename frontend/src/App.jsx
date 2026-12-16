import { useState } from 'react';
import AuthPage from './components/AuthPage';
import RequesterView from './components/RequesterView';
import ManagerView from './components/ManagerView';
import DelegateView from './components/DelegateView';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return <AuthPage onLoginSuccess={setUser} />;
  }

  return (
    <div style={{ maxWidth: 850, margin: '30px auto', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ccc', paddingBottom: 10, marginBottom: 20 }}>
        <div>
          <strong>Smart Approval System</strong> | Logged in as: <strong>{user.name}</strong> ({user.role})
        </div>
        <button onClick={handleLogout}>Logout</button>
      </header>

      {user.role === 'REQUESTER' && <RequesterView />}
      {user.role === 'MANAGER' && <ManagerView />}
      {user.role === 'DELEGATE' && <DelegateView />}
    </div>
  );
}
