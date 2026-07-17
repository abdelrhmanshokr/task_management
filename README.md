# Task Management Dashboard

A full-stack task management dashboard with JWT authentication built with NestJS and React.

## Features

- JWT-based auth with register/login
- Protected task CRUD APIs
- User-specific task stats
- Responsive dashboard UI with Material UI
- Task filters, completion toggling, and task creation/editing

## Backend

### Prerequisites
- Node.js 18+
- npm

### Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run start:dev
```

The API will run on http://localhost:3000.

## Frontend

### Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend will run on http://localhost:5173.

## Notes

- The backend uses SQLite for local development.
- The frontend expects the API at the VITE_API_URL value from the frontend environment file.
