import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const date = url.searchParams.get('date');
    const mine = url.searchParams.get('owner') === 'Nam';
    const conditions = [];
    const parameters = [];
    if (date) { conditions.push('b.date = ?'); parameters.push(date); }
    if (mine) { conditions.push('b.owner = ?'); parameters.push('Nam'); }
    return send(response, 200, db.prepare(`SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id ${conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''} ORDER BY b.date, b.start_time, b.id`).all(...parameters));
  }
  const cancellation = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancellation) {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND owner = ?').get(cancellation[1], 'Nam');
    if (!booking) return send(response, 404, {error: 'Không tìm thấy lịch của bạn'});
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
    return send(response, 200, {ok: true});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let payload;
    try { payload = JSON.parse(raw); } catch { return send(response, 400, {error: 'Thông tin chưa hợp lệ'}); }
    const {roomId, title, date, startTime, endTime} = payload;
    const owner = 'Nam';
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    if (!db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)) return send(response, 400, {error: 'Phòng không tồn tại'});
    const clash = db
      .prepare("SELECT id FROM bookings WHERE status = 'active' AND room_id = ? AND date = ? AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(Number(process.env.PORT || 5191), () => console.log(`API: http://localhost:${process.env.PORT || 5191}`));
