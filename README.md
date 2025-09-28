## Event Booking (backend + frontend)

This repository contains a small event booking API (backend) and an Expo-based React Native frontend.

## Quick overview
- Backend: Node + Express + MongoDB (Mongoose)
- Frontend: Expo (React Native / expo-router)

## Setup

Prerequisites
- Node.js (>= 18 recommended)
- npm
- Docker & docker-compose (optional, for running MongoDB + server in containers)

Backend (local, without Docker)

1. Open a terminal and go to the backend folder:

```powershell
cd backend
```

2. Install dependencies:

```powershell
npm install
```

3. Create a simple `.env` (optional). The server will use sane defaults if missing. Example `.env` values:

```
MONGODB_URI=mongodb://127.0.0.1:27017/event_booking
JWT_SECRET=replace_with_a_secret
PORT=8001
HOST=0.0.0.0
```

4. Seed example data (creates an admin user and sample events):

```powershell
npm run seed
```

5. Start server:

```powershell
npm start
```

Development (auto-reload)

```powershell
npm run dev
```

Backend (Docker)

From the `backend` folder you can run the provided Docker Compose configuration which will start a MongoDB container and the server:

```powershell
docker-compose up --build
```

The compose file exposes server port `8001` and MongoDB on `27017`. The compose file contains an example `JWT_SECRET`; for production change it.

Frontend

1. Open a new terminal and go to the frontend folder:

```powershell
cd frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Start the Expo dev server:

```powershell
npm start
```

You can run on a simulator/emulator, a connected device, or the web target per Expo instructions.

## API Documentation (selected endpoints)

Base URL (local): http://localhost:8001

Authentication: the API uses JWTs. Include the token in requests using the Authorization header:

Authorization: Bearer <token>

1) Register

POST /auth/register

Request body (JSON):

{
  "email": "user@example.com",
  "password": "password",
  "name": "User Name"
}

Response (201/200 success):

{
  "token": "<jwt-token>"
}

2) Login

POST /auth/login

Request body (JSON):

{
  "email": "user@example.com",
  "password": "password"
}

Response (success):

{
  "token": "<jwt-token>"
}

3) Get profile (authenticated)

GET /profile

Headers:

Authorization: Bearer <token>

Response:

{
  "_id": "...",
  "email": "user@example.com",
  "name": "User Name",
  "role": "user"
}

4) List events

GET /events

Optional query params:
- location (string)
- date (YYYY-MM-DD) — returns events on that date

Response:

[
  {
    "_id": "...",
    "title": "Moonlight Concert",
    "description": "...",
    "date": "2025-10-08T00:00:00.000Z",
    "venue": "Luna Hall",
    "location": "NYC",
    "price": 50,
    "seats": 100
  },
  ...
]

5) Get single event

GET /events/:id

Response: event object (or 404)

6) Create / Update / Delete events (admin only)

- POST /events (create)
- PUT /events/:id (update)
- DELETE /events/:id (delete)

All admin endpoints require a valid JWT for a user with role `admin`.

7) Book an event

POST /events/:id/book

Headers: Authorization: Bearer <token>

Behavior:
- Prevents duplicate booking for same user+event (returns 409 if already booked)
- Performs an atomic seats decrement; if seats are 0 returns 400 (sold out)

Success response (example):

{
  "id": "<booking-id>",
  "status": "confirmed",
  "createdAt": "...",
  "event": { /* populated event */ },
  "user": { /* populated user */ }
}

Errors:
- 400: sold out or not found
- 409: user already booked this event

8) My bookings

GET /my-bookings (authenticated)

Response: list of booking objects (populated with event)

9) Admin bookings and users

GET /admin/bookings (admin only) — list all bookings
PUT /admin/bookings/:id (admin only) — update booking
GET /admin/users (admin only) — list users

## Sample requests (curl)

Register (create a test user):

```bash
curl -X POST http://localhost:8001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password","name":"Test User"}'
```

Login:

```bash
curl -X POST http://localhost:8001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

Get events:

```bash
curl http://localhost:8001/events
```

Book an event (replace <EVENT_ID> and <TOKEN>):

```bash
curl -X POST http://localhost:8001/events/<EVENT_ID>/book \
  -H "Authorization: Bearer <TOKEN>"
```

## Credentials for testing

- Admin (seeded by `npm run seed`):
  - email: admin@example.com
  - password: password
  - role: admin

- Test user (create via register):
  - Example: email: test@example.com, password: password
  - To create the test user, either call `POST /auth/register` (example above) or create via the frontend register screen.
