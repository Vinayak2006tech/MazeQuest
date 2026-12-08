# MazeQuest Authentication & Admin Backend

Node.js + Express + MongoDB authentication API for **MazeQuest**.

## Setup Steps

1. Navigate to the `server` folder and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Create a `.env` file by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Fill in your `.env` values (see table below).
4. Start the server:
   - Development (with auto-reload): `npm run dev`
   - Production: `npm start`
   - Seed or reset the admin password from `.env`: `npm run seed:admin`

## Environment Variables (`.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the Express server listens on | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/mazequest` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | `your_long_random_secret` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `ADMIN_EMAIL` | Default seeded admin email | `admin@mazequest.io` |
| `ADMIN_PASSWORD` | Default seeded admin password | `AdminPass123!` |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |

## API Routes

| Method | Path | Access | Request Body | Status Codes |
| --- | --- | --- | --- | --- |
| `GET` | `/` | Public | — | `200` |
| `POST` | `/api/auth/register` | Public (Rate limited) | `{ username, email, password }` | `201`, `400`, `409`, `429` |
| `POST` | `/api/auth/login` | Public (Rate limited) | `{ email, password }` | `200`, `400`, `401`, `403`, `429` |
| `GET` | `/api/auth/me` | User JWT | — | `200`, `401`, `403` |
| `PUT` | `/api/auth/change-password` | User JWT | `{ currentPassword, newPassword }` | `200`, `400`, `401`, `403` |
| `POST` | `/api/admin/login` | Public (Rate limited) | `{ email, password }` | `200`, `400`, `401`, `429` |
| `GET` | `/api/admin/stats` | Admin JWT | — | `200`, `401`, `403` |
| `GET` | `/api/admin/users` | Admin JWT | Query: `?page=1&limit=20&search=` | `200`, `401`, `403` |
| `GET` | `/api/admin/users/:id` | Admin JWT | — | `200`, `400`, `401`, `403`, `404` |
| `PATCH` | `/api/admin/users/:id/status` | Admin JWT | `{ status: "active" \| "banned" }` | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/api/admin/users/:id` | Admin JWT | — | `200`, `400`, `401`, `403`, `404` |
