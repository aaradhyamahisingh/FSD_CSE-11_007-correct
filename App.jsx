import { useEffect, useState } from 'react';
import { NavLink, Routes, Route, Navigate } from 'react-router-dom';
import api, { errorText } from './api';
import Page from './Page.jsx';

function Login({ onDone }) {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(isNew ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', data.token);
      onDone();
    } catch (err) { setError(errorText(err)); }
  };
  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="logo">HR</div>
        <h3>{isNew ? 'Create your account' : 'Welcome back'}</h3>
        <p className="text-secondary">{isNew ? 'Register as an employee' : 'Sign in to your HRMS account'}</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {isNew && <label>Full name<input className="form-control" name="name" required /></label>}
        <label>Email ID<input className="form-control" name="email" type="email" placeholder="you@company.com" required /></label>
        <label>Password<input className="form-control" name="password" type={show ? 'text' : 'password'} minLength="6" required /></label>
        <label className="check"><input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password</label>
        <button className="btn btn-primary btn-lg w-100">{isNew ? 'Register' : 'Sign in'}</button>
        <button type="button" className="btn btn-link w-100" onClick={() => { setNew(!isNew); setError(''); }}>
          {isNew ? 'I have an account' : 'New here? Register'}
        </button>
      </form>
    </div>
  );
}

function Dashboard({ role, name, depts }) {
  const [stats, setStats] = useState({});
  const [msg, setMsg] = useState('');
  const load = () => api.get('/dashboard').then((r) => setStats(r.data)).catch((e) => setMsg(errorText(e)));
  useEffect(() => { load(); }, []);
  const mark = async (kind) => {
    try { await api.post('/attendance/' + kind); setMsg(kind === 'checkin' ? 'Checked in' : 'Checked out'); load(); }
    catch (e) { setMsg(errorText(e)); }
  };
  return (
    <>
      <div className="hero d-flex flex-wrap gap-3 align-items-center">
        <div className="me-auto">
          <h3 className="mb-1">Welcome, {name}</h3>
          <div>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <button className="btn btn-light" onClick={() => mark('checkin')}>Check in</button>
        <button className="btn btn-outline-light" onClick={() => mark('checkout')}>Check out</button>
      </div>
      {msg && <div className="alert alert-info mt-2">{msg}</div>}
      <div className="row g-3 mt-1">
        {Object.entries(stats).map(([k, v]) => <div key={k} className="col-6 col-lg-3"><div className="stat">{k}<h3>{v}</h3></div></div>)}
      </div>
      {role === 'admin' && depts.length > 0 && (
        <div className="card-box mt-3">
          <h5>Employees by department</h5>
          {depts.map((d) => (
            <div key={d._id} className="mt-3">
              {d.name}: {d.employees}
              <div className="bar" style={{ width: (100 * d.employees) / Math.max(1, ...depts.map((x) => x.employees)) + '%' }} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [depts, setDepts] = useState([]);
  const [emps, setEmps] = useState([]);
  const load = async () => {
    try {
      setUser((await api.get('/auth/me')).data);
      setDepts((await api.get('/departments')).data);
      setEmps((await api.get('/employees')).data);
    } catch { setUser(null); }
  };
  useEffect(() => { load(); }, []);
  if (user === undefined) return <div className="spinner-border m-5" />;
  if (!user) return <Login onDone={load} />;
  const admin = user.role === 'admin';
  const links = [['/', 'Dashboard'], ['/employees', user.role === 'employee' ? 'My profile' : 'Employees'], admin && ['/departments', 'Departments'], ['/attendance', 'Attendance'], ['/leaves', 'Leaves'], ['/payroll', 'Payroll']].filter(Boolean);

  const empFields = [
    { name: 'name', label: 'Name' }, { name: 'email', label: 'Email', type: 'email', newOnly: true },
    { name: 'password', label: 'Password', type: 'password', newOnly: true },
    { name: 'role', label: 'Role', options: ['employee', 'manager', 'admin'], newOnly: true },
    { name: 'employeeId', label: 'Employee ID' }, { name: 'phone', label: 'Phone', optional: true },
    { name: 'department', label: 'Department', options: depts }, { name: 'designation', label: 'Designation' },
    { name: 'joiningDate', label: 'Joining date', type: 'date' }, { name: 'salary', label: 'Basic salary', type: 'number' },
    { name: 'status', label: 'Status', options: ['Active', 'Inactive'] }
  ];
  const decide = (row, run) => user.role !== 'employee' && row.status === 'Pending' && row.employee?._id !== user.employee?._id &&
    ['Approved', 'Rejected'].map((s) => <button key={s} className="btn btn-sm btn-outline-primary me-1" onClick={() => run(api.put(`/leaves/${row._id}/status`, { status: s }))}>{s === 'Approved' ? 'Approve' : 'Reject'}</button>);

  return (
    <div className="d-md-flex min-vh-100">
      <nav className="side p-3">
        <h5 className="text-white">HRMS</h5>
        {links.map(([to, text]) => <NavLink key={to} to={to} end>{text}</NavLink>)}
        <button className="btn btn-sm btn-light mt-3" onClick={() => { localStorage.clear(); setUser(null); }}>Log out</button>
      </nav>
      <main className="flex-grow-1 p-3">
        <Routes>
          <Route path="/" element={<Dashboard role={user.role} name={user.employee?.name || user.email} depts={depts} />} />
          <Route path="/employees" element={<Page key="e" title="Employees" url="/employees" search="Search name, ID or status" canAdd={admin} canEdit={admin} fields={empFields} columns={['employeeId', 'name', 'email', 'phone', 'department', 'designation', 'status']} />} />
          {admin && <Route path="/departments" element={<Page key="d" title="Departments" url="/departments" canAdd canEdit columns={['name', 'description', 'manager', 'employees']} fields={[{ name: 'name', label: 'Name' }, { name: 'description', label: 'Description', optional: true }, { name: 'manager', label: 'Manager', options: emps, optional: true }]} />} />}
          <Route path="/attendance" element={<Page key="a" title="Attendance" url="/attendance" search="Month (2026-12) or date" columns={['employee', 'date', 'checkIn', 'checkOut', 'hours', 'status']} />} />
          <Route path="/leaves" element={<Page key="l" title="Leaves" url="/leaves" canAdd actions={decide} columns={['employee', 'type', 'from', 'to', 'days', 'reason', 'status']} fields={[{ name: 'type', label: 'Leave type', options: ['Casual', 'Sick', 'Earned'] }, { name: 'from', label: 'From', type: 'date' }, { name: 'to', label: 'To', type: 'date' }, { name: 'reason', label: 'Reason' }]} />} />
          <Route path="/payroll" element={<Page key="p" title="Payroll" url="/payroll" canAdd={admin} columns={['employee', 'month', 'basic', 'allowances', 'deductions', 'net']} fields={[{ name: 'employee', label: 'Employee', options: emps }, { name: 'month', label: 'Month', type: 'month' }, { name: 'allowances', label: 'Allowances', type: 'number' }, { name: 'deductions', label: 'Deductions', type: 'number' }]} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}