import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// 1. Get List of Unique Cities (for Dropdown Selection)
router.get('/cities', async (req, res) => {
  try {
    const sources = await query('SELECT DISTINCT source FROM routes ORDER BY source ASC');
    const destinations = await query('SELECT DISTINCT destination FROM routes ORDER BY destination ASC');
    
    res.json({
      sources: sources.map(r => r.source),
      destinations: destinations.map(r => r.destination)
    });
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({ message: 'Error retrieving city lists.' });
  }
});

// 2. Search Available Buses by Route and Date
router.get('/search', async (req, res) => {
  const { source, destination, date } = req.query;

  if (!source || !destination || !date) {
    return res.status(400).json({ message: 'Source, destination, and date are required.' });
  }

  try {
    // Search schedules on the given date (comparing YYYY-MM-DD parts of departure_time)
    const sql = `
      SELECT 
        s.id AS schedule_id,
        s.departure_time,
        s.arrival_time,
        b.id AS bus_id,
        b.name AS bus_name,
        b.bus_number,
        b.type AS bus_type,
        b.capacity,
        b.price AS base_price,
        r.id AS route_id,
        r.source,
        r.destination,
        r.distance,
        r.duration
      FROM schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN routes r ON s.route_id = r.id
      WHERE LOWER(r.source) = LOWER(?) 
        AND LOWER(r.destination) = LOWER(?) 
        AND DATE(s.departure_time) = ?
      ORDER BY s.departure_time ASC
    `;

    const schedulesList = await query(sql, [source, destination, date]);

    // For each schedule, find already booked seats
    const schedulesWithSeats = await Promise.all(
      schedulesList.map(async (schedule) => {
        const bookingsList = await query(
          "SELECT seat_numbers FROM bookings WHERE schedule_id = ? AND status = 'confirmed'",
          [schedule.schedule_id]
        );

        // Gather all seats into a single flat array
        let bookedSeats = [];
        bookingsList.forEach((booking) => {
          if (booking.seat_numbers) {
            const seats = booking.seat_numbers.split(',').map(s => s.trim());
            bookedSeats = [...bookedSeats, ...seats];
          }
        });

        return {
          ...schedule,
          booked_seats: bookedSeats,
          available_seats: schedule.capacity - bookedSeats.length
        };
      })
    );

    res.json(schedulesWithSeats);
  } catch (error) {
    console.error('Error searching schedules:', error);
    res.status(500).json({ message: 'Internal server error while searching buses.' });
  }
});

// 3. Get Details of a Specific Schedule (for booking details page)
router.get('/schedule/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const sql = `
      SELECT 
        s.id AS schedule_id,
        s.departure_time,
        s.arrival_time,
        b.id AS bus_id,
        b.name AS bus_name,
        b.bus_number,
        b.type AS bus_type,
        b.capacity,
        b.price AS base_price,
        r.id AS route_id,
        r.source,
        r.destination,
        r.distance,
        r.duration
      FROM schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN routes r ON s.route_id = r.id
      WHERE s.id = ?
    `;
    const schedules = await query(sql, [id]);

    if (schedules.length === 0) {
      return res.status(404).json({ message: 'Schedule not found.' });
    }

    const schedule = schedules[0];

    // Fetch booked seats
    const bookingsList = await query(
      "SELECT seat_numbers FROM bookings WHERE schedule_id = ? AND status = 'confirmed'",
      [id]
    );

    let bookedSeats = [];
    bookingsList.forEach((booking) => {
      if (booking.seat_numbers) {
        const seats = booking.seat_numbers.split(',').map(s => s.trim());
        bookedSeats = [...bookedSeats, ...seats];
      }
    });

    res.json({
      ...schedule,
      booked_seats: bookedSeats,
      available_seats: schedule.capacity - bookedSeats.length
    });
  } catch (error) {
    console.error('Error fetching schedule details:', error);
    res.status(500).json({ message: 'Internal server error retrieving schedule details.' });
  }
});

export default router;
