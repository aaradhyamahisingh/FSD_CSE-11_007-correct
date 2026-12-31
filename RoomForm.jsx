import { useState } from 'react';
import { errorText } from '../services/api';

// Add / edit form shown in a popup
export default function RoomForm({ room, onSave, onClose }) {
  const [form, setForm] = useState(room || { roomNumber: '', roomType: 'Single', capacity: 1, status: 'Available', pricePerNight: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await onSave(form); } catch (err) { setError(errorText(err)); setBusy(false); }
  };
  return (
    <div className="modal d-block overlay">
      <div className="modal-dialog modal-dialog-centered">
        <form className="modal-content" onSubmit={submit}>
          <div className="modal-header"><h5 className="mb-0">{room ? 'Edit room' : 'Add room'}</h5></div>
          <div className="modal-body row g-3">
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <label className="col-6">Room number<input className="form-control" required value={form.roomNumber} onChange={set('roomNumber')} /></label>
            <label className="col-6">Room type
              <select className="form-select" value={form.roomType} onChange={set('roomType')}>
                {['Single', 'Double', 'Deluxe', 'Suite'].map((t) => <option key={t}>{t}</option>)}
              </select></label>
            <label className="col-6">Capacity<input className="form-control" type="number" min="1" max="10" required value={form.capacity} onChange={set('capacity')} /></label>
            <label className="col-6">Price per night (₹)<input className="form-control" type="number" min="0" required value={form.pricePerNight} onChange={set('pricePerNight')} /></label>
            <label className="col-12">Status
              <select className="form-select" value={form.status} onChange={set('status')}>
                {['Available', 'Booked', 'Maintenance'].map((t) => <option key={t}>{t}</option>)}
              </select></label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save room'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
