# GradeWise — Grade Calculator Web App

A full-stack web application for managing student records, subjects, and grades.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Auth:** JWT (jsonwebtoken), bcryptjs
- **Database:** JSON file (`db.json`)
- **Frontend:** Vanilla HTML, CSS, JavaScript

## Project Structure

```
Grade_calculator/
├── config/         # App configuration (JWT secret, DB path)
├── controllers/    # Route logic (auth, students, subjects, grades)
├── middleware/     # JWT auth middleware
├── models/         # DB read/write helpers and data models
├── public/         # Frontend (HTML, CSS, JS)
├── routes/         # Express route definitions
├── db.json         # JSON file database
└── server.js       # Entry point
```

## Getting Started

### Prerequisites

- Node.js v16+

### Installation

```bash
npm install
```

### Running the App

```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

Open your browser at: `http://localhost:3000`

## API Routes

| Method | Endpoint          | Description         | Auth Required |
|--------|-------------------|---------------------|---------------|
| POST   | /auth/register    | Register a user     | No            |
| POST   | /auth/login       | Login               | No            |
| GET    | /students         | Get all students    | Yes           |
| POST   | /students         | Add a student       | Yes           |
| PUT    | /students/:id     | Update a student    | Yes           |
| DELETE | /students/:id     | Delete a student    | Yes           |
| GET    | /subjects         | Get all subjects    | Yes           |
| POST   | /subjects         | Add a subject       | Yes           |
| PUT    | /subjects/:id     | Update a subject    | Yes           |
| DELETE | /subjects/:id     | Delete a subject    | Yes           |
| GET    | /grades           | Get all grades      | Yes           |
| POST   | /grades           | Add a grade         | Yes           |
| PUT    | /grades/:id       | Update a grade      | Yes           |
| DELETE | /grades/:id       | Delete a grade      | Yes           |
| GET    | /messages         | Get all messages    | Yes           |
| POST   | /messages         | Send a message      | Yes           |
| PUT    | /messages/:id/read| Mark message read   | Yes           |

## Default Port

`3000` — configurable via `PORT` environment variable.
