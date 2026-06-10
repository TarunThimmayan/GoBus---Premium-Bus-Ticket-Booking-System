import express from 'express';
import { query } from '../config/db.js';
import { authorizeAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply admin protection middleware to all routes in this file
router.use(authorizeAdmin);

// 1. Get Admin Dashboard Summary Statistics
router.get('/dashboard-stats', async (req, res) => {
  try {
    const totalBookings = await query("SELECT COUNT(*) as count FROM bookings WHERE status = 'confirmed'");
    const totalRevenue = await query("SELECT SUM(total_price) as sum FROM bookings WHERE status = 'confirmed'");
    const totalBuses = await query("SELECT COUNT(*) as count FROM buses");
    const totalRoutes = await query("SELECT COUNT(*) as count FROM routes");

    // Fetch 5 most recent bookings
    const recentBookingsSql = `
      SELECT 
        b.id AS booking_id,
        b.seat_numbers,
        b.total_price,
        b.status,
        b.email,
        b.booking_date,
        s.departure_time,
        bus.name AS bus_name,
        r.source,
        r.destination
      FROM bookings b
      JOIN schedules s ON b.schedule_id = s.id
      JOIN buses bus ON s.bus_id = bus.id
      JOIN routes r ON s.route_id = r.id
      ORDER BY b.booking_date DESC
      LIMIT 5
    `;
    const recentBookings = await query(recentBookingsSql);

    res.json({
      stats: {
        bookings_count: totalBookings[0].count,
        revenue: totalRevenue[0].sum || 0,
        buses_count: totalBuses[0].count,
        routes_count: totalRoutes[0].count
      },
      recent_bookings: recentBookings
    });
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    res.status(500).json({ message: 'Internal server error fetching dashboard data.' });
  }
});

// 2. Bus Management: Get All Buses
router.get('/buses', async (req, res) => {
  try {
    const buses = await query('SELECT * FROM buses ORDER BY name ASC');
    res.json(buses);
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({ message: 'Error retrieving buses.' });
  }
});

// 3. Bus Management: Add New Bus
router.post('/buses', async (req, res) => {
  const { name, bus_number, type, capacity, price } = req.body;

  if (!name || !bus_number || !type || !capacity || !price) {
    return res.status(400).json({ message: 'All bus parameters are required.' });
  }

  try {
    const existing = await query('SELECT id FROM buses WHERE bus_number = ?', [bus_number]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Bus number is already registered.' });
    }

    const result = await query(
      'INSERT INTO buses (name, bus_number, type, capacity, price) VALUES (?, ?, ?, ?, ?)',
      [name, bus_number, type, capacity, price]
    );

    res.status(201).json({
      message: 'Bus added successfully.',
      bus: { id: result.insertId, name, bus_number, type, capacity, price }
    });
  } catch (error) {
    console.error('Error adding bus:', error);
    res.status(500).json({ message: 'Internal server error adding bus.' });
  }
});

// 4. Bus Management: Update Bus Details
router.put('/buses/:id', async (req, res) => {
  const { id } = req.params;
  const { name, bus_number, type, capacity, price } = req.body;

  try {
    // Check if bus exists
    const existing = await query('SELECT id FROM buses WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    // Check if new bus number conflicts
    const conflict = await query('SELECT id FROM buses WHERE bus_number = ? AND id != ?', [bus_number, id]);
    if (conflict.length > 0) {
      return res.status(400).json({ message: 'Bus number already in use.' });
    }

    await query(
      'UPDATE buses SET name = ?, bus_number = ?, type = ?, capacity = ?, price = ? WHERE id = ?',
      [name, bus_number, type, capacity, price, id]
    );

    res.json({ message: 'Bus updated successfully.' });
  } catch (error) {
    console.error('Error updating bus:', error);
    res.status(500).json({ message: 'Internal server error updating bus.' });
  }
});

// 5. Bus Management: Delete Bus
router.delete('/buses/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const existing = await query('SELECT id FROM buses WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    await query('DELETE FROM buses WHERE id = ?', [id]);
    res.json({ message: 'Bus deleted successfully.' });
  } catch (error) {
    console.error('Error deleting bus:', error);
    res.status(500).json({ message: 'Internal server error deleting bus.' });
  }
});

// 6. Routes Management: Get All Routes
router.get('/routes', async (req, res) => {
  try {
    const routes = await query('SELECT * FROM routes ORDER BY source ASC, destination ASC');
    res.json(routes);
  } catch (error) {
    console.error('Error fetching routes:', error);
    res.status(500).json({ message: 'Error retrieving routes.' });
  }
});

// 7. Routes Management: Add New Route
router.post('/routes', async (req, res) => {
  const { source, destination, distance, duration } = req.body;

  if (!source || !destination || !distance || !duration) {
    return res.status(400).json({ message: 'All route parameters are required.' });
  }

  try {
    const result = await query(
      'INSERT INTO routes (source, destination, distance, duration) VALUES (?, ?, ?, ?)',
      [source, destination, distance, duration]
    );

    res.status(201).json({
      message: 'Route added successfully.',
      route: { id: result.insertId, source, destination, distance, duration }
    });
  } catch (error) {
    console.error('Error adding route:', error);
    res.status(500).json({ message: 'Internal server error adding route.' });
  }
});

// 8. Schedules Management: Get All Schedules
router.get('/schedules', async (req, res) => {
  try {
    const sql = `
      SELECT 
        s.id AS schedule_id,
        s.departure_time,
        s.arrival_time,
        b.name AS bus_name,
        b.bus_number,
        r.source,
        r.destination
      FROM schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN routes r ON s.route_id = r.id
      ORDER BY s.departure_time DESC
    `;
    const schedules = await query(sql);
    res.json(schedules);
  } catch (error) {
    console.error('Error fetching schedules:', error);
    res.status(500).json({ message: 'Error retrieving schedules.' });
  }
});

// 9. Schedules Management: Add New Schedule
router.post('/schedules', async (req, res) => {
  const { bus_id, route_id, departure_time, arrival_time } = req.body;

  if (!bus_id || !route_id || !departure_time || !arrival_time) {
    return res.status(400).json({ message: 'All schedule parameters are required.' });
  }

  try {
    // Verify bus and route exist
    const bus = await query('SELECT id FROM buses WHERE id = ?', [bus_id]);
    const route = await query('SELECT id FROM routes WHERE id = ?', [route_id]);

    if (bus.length === 0 || route.length === 0) {
      return res.status(400).json({ message: 'Invalid bus ID or route ID.' });
    }

    const result = await query(
      'INSERT INTO schedules (bus_id, route_id, departure_time, arrival_time) VALUES (?, ?, ?, ?)',
      [bus_id, route_id, departure_time, arrival_time]
    );

    res.status(201).json({
      message: 'Schedule added successfully.',
      schedule: { id: result.insertId, bus_id, route_id, departure_time, arrival_time }
    });
  } catch (error) {
    console.error('Error adding schedule:', error);
    res.status(500).json({ message: 'Internal server error adding schedule.' });
  }
});

export default router;
