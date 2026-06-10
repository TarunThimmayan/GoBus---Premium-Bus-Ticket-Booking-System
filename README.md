# GoBus - Premium Bus Ticket Booking System

A full-stack web application designed for booking bus tickets. It features a modern, interactive single-page frontend built on **React + Vite** and a robust REST API backend powered by **Node.js + Express.js** connected to a **MySQL** database.

---

## 🚀 Key Features

*   **Premium Glassmorphic UI**: High-fidelity dark mode designed using custom Vanilla CSS variables and smooth transitions.
*   **Interactive Seat Selection**: A responsive grid visualizing seater layouts (A, B, Aisle, C, D) and sleeper berths (Lower & Upper Decks), updating prices dynamically.
*   **Virtual Boarding Pass**: Generates print-ready travel tickets with unique booking IDs and visual barcode stripes.
*   **State-driven SPA Router**: Instant view swaps (Home, Search, Bookings, Auth, Admin) using React states for a fast, desktop-app feel.
*   **Admin Dashboard**: Analytical portal displaying total revenue, fleet statistics, recent transactions, and tools for full CRUD bus fleet management.
*   **Database Seeding**: The server automatically verifies, creates tables, and seeds routes, buses, admin details, and active bus schedules for the next 7 days on startup.

---

## 📂 Project Architecture

```
Bus booking system/
├── backend/
│   ├── config/db.js          # MySQL connection and auto-seeder logic
│   ├── middleware/auth.js    # JWT validators & admin authorization
│   ├── routes/               # API endpoints (auth, buses, bookings, admin)
│   ├── .env                  # Port, database passwords, & JWT configuration
│   ├── schema.sql            # Main database schema blueprint
│   └── server.js             # Server startup entry point
└── frontend/
    ├── src/
    │   ├── components/       # Reusable components (Navbar, SeatMap, Ticket, BusCard)
    │   ├── context/          # AuthState & global hook context
    │   ├── pages/            # View pages (Home, SearchResults, Bookings, Dashboard)
    │   ├── utils/api.js      # Global API fetch client wrapper
    │   ├── App.jsx           # Tab navigator and modals manager
    │   └── index.css         # Styling system & dark-theme tokens
    ├── index.html            # Main viewport document
    └── vite.config.js        # Vite config & API server proxy
```

---

## 🔑 Demo Access Credentials

The database autoseeds with these default logins for testing:

| Panel Role | Account Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@busbooking.com` | `admin123` |
| **Standard User** | `user@busbooking.com` | `user123` |

---

## ⚙️ Local Installation & Setup

### Prerequisites
Make sure you have **Node.js** installed and a **MySQL server** running locally on your machine.

### 1. Setup Database
Open your MySQL console or graphical administrator (e.g., MySQL Workbench, phpMyAdmin) and run:
```sql
CREATE DATABASE bus_booking_db;
```
*(The tables and demo seed schedules are automatically created by Node when you start the backend)*

### 2. Configure Environment variables
Open `backend/.env` in a text editor and enter your local MySQL password:
```env
DB_PASSWORD=your_mysql_password
```

### 3. Start Backend API
Open a terminal in the root project folder:
```bash
cd backend
npm install
npm run dev
```

### 4. Start Frontend Server
Open a second terminal window in the root project folder:
```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser to evaluate the application!
