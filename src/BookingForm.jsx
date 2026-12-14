import {useEffect, useState} from 'react';

export default function BookingForm({selection, onSuccess}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({roomId: '', owner: 'Nam', title: '', date: new Date().toLocaleDateString('sv-SE'), startTime: '09:00', endTime: '10:00', ...selection});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    setLoading(true); setMessage('');
    fetch('/api/rooms').then((response) => {if (!response.ok) throw new Error(); return response.json();}).then((rooms) => {
      if (current) { setRooms(rooms); setForm((form) => ({...form, roomId: form.roomId || String(rooms[0]?.id || '')})); }
    }).catch(() => {if(current) setMessage('Không thể tải phòng. Vui lòng thử lại.');}).finally(() => {if(current) setLoading(false);});
    return () => {current = false;};
  }, [retry]);
  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});
  const submit = async (event) => {
    event.preventDefault(); setPending(true); setMessage('');
    try {
      const response = await fetch('/api/bookings', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(form)});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessage('Đã đặt phòng thành công. Bạn có thể xem trong Lịch của tôi.'); onSuccess();
    } catch (error) {setMessage(error.message || 'Không thể đặt phòng. Vui lòng thử lại.');}
    finally {setPending(false);}
  };
  if (loading) return <p role="status">Đang tải phòng…</p>;
  if (!rooms.length) return <div><p role="alert">{message || 'Chưa có phòng họp.'}</p><button onClick={() => setRetry((value) => value + 1)}>Thử lại</button></div>;
  return <form onSubmit={submit}>
    <label>Phòng <select required {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
    <label>Nội dung <input required {...field('title')} /></label>
    <label>Ngày <input required type="date" {...field('date')} /><small>{form.date.split('-').reverse().join('/')}</small></label>
    <div className="time-fields"><label>Từ <input required type="time" {...field('startTime')} /></label><label>Đến <input required type="time" {...field('endTime')} /></label></div>
    <button className="primary" disabled={pending}>{pending ? 'Đang đặt phòng…' : 'Đặt phòng'}</button>
    <p role="status">{message}</p>
  </form>;
}
