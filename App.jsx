import { FaHotel } from 'react-icons/fa';
import Rooms from './pages/Rooms.jsx';

export default function App() {
  return (
    <>
      <nav className="topbar"><FaHotel /> <b>Grand Stay</b><span className="ms-2 opacity-75">Hotel Booking Management</span></nav>
      <main className="container py-4"><Rooms /></main>
    </>
  );
}
