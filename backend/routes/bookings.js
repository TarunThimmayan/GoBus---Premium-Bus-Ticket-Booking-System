import express from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'bus_booking_system_secret_key_123!@#';

// 1. Create a New Booking (Supports Registered & Guest Users)
router.post('/create', async (req, res) => {
  const { schedule_id, seat_numbers, passenger_details, email, phone } = req.body;

  if (!schedule_id || !seat_numbers || !passenger_details || !email || !phone) {
    return res.status(400).json({ message: 'All booking fields are required.' });
  }

  // Parse seat_numbers if it's passed as an array
  const seatsArray = Array.isArray(seat_numbers) 
    ? seat_numbers 
    : seat_numbers.split(',').map(s => s.trim());
  
  if (seatsArray.length === 0) {
    return res.status(400).json({ message: 'At least one seat must be selected.' });
  }

  try {
    // A. Detect logged-in user if token is present
    let userId = null;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // Invalid token; treat as guest or return token error
        return res.status(401).json({ message: 'Session expired. Please log in again.' });
      }
    }

    // B. Fetch Schedule & Bus info to calculate fare and check capacity
    const scheduleSql = `
      SELECT s.id, b.price, b.capacity, b.name as bus_name
      FROM schedules s
      JOIN buses b ON s.bus_id = b.id
      WHERE s.id = ?
    `;
    const schedules = await query(scheduleSql, [schedule_id]);
    if (schedules.length === 0) {
      return res.status(404).json({ message: 'Selected schedule does not exist.' });
    }
    const schedule = schedules[0];

    // C. Check if seats are already booked
    const existingBookings = await query(
      "SELECT seat_numbers FROM bookings WHERE schedule_id = ? AND status = 'confirmed'",
      [schedule_id]
    );

    let alreadyBooked = [];
    existingBookings.forEach((b) => {
      if (b.seat_numbers) {
        const seats = b.seat_numbers.split(',').map(s => s.trim());
        alreadyBooked = [...alreadyBooked, ...seats];
      }
    });

    const overlap = seatsArray.filter(seat => alreadyBooked.includes(seat));
    if (overlap.length > 0) {
      return res.status(400).json({ 
        message: `Seats already booked: ${overlap.join(', ')}. Please choose other seats.`,
        booked_seats: alreadyBooked 
      });
    }

    // D. Calculate total price
    const unitPrice = parseFloat(schedule.price);
    const totalPrice = unitPrice * seatsArray.length;

    // E. Save Passenger details as Stringified JSON
    const passengerDetailsStr = typeof passenger_details === 'string'
      ? passenger_details
      : JSON.stringify(passenger_details);

    const seatNumbersStr = seatsArray.join(',');

    // F. Perform booking insert
    const insertSql = `
      INSERT INTO bookings 
        (user_id, schedule_id, seat_numbers, passenger_details, total_price, status, payment_status, email, phone) 
      VALUES (?, ?, ?, ?, ?, 'confirmed', 'paid', ?, ?)
    `;

    const result = await query(insertSql, [
      userId,
      schedule_id,
      seatNumbersStr,
      passengerDetailsStr,
      totalPrice,
      email,
      phone
    ]);

    res.status(201).json({
      message: 'Booking completed successfully!',
      booking_id: result.insertId,
      total_price: totalPrice,
      seats_booked: seatNumbersStr
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Internal server error while processing booking.' });
  }
});

// 2. Get Logged-in User Bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const sql = `
      SELECT 
        b.id AS booking_id,
        b.seat_numbers,
        b.passenger_details,
        b.total_price,
        b.status AS booking_status,
        b.payment_status,
        b.email AS contact_email,
        b.phone AS contact_phone,
        b.booking_date,
        s.departure_time,
        s.arrival_time,
        bus.name AS bus_name,
        bus.bus_number,
        bus.type AS bus_type,
        r.source,
        r.destination,
        r.duration
      FROM bookings b
      JOIN schedules s ON b.schedule_id = s.id
      JOIN buses bus ON s.bus_id = bus.id
      JOIN routes r ON s.route_id = r.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `;

    const userBookings = await query(sql, [req.user.id]);
    
    // Parse JSON passenger details back to objects
    const formattedBookings = userBookings.map((b) => {
      let passengers = [];
      try {
        passengers = JSON.parse(b.passenger_details);
      } catch (err) {
        passengers = [];
      }
      return {
        ...b,
        passenger_details: passengers
      };
    });

    res.json(formattedBookings);
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ message: 'Internal server error retrieving your bookings.' });
  }
});

// 3. Cancel Booking
router.post('/cancel/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    // Find booking and verify user ownership (or check if user is admin)
    const bookings = await query('SELECT * FROM bookings WHERE id = ?', [id]);
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const booking = bookings[0];

    // Authorize owner or admin
    if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to cancel this booking.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }

    // Perform cancel update
    await query("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [id]);

    res.json({ message: 'Booking cancelled successfully. Refund will be processed.' });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Internal server error during booking cancellation.' });
  }
});

export default router;
