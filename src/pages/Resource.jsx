import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from '../services/api';
import Modal from '../components/Modal';
import RecordForm from '../components/RecordForm';

const show = (row, c) => {
  let v = c.key.split('.').reduce((o, k) => o?.[k], row);
  if (c.type === 'date') v = v?.slice(0, 10);
  return v ?? '-';
};

export default function Resource({ page, user, notify }) {
  const admin = user.role === 'admin';
  const can = rule => rule === 'any' || (rule === 'admin' && admin);
  const [data, setData] = useState(null);
  const [query, setQuery] = useState({ q: '', filter: '', page: 1 });
  const [editing, setEditing] = useState(null); // {} = new record
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => api.get(`/${page.key}`, { params: query })
    .then(r => setData(r.data)).catch(e => notify(errorText(e), 'danger')), [page.key, query]);
  useEffect(() => { load(); }, [load]);

  const run = async (request, message) => {
    try { await request(); notify(message); setEditing(null); setDeleting(null); load(); }
    catch (e) { notify(errorText(e), 'danger'); }
  };
  // Download every matching record as a CSV file
  const exportCsv = async () => {
    try {
      const { data: all } = await api.get(`/${page.key}`, { params: { ...query, page: 1, limit: 1000 } });
      const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
      const rows = [page.columns.map(c => c.label), ...all.items.map(i => page.columns.map(c => show(i, c)))];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
      a.download = `${page.key}.csv`; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { notify(errorText(e), 'danger'); }
  };
  const actions = can(page.update) || can(page.remove) || (page.action && can(page.action.who));
  return (
    <>
      <div className="head"><h2>{page.title}</h2>
        <button className="btn btn-outline-secondary ms-auto" onClick={exportCsv}>Export CSV</button>
        {can(page.create) && <button className="btn btn-brand" onClick={() => setEditing({})}>{page.addLabel}</button>}
      </div>
      <div className="head">
        <input className="form-control" placeholder="Search" aria-label="Search" value={query.q}
          onChange={e => setQuery({ ...query, q: e.target.value, page: 1 })} />
        {page.filter && <select className="form-select" aria-label="Filter" value={query.filter}
          onChange={e => setQuery({ ...query, filter: e.target.value, page: 1 })}>
          <option value="">All</option>{page.filter.map(o => <option key={o}>{o}</option>)}</select>}
      </div>
      <div className="panel table-responsive">
        {!data ? <div className="spinner-border" /> : data.items.length === 0 ? <p className="m-0">No records found.</p> : (
          <table className="table align-middle m-0">
            <thead><tr>{page.columns.map(c => <th key={c.key}>{c.label}</th>)}{actions && <th>Actions</th>}</tr></thead>
            <tbody>{data.items.map(row => (
              <tr key={row._id}>
                {page.columns.map(c => <td key={c.key}>{show(row, c)}</td>)}
                {actions && <td className="text-nowrap">
                  {page.action && can(page.action.who) && row.status !== page.action.doneWhen &&
                    <button className="btn btn-sm btn-brand me-1" onClick={() => run(() => api.post(`/${page.key}/${row._id}/action`), 'Updated')}>{page.action.label}</button>}
                  {can(page.update) && <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setEditing(row)}>Edit</button>}
                  {can(page.remove) && <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(row)}>Delete</button>}
                </td>}
              </tr>))}</tbody>
          </table>)}
      </div>
      {data && <div className="head">
        <button className="btn btn-sm btn-outline-secondary" disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
        <span>Page {query.page} of {data.pages} ({data.total} records)</span>
        <button className="btn btn-sm btn-outline-secondary" disabled={query.page >= data.pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
      </div>}
      {editing && <Modal title={editing._id ? 'Edit record' : page.addLabel} onClose={() => setEditing(null)}>
        <RecordForm fields={page.fields.filter(f => !f.adminOnly || admin)} initial={editing} notify={notify}
          onSave={values => run(() => editing._id ? api.put(`/${page.key}/${editing._id}`, values) : api.post(`/${page.key}`, values), 'Saved')} />
      </Modal>}
      {deleting && <Modal title="Delete this record?" onClose={() => setDeleting(null)}>
        <p>This cannot be undone.</p>
        <button className="btn btn-danger" onClick={() => run(() => api.delete(`/${page.key}/${deleting._id}`), 'Deleted')}>Delete</button>
      </Modal>}
    </>);
}
