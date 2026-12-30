# Scheduler

A small Express and MySQL app for listing time slots and booking one available place.
Each booking is stored as a user row containing the user's name and email, the selected time, and its related scheduler slot.

## Setup

1. Start MySQL. On startup, the app creates the database named by `DB_NAME` if it does not exist (the configured MySQL account needs permission to create databases).
2. Copy `.env.example` to `.env` and set the database username and password.
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.

The server creates the scheduler database and table on startup when its MySQL account has the required privileges.

## API

- `GET /api/slots` — list all slots, including full slots.
- `GET /api/bookings` — list booked user names and times.
- `POST /api/slots` — create a slot with `{ "time": "09:30", "slots": 4 }`.
- `POST /api/slots/:id/book` — book one place with `{ "name": "Sam Lee", "email": "sam@example.com" }`; saves the user with the chosen time and decrements availability. Returns `409` if the slot is full.
- `GET /api/health` — check that the server is responding.
