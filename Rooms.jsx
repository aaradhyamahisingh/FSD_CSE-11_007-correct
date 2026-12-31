import { useEffect, useState } from 'react';
import { FaBed, FaCheckCircle, FaKey, FaTools, FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import api, { errorText } from '../services/api';
import RoomForm from '../components/RoomForm.jsx';

const COLOR = { Available: 'success', Booked: 'primary', Maintenance: 'warning' };

export default function Rooms() {
  const [rooms, setRooms] = useState(null);   // filtered list for the table
  const [all, setAll] = useState([]);         // full list for the statistic cards
  const [filters, setFilters] = useState({ search: '', status: '', roomType: '' });
  const [form, setForm] = useState(null);     // null = closed, {} = add, room = edit
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (type, text) => { setToast({ type, text }); setTimeout(() => setToast(null), 3000); };
  const load = async () => {
    try {
      const [list, everything] = await Promise.all([api.get('/rooms', { params: filters }), api.get('/rooms')]);
      setRooms(list.data); setAll(everything.data);
    } catch (e) { setRooms([]); notify('danger', errorText(e)); }
  };
  useEffect(() => { load(); }, [filters]);

  const save = async (data) => {
    if (form._id) await api.put(`/rooms/${form._id}`, data); else await api.post('/rooms', data);
    notify('success', form._id ? 'Room updated' : 'Room added'); setForm(null); load();
  };
  const remove = async () => {
    try { await api.delete(`/rooms/${toDelete._id}`); notify('success', 'Room deleted'); load(); }
    catch (e) { notify('danger', errorText(e)); }
    setToDelete(null);
  };
  const count = (s) => all.filter((r) => r.status === s).length;
  const cards = [['Total rooms', all.length, FaBed], ['Available', count('Available'), FaCheckCircle], ['Booked', count('Booked'), FaKey], ['Maintenance', count('Maintenance'), FaTools]];
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <>
      {toast && <div className={`toast-box alert alert-${toast.type}`}>{toast.text}</div>}
      <div className="d-flex align-items-center mb-3">
        <div className="me-auto"><h3 className="mb-0">Room Management</h3><span className="text-secondary">Add, search and manage hotel rooms</span></div>
        <button className="btn btn-primary" onClick={() => setForm({})}><FaPlus /> Add room</button>
      </div>

      <div className="row g-3 mb-4">
        {cards.map(([label, n, Icon]) => (
          <div key={label} className="col-6 col-lg-3"><div className="stat"><Icon className="stat-icon" /><div>{label}</div><h2>{n}</h2></div></div>
        ))}
      </div>

      <div className="panel d-flex flex-wrap gap-2 mb-3">
        <div className="input-group w-auto flex-grow-1"><span className="input-group-text"><FaSearch /></span>
          <input className="form-control" placeholder="Search room number" value={filters.search} onChange={setF('search')} /></div>
        <select className="form-select w-auto" value={filters.status} onChange={setF('status')}>
          <option value="">All statuses</option>{Object.keys(COLOR).map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="form-select w-auto" value={filters.roomType} onChange={setF('roomType')}>
          <option value="">All types</option>{['Single', 'Double', 'Deluxe', 'Suite'].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {!rooms ? <div className="text-center p-5"><div className="spinner-border text-primary" /></div> : (
        <div className="table-responsive panel p-0">
          <table className="table table-hover mb-0 align-middle">
            <thead><tr><th>Room</th><th>Type</th><th>Capacity</th><th>Price / night</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r._id}>
                  <td className="fw-bold">{r.roomNumber}</td><td>{r.roomType}</td><td>{r.capacity} guests</td>
                  <td>₹{r.pricePerNight.toLocaleString('en-IN')}</td>
                  <td><span className={`badge rounded-pill text-bg-${COLOR[r.status]}`}>{r.status}</span></td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => setForm(r)}><FaEdit /> Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(r)}><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rooms.length && <div className="text-center text-secondary p-5"><FaBed size={36} /><p className="mt-2 mb-0">No rooms found</p></div>}
        </div>
      )}

      {form && <RoomForm room={form._id ? form : null} onSave={save} onClose={() => setForm(null)} />}
      {toDelete && (
        <div className="modal d-block overlay"><div className="modal-dialog modal-dialog-centered"><div className="modal-content p-4">
          <h5>Delete room {toDelete.roomNumber}?</h5><p className="text-secondary">This cannot be undone.</p>
          <div className="text-end"><button className="btn btn-light me-2" onClick={() => setToDelete(null)}>Cancel</button><button className="btn btn-danger" onClick={remove}>Delete</button></div>
        </div></div></div>
      )}
    </>
  );
}
