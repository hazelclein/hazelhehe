# Eventify Backend API

Backend API untuk aplikasi Eventify menggunakan Node.js, Express, dan MySQL.

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Setup Database
1. Buka XAMPP dan start MySQL
2. Buka phpMyAdmin (http://localhost/phpmyadmin)
3. Import file `database.sql` atau jalankan query di dalamnya
4. Database `eventify_db` akan terbuat dengan tabel users, events, dan bookings

### 3. Configure Environment Variables
File `.env` sudah ada, pastikan konfigurasi sesuai:
```
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=
DATABASE_NAME=eventify_db
PORT=5000
JWT_SECRET=your-secret-key-here
```

### 4. Run Server
Development mode (dengan nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server akan berjalan di: http://localhost:5000

## API Endpoints

### Authentication

#### Register
- **POST** `/api/auth/register`
- Body:
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "full_name": "John Doe"
}
```

#### Login
- **POST** `/api/auth/login`
- Body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Profile (Protected)
- **GET** `/api/auth/profile`
- Headers: `Authorization: Bearer {token}`

#### Logout (Protected)
- **POST** `/api/auth/logout`
- Headers: `Authorization: Bearer {token}`

## Error Codes

- `AUTH_001`: Invalid credentials
- `AUTH_002`: Account not active
- `AUTH_003`: Token expired
- `AUTH_004`: Unauthorized access
- `AUTH_005`: Email already exists
- `AUTH_006`: Weak password

## Default Admin Account

- Email: `admin@eventify.com`
- Password: `admin123`
- Role: `admin_big`

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
