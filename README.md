# Borrowed Books Tracker

A small Express and MySQL app for tracking borrowed books, due dates, overdue fines, and returns.

## Setup

1. Start MySQL. The app creates the database named by `DB_NAME` if it does not exist; the MySQL account needs permission to create databases.
2. Copy `.env.example` to `.env` and set the MySQL username and password.
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.

Add each borrowed book with its title, borrow date, return date, and the daily fine amount you choose. Active loans show a live overdue fine. Returning an overdue book marks its fine paid and the book returned; books without a fine can be returned directly. Returned books appear in the lower section.

## API

- `GET /api/books` — list active and returned books with calculated overdue days and fine amount.
- `POST /api/books` — add a loan with `{ "title": "Example book", "borrowDate": "2026-01-01", "returnDate": "2026-01-15", "finePerDay": 10 }`.
- `POST /api/books/:id/return` — mark a book returned and, when overdue, record its calculated fine as paid.
- `GET /api/health` — check that the server is responding.
