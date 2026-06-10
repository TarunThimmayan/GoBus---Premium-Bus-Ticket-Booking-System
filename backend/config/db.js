import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const {
  DB_HOST = 'localhost',
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'bus_booking_db',
  DB_PORT = 3306
} = process.env;

let pool;

export async function connectDB() {
  if (pool) return pool;

  try {
    // 1. First, connect without database to ensure it exists
    const tempConnection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      port: Number(DB_PORT)
    });

    console.log(`Connected to MySQL server at ${DB_HOST}:${DB_PORT}`);
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await tempConnection.end();
    console.log(`Database "${DB_NAME}" confirmed/created.`);

    // 2. Establish connection pool with the database specified
    pool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      port: Number(DB_PORT),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 3. Initialize schema and seed data
    await initializeDatabase();

    return pool;
  } catch (error) {
    console.error('MySQL Connection Error:', error.message);
    console.error('Please make sure MySQL is running and your credentials in backend/.env are correct.');
    process.exit(1);
  }
}

async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();

    // Create Tables
    console.log('Initializing database tables...');
    
    // Users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Routes table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS routes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        source VARCHAR(100) NOT NULL,
        destination VARCHAR(100) NOT NULL,
        distance INT NOT NULL,
        duration VARCHAR(50) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Buses table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS buses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        bus_number VARCHAR(50) NOT NULL UNIQUE,
        type ENUM('AC Seater', 'AC Sleeper', 'Non-AC Seater', 'Non-AC Sleeper') NOT NULL,
        capacity INT NOT NULL DEFAULT 40,
        price DECIMAL(10,2) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Schedules table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        bus_id INT NOT NULL,
        route_id INT NOT NULL,
        departure_time DATETIME NOT NULL,
        arrival_time DATETIME NOT NULL,
        FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE,
        FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Bookings table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        schedule_id INT NOT NULL,
        seat_numbers VARCHAR(255) NOT NULL,
        passenger_details TEXT NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        status ENUM('confirmed', 'cancelled') DEFAULT 'confirmed',
        payment_status ENUM('pending', 'paid') DEFAULT 'paid',
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('Database tables verified/created successfully.');

    // Seed Data if empty
    await seedData(connection);

    connection.release();
  } catch (error) {
    console.error('Error initializing database:', error.message);
    throw error;
  }
}

async function seedData(connection) {
  // 1. Seed Users
  const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
  if (users[0].count === 0) {
    console.log('Seeding initial users...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);

    await connection.query(`
      INSERT INTO users (name, email, password, role) VALUES 
      ('System Administrator', 'admin@busbooking.com', ?, 'admin'),
      ('John Doe', 'user@busbooking.com', ?, 'user')
    `, [adminPassword, userPassword]);
    console.log('Users seeded: admin@busbooking.com (admin123) / user@busbooking.com (user123)');
  }

  // 2. Seed Routes
  const [routes] = await connection.query('SELECT COUNT(*) as count FROM routes');
  if (routes[0].count === 0) {
    console.log('Seeding routes...');
    await connection.query(`
      INSERT INTO routes (source, destination, distance, duration) VALUES 
      ('Mumbai', 'Pune', 150, '3h 30m'),
      ('Delhi', 'Jaipur', 270, '5h 00m'),
      ('Bangalore', 'Chennai', 350, '6h 30m'),
      ('Bangalore', 'Hyderabad', 570, '8h 30m'),
      ('Mumbai', 'Goa', 600, '10h 30m'),
      ('Pune', 'Goa', 450, '8h 00m')
    `);
    console.log('Routes seeded.');
  }

  // 3. Seed Buses
  const [buses] = await connection.query('SELECT COUNT(*) as count FROM buses');
  let seededBusIds = [];
  if (buses[0].count === 0) {
    console.log('Seeding buses...');
    const busInserts = [
      ['Neeta Travels', 'MH-12-YT-8899', 'AC Sleeper', 30, 1200.00],
      ['National Express', 'DL-01-AB-1234', 'AC Seater', 40, 700.00],
      ['Karan Travels', 'MH-09-UU-5544', 'Non-AC Seater', 40, 450.00],
      ['VRL Travels', 'KA-01-ME-9900', 'AC Sleeper', 30, 1500.00],
      ['SRS Travels', 'KA-05-SR-7766', 'Non-AC Sleeper', 30, 850.00],
      ['Purple Metrolink', 'MH-14-PL-3322', 'AC Seater', 40, 650.00]
    ];

    for (const bus of busInserts) {
      const [result] = await connection.query(
        'INSERT INTO buses (name, bus_number, type, capacity, price) VALUES (?, ?, ?, ?, ?)',
        bus
      );
      seededBusIds.push(result.insertId);
    }
    console.log('Buses seeded.');
  } else {
    const [existingBuses] = await connection.query('SELECT id FROM buses');
    seededBusIds = existingBuses.map(b => b.id);
  }

  // 4. Seed Schedules
  const [schedules] = await connection.query('SELECT COUNT(*) as count FROM schedules');
  if (schedules[0].count === 0) {
    console.log('Seeding schedules dynamically for the next 7 days...');
    const [allRoutes] = await connection.query('SELECT id, duration FROM routes');
    
    // Helper to parse duration string (e.g. "3h 30m") and add to departure date
    const calculateArrival = (departureDateStr, durationStr) => {
      const depDate = new Date(departureDateStr);
      const matches = durationStr.match(/(\d+)h\s*(\d*)m?/);
      let hours = 0;
      let minutes = 0;
      if (matches) {
        hours = parseInt(matches[1], 10) || 0;
        minutes = parseInt(matches[2], 10) || 0;
      }
      depDate.setHours(depDate.getHours() + hours);
      depDate.setMinutes(depDate.getMinutes() + minutes);
      return depDate.toISOString().slice(0, 19).replace('T', ' ');
    };

    // Let's create schedules for next 7 days (including today)
    const times = [
      { dep: '08:00:00' },
      { dep: '14:30:00' },
      { dep: '22:00:00' }
    ];

    const today = new Date();
    for (let day = 0; day < 7; day++) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + day);
      const dateStr = targetDate.toISOString().split('T')[0];

      // Distribute buses across routes for this date
      let scheduleCount = 0;
      for (let i = 0; i < allRoutes.length; i++) {
        const route = allRoutes[i];
        
        // Pick 2-3 buses for this route
        const bus1 = seededBusIds[i % seededBusIds.length];
        const bus2 = seededBusIds[(i + 1) % seededBusIds.length];

        const depTime1 = `${dateStr} ${times[0].dep}`;
        const arrTime1 = calculateArrival(depTime1, route.duration);
        await connection.query(
          'INSERT INTO schedules (bus_id, route_id, departure_time, arrival_time) VALUES (?, ?, ?, ?)',
          [bus1, route.id, depTime1, arrTime1]
        );

        const depTime2 = `${dateStr} ${times[2].dep}`;
        const arrTime2 = calculateArrival(depTime2, route.duration);
        await connection.query(
          'INSERT INTO schedules (bus_id, route_id, departure_time, arrival_time) VALUES (?, ?, ?, ?)',
          [bus2, route.id, depTime2, arrTime2]
        );
        
        scheduleCount += 2;
      }
    }
    console.log('Schedules seeded for next 7 days.');
  }
}

// Export a query function wrapper
export async function query(sql, params) {
  const activePool = await connectDB();
  const [results] = await activePool.execute(sql, params);
  return results;
}
