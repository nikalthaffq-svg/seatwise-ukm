
const { getStore } = require('@netlify/blobs');

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
};

async function readBookings(store){
  const raw = await store.get('bookings.json');
  if(!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}
async function writeBookings(store, bookings){
  await store.set('bookings.json', JSON.stringify(bookings));
}
function metrics(bookings){
  const active = bookings.filter(b => b.status === 'confirmed' || b.status === 'checked-in');
  const checked = bookings.filter(b => b.status === 'checked-in');
  const cancelled = bookings.filter(b => b.status === 'cancelled');
  const today = new Date().toISOString().slice(0,10);
  return {
    total: bookings.length,
    today: bookings.filter(b => b.date === today).length,
    active: active.length,
    checkedIn: checked.length,
    cancelled: cancelled.length,
    utilization: Math.min(100, Math.round((active.length / 50) * 100))
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  const store = getStore('seatwise-bookings');
  const action = event.queryStringParameters?.action || 'list';

  try {
    const bookings = await readBookings(store);

    if (event.httpMethod === 'GET' && action === 'list') {
      return { statusCode: 200, headers, body: JSON.stringify({ bookings, metrics: metrics(bookings) }) };
    }

    if (event.httpMethod === 'POST' && action === 'create') {
      const body = JSON.parse(event.body || '{}');
      const required = ['studentName','studentEmail','library','zone','date','time'];
      for (const key of required) {
        if (!body[key]) return { statusCode: 400, headers, body: JSON.stringify({ error: `${key} is required` }) };
      }
      const booking = {
        id: body.id || `SW-${Date.now()}`,
        studentName: body.studentName,
        studentEmail: body.studentEmail,
        library: body.library,
        zone: body.zone,
        date: body.date,
        time: body.time,
        seatType: body.seatType || 'Individual Seat',
        people: Number(body.people || 1),
        notes: body.notes || '',
        status: body.status || 'confirmed',
        checkInCode: body.checkInCode || `SW${Math.random().toString(36).slice(2,6).toUpperCase()}`,
        createdAt: body.createdAt || new Date().toISOString()
      };
      bookings.push(booking);
      await writeBookings(store, bookings);
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, booking }) };
    }

    if (event.httpMethod === 'POST' && action === 'status') {
      const body = JSON.parse(event.body || '{}');
      const booking = bookings.find(b => b.id === body.id);
      if (!booking) return { statusCode: 404, headers, body: JSON.stringify({ error: 'Booking not found' }) };
      booking.status = body.status || booking.status;
      booking.updatedAt = new Date().toISOString();
      await writeBookings(store, bookings);
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, booking }) };
    }

    if (event.httpMethod === 'POST' && action === 'reset') {
      await writeBookings(store, []);
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    return { statusCode: 404, headers, body: JSON.stringify({ error: 'Route not found' }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message || 'Server error' }) };
  }
};
