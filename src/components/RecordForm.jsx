import { useEffect, useState } from 'react';
import api, { errorText } from '../services/api';

export default function RecordForm({ fields, initial, onSave, notify }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(f => {
    let v = initial[f.key]?._id ?? initial[f.key] ?? f.default ?? '';
    if (f.type === 'date' && v) v = v.slice(0, 10);
    return [f.key, v];
  })));
  const [refs, setRefs] = useState({});
  // Load dropdown choices that come from another collection
  useEffect(() => {
    fields.filter(f => f.ref).forEach(f => api.get(`/${f.ref}`, { params: { limit: 1000 } })
      .then(r => setRefs(old => ({ ...old, [f.key]: r.data.items })))
      .catch(e => notify(errorText(e), 'danger')));
  }, []);
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(values); }}>
      {fields.map(f => {
        const props = { className: 'form-control', required: !f.optional, value: values[f.key], onChange: e => setValues({ ...values, [f.key]: e.target.value }) };
        return (
          <label key={f.key} className="d-block mb-3">{f.label}
            {f.options || f.ref ? (
              <select {...props} className="form-select">
                <option value="">Choose…</option>
                {f.options?.map(o => <option key={o}>{o}</option>)}
                {refs[f.key]?.map(i => <option key={i._id} value={i._id}>{i.title}</option>)}
              </select>
            ) : f.type === 'textarea' ? <textarea {...props} rows="3" />
              : <input {...props} type={f.type || 'text'} min={f.type === 'number' ? f.min ?? 0 : undefined} />}
          </label>);
      })}
      <button className="btn btn-brand">Save</button>
    </form>);
}
