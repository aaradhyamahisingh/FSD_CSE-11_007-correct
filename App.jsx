import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import api from './services/api';
import config from './config';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Resource from './pages/Resource';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [toast, setToast] = useState(null);
  const notify = (text, type = 'success') => { setToast({ text, type }); setTimeout(() => setToast(null), 3000); };
  useEffect(() => { api.get('/auth/me').then(r => setUser(r.data)).catch(() => setUser(null)); }, []);
  useEffect(() => { document.documentElement.style.setProperty('--brand', config.color); }, []);

  if (user === undefined) return <div className="center"><div className="spinner-border" /></div>;
  const logout = async () => { await api.post('/auth/logout'); setUser(null); };
  return (
    <>
      {toast && <div role="status" className={`toastbox alert alert-${toast.type}`}>{toast.text}</div>}
      {!user ? <Login onLogin={setUser} /> : (
        <div className="shell">
          <aside>
            <h1>{config.name}</h1>
            <nav>
              <NavLink to="/" end>Dashboard</NavLink>
              {config.pages.map(p => <NavLink key={p.key} to={`/${p.key}`}>{p.title}</NavLink>)}
            </nav>
            <div className="who">{user.name} ({user.role === 'admin' ? 'Admin' : 'User'})
              <button className="btn btn-sm btn-outline-light mt-2 d-block" onClick={logout}>Log out</button>
            </div>
          </aside>
          <main>
            <Routes>
              <Route path="/" element={<Dashboard user={user} />} />
              {config.pages.map(p => <Route key={p.key} path={`/${p.key}`} element={<Resource key={p.key} page={p} user={user} notify={notify} />} />)}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      )}
    </>
  );
}
