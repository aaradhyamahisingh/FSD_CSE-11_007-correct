import { useState } from 'react';
import api, { errorText } from '../services/api';
import config from '../config';

export default function Login({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { onLogin((await api.post(`/auth/${signup ? 'register' : 'login'}`, form)).data); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  };
  const input = (key, label, type = 'text') => (
    <label className="d-block mb-3">{label}
      <input className="form-control" type={type} required minLength={key === 'password' ? 6 : undefined}
        value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </label>);
  return (
    <div className="landing">
      <section><h1>{config.name}</h1><p>{config.tagline}</p></section>
      <form onSubmit={submit}>
        <h2>{signup ? 'Create account' : 'Log in'}</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        {signup && input('name', 'Name')}
        {input('email', 'Email', 'email')}
        {input('password', 'Password', 'password')}
        <button className="btn btn-brand w-100" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</button>
        <button type="button" className="btn btn-link px-0 mt-2" onClick={() => setSignup(!signup)}>
          {signup ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </div>);
}
