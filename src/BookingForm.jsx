import {useEffect, useState} from 'react';

export default function BookingForm({selection, onSuccess}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({roomId: '', owner: 'Nam', title: '', date: new Date().toLocaleDateString('sv-SE'), startTime: '09:00', endTime: '10:00', ...selection});
  const [dateText, setDateText] = useState(() => (selection?.date || new Date().toLocaleDateString('sv-SE')).split('-').reverse().join('/'));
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
    event.preventDefault();
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateText);
    const isoDate = match ? `${match[3]}-${match[2]}-${match[1]}` : '';
    const parsedDate = new Date(`${isoDate}T00:00:00Z`);
    if (!form.roomId) {setMessage('Vui lòng chọn phòng.'); return;}
    if (!form.title.trim()) {setMessage('Vui lòng nhập nội dung cuộc họp.'); return;}
    if (!match || Number(match[3]) < 1 || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== isoDate) {setMessage('Vui lòng nhập ngày hợp lệ theo định dạng dd/mm/yyyy.'); return;}
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.endTime)) {setMessage('Vui lòng nhập giờ theo định dạng HH:mm (24 giờ).'); return;}
    if (form.endTime <= form.startTime) {setMessage('Giờ kết thúc phải sau giờ bắt đầu.'); return;}
    setPending(true); setMessage('');
    try {
      const response = await fetch('/api/bookings', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...form, title: form.title.trim(), date: isoDate})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessage('Đã đặt phòng thành công. Bạn có thể xem trong Lịch của tôi.'); onSuccess();
    } catch (error) {setMessage(error.message || 'Không thể đặt phòng. Vui lòng thử lại.');}
    finally {setPending(false);}
  };
  if (loading) return <p role="status">Đang tải phòng…</p>;
  if (!rooms.length) return <div><p role="alert">{message || 'Chưa có phòng họp.'}</p><button onClick={() => setRetry((value) => value + 1)}>Thử lại</button></div>;
  return <form noValidate onSubmit={submit}>
    <label>Phòng <select required {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
    <label>Nội dung <input required {...field('title')} /></label>
    <label>Ngày <input required type="text" inputMode="numeric" placeholder="dd/mm/yyyy" value={dateText} onChange={(event) => setDateText(event.target.value)} /></label>
    <div className="time-fields"><label>Từ <input required type="text" inputMode="numeric" placeholder="HH:mm" {...field('startTime')} /></label><label>Đến <input required type="text" inputMode="numeric" placeholder="HH:mm" {...field('endTime')} /></label></div>
    <button className="primary" disabled={pending}>{pending ? 'Đang đặt phòng…' : 'Đặt phòng'}</button>
    <p role="status">{message}</p>
  </form>;
}
