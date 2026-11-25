// backend/services/bookingService.js
import { pool } from '../server.js';   // ← add this line

export async function createBookingWithMembers({ floor, members }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const booking = (await client.query(
      `INSERT INTO bookings (floor, member_count) VALUES ($1, $2) RETURNING *`,
      [floor, members.length]
    )).rows[0];

    const names  = members.map(m => m.name);
    const emails = members.map(m => m.email);

    const inserted = await client.query(
      `INSERT INTO members (name, email, booking_id)
       SELECT n, e, $3
       FROM unnest($1::text[], $2::text[]) AS t(n, e)
       ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name,
             booking_id = EXCLUDED.booking_id
       RETURNING id, name, email`,
      [names, emails, booking.id]
    );

    await client.query('COMMIT');
    return { booking, members: inserted.rows };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}