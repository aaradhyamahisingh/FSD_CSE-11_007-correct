import { useEffect, useState } from 'react';
import api, { errorText } from './api';

// one reusable table + form, used by every module
export default function Page({ title, url, columns, fields, canAdd, canEdit, search, actions }) {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');
  const load = () => api.get(url, { params: { search: q } }).then((r) => setRows(r.data)).catch((e) => setMsg(errorText(e)));
  useEffect(() => { load(); }, [q]);
  const run = async (promise) => {
    try { await promise; setMsg('Saved'); setForm(null); load(); } catch (e) { setMsg(errorText(e)); }
  };
  const save = (e) => { e.preventDefault(); run(form._id ? api.put(`${url}/${form._id}`, form) : api.post(url, form)); };
  const edit = (row) => setForm({ ...row, department: row.department?._id, manager: row.manager?._id, joiningDate: row.joiningDate?.slice(0, 10) });
  const heading = (c) => ({ employeeId: 'Employee ID', checkIn: 'Check in', checkOut: 'Check out' }[c] || c[0].toUpperCase() + c.slice(1));
  const colors = { Approved: 'success', Active: 'success', Present: 'success', Pending: 'warning', Rejected: 'danger', Inactive: 'secondary' };
  const show = (v, c) => colors[v] ? <span className={`badge text-bg-${colors[v]}`}>{v}</span> :
    ['from', 'to'].includes(c) ? new Date(v).toLocaleDateString('en-IN') : v?.name ?? (typeof v === 'string' && v.includes('T') ? new Date(v).toLocaleString('en-IN') : v ?? '-');

  return (
    <>
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <h4 className="me-auto">{title}</h4>
        {search && <input className="form-control w-auto" placeholder={search} value={q} onChange={(e) => setQ(e.target.value)} />}
        {canAdd && <button className="btn btn-primary" onClick={() => setForm({})}>Add</button>}
      </div>
      {msg && <div className="alert alert-info py-2" role="status">{msg}</div>}
      {form && (
        <form onSubmit={save} className="row g-2 mb-3 mx-0">
          {fields.filter((f) => !(form._id && f.newOnly)).map(({ name, label, type = 'text', options, optional }) => (
            <label key={name} className="col-md-4">{label}
              {options ? (
                <select className="form-select" required={!optional} value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value || null })}>
                  <option value="">Select</option>
                  {options.map((o) => <option key={o._id || o} value={o._id || o}>{o.name || o}</option>)}
                </select>
              ) : (
                <input className="form-control" type={type} required={!optional} value={form[name] ?? ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
              )}
            </label>
          ))}
          <div><button className="btn btn-primary me-2">Save</button><button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}
      {!rows ? <div className="spinner-border" /> : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead><tr>{columns.map((c) => <th key={c}>{heading(c)}</th>)}<th></th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  {columns.map((c) => <td key={c}>{show(row[c], c)}</td>)}
                  <td className="text-nowrap">
                    {canEdit && <>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => edit(row)}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => confirm('Delete this record?') && run(api.delete(`${url}/${row._id}`))}>Delete</button>
                    </>}
                    {actions?.(row, run)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="p-3 mb-0">No records yet.</p>}
        </div>
      )}
    </>
  );
}