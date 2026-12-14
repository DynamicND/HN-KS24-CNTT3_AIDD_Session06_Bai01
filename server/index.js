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
    const owner = url.searchParams.get('owner');
    if (!owner) return send(response, 400, {error: 'Thiếu người đặt'});
    return send(response, 200, db.prepare('SELECT bookings.*, rooms.name AS room_name FROM bookings JOIN rooms ON rooms.id = bookings.room_id WHERE owner = ? ORDER BY date, start_time').all(owner));
  }
  const match = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (request.method === 'DELETE' && match) {
    const owner = url.searchParams.get('owner');
    if (!owner) return send(response, 400, {error: 'Thiếu người đặt'});
    const result = db.prepare('DELETE FROM bookings WHERE id = ? AND owner = ?').run(match[1], owner);
    return result.changes ? send(response, 200, {ok: true}) : send(response, 404, {error: 'Không tìm thấy lịch của bạn'});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let data;
    try { data = JSON.parse(raw); } catch { return send(response, 400, {error: 'Dữ liệu chưa hợp lệ'}); }
    const {roomId, owner, title, date, startTime, endTime} = data || {};
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    if (!db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)) return send(response, 400, {error: 'Phòng không tồn tại'});
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
