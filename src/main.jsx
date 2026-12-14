import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import './styles.css';

const today = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; };
const displayDate = (date) => date.split('-').reverse().join('/');
async function get(path) { const response = await fetch(path); if (!response.ok) throw new Error('Không thể tải dữ liệu. Vui lòng thử lại.'); return response.json(); }

function App() {
  const [page, setPage] = useState('booking');
  const [date, setDate] = useState(today);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);
  const [selection, setSelection] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  useEffect(() => {
    let current = true;
    setLoading(true); setError(''); setBookings([]);
    Promise.all([get('/api/rooms'), get(page === 'mine' ? '/api/bookings?owner=Nam' : `/api/bookings?date=${date}`)])
      .then(([nextRooms, nextBookings]) => { if (current) { setRooms(nextRooms); setBookings(nextBookings); } })
      .catch((error) => { if (current) setError(error.message); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [page, date, revision]);
  async function cancel(booking) {
    if (!window.confirm(`Bạn có chắc muốn hủy lịch “${booking.title}” ngày ${displayDate(booking.date)}?`)) return;
    setCancelling(booking.id); setNotice('');
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {method: 'PATCH'});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setNotice('Đã hủy lịch thành công.'); setRevision((value) => value + 1);
    } catch (error) { setNotice(error.message || 'Không thể hủy lịch. Vui lòng thử lại.'); }
    finally { setCancelling(null); }
  }
  return <><header><span className="brand">Đặt phòng họp</span><nav aria-label="Điều hướng chính">{[['booking','Đặt phòng'],['rooms','Phòng họp'],['mine','Lịch của tôi']].map(([key,label]) => <button key={key} className={page === key ? 'selected' : ''} aria-current={page === key ? 'page' : undefined} onClick={() => {setPage(key); setNotice('');}}>{label}</button>)}</nav></header>
    <main><h1>{page === 'rooms' ? 'Phòng họp' : page === 'mine' ? 'Lịch của tôi' : 'Đặt phòng họp'}</h1>
    {page === 'booking' ? <BookingForm selection={selection} onSuccess={() => setRevision((value) => value + 1)} /> : <>
      {page === 'rooms' && <label className="date-picker">Ngày: <input aria-label="Ngày xem lịch phòng" type="date" value={date} onChange={(event) => {if(event.target.value) setDate(event.target.value);}} /><span>{displayDate(date)}</span></label>}
      {notice && <p role="status">{notice}</p>}
      {loading ? <p role="status">Đang tải dữ liệu…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => setRevision((value) => value + 1)}>Thử lại</button></div> : <div className="cards">
        {page === 'rooms' ? rooms.length ? rooms.map((room) => { const schedules = bookings.filter((booking) => booking.room_id === room.id && booking.status !== 'cancelled'); return <article key={room.id}><h2>{room.name}</h2><p>Sức chứa: {room.capacity} người</p>{schedules.length ? schedules.map((booking) => <p key={booking.id}>{booking.start_time}–{booking.end_time} đã đặt</p>) : <p>Còn trống cả ngày</p>}<button className="primary" onClick={() => {setSelection({roomId: String(room.id), date}); setPage('booking');}}>Đặt phòng này</button></article>; }) : <p>Chưa có phòng họp.</p> : bookings.length ? bookings.map((booking) => <article key={booking.id}><h2>{booking.title}</h2><p>{booking.room_name}</p><p>{displayDate(booking.date)} · {booking.start_time}–{booking.end_time}</p><span className={`badge ${booking.status === 'cancelled' ? 'cancelled' : ''}`}>{booking.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}</span>{booking.status !== 'cancelled' && <button className="cancel" disabled={cancelling !== null} onClick={() => cancel(booking)}>{cancelling === booking.id ? 'Đang hủy…' : 'Hủy lịch'}</button>}</article>) : <p>Bạn chưa có lịch đặt phòng.</p>}
      </div>}
    </>}
    </main></>;
}
createRoot(document.getElementById('root')).render(<App />);
