# Local Job Opportunity Portal (KaamConnect)

A full-stack **MERN** application connecting daily-wage workers with nearby employers. Workers can discover, search, save, and apply for jobs; employers can post jobs and manage applicants; admins can moderate users and jobs and view platform analytics.

---

## Tech Stack

**Frontend:** React (Vite), React Router DOM, Axios, Tailwind CSS, React Hook Form, React Icons, react-hot-toast
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT Authentication, bcryptjs, Multer, dotenv, CORS
**Database:** MongoDB (local or MongoDB Atlas)

---

## Project Structure

```
/client                 React frontend (Vite)
  /src
    /components          Reusable UI components
    /pages                Route-level pages
    /hooks                Custom hooks (useAuth, useTheme, useDebounce)
    /context              React Context providers (Auth, Theme)
    /services             Axios instance / API helpers
/server                  Express backend
  /config                 MongoDB connection
  /models                 Mongoose schemas
  /controllers            Route handlers / business logic
  /routes                 Express routers
  /middleware             Auth, role-based authorization, upload, error handling
  /utils                  JWT helper, distance calculation, DB seed script
  /uploads                Uploaded images (profile photos, logos)
  server.js               App entry point
```

---

## Prerequisites

- Node.js 18+
- A MongoDB instance — either a local `mongod` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and set:

```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/local-job-portal
JWT_SECRET=some_long_random_string
CLIENT_URL=http://localhost:5173
```

Seed an admin account and default job categories (optional but recommended):

```bash
npm run seed
```

This creates an admin user using `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env` (defaults to `admin@jobportal.com` / `Admin@12345`).

Start the backend in dev mode (auto-restarts with nodemon):

```bash
npm run dev
```

The API will run at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

---

## 2. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The app will run at `http://localhost:5173` and proxy `/api` and `/uploads` requests to the backend (see `vite.config.js`), so the default `.env` values work out of the box for local development.

---

## API Overview

| Group | Base Path | Notes |
|---|---|---|
| Auth | `/api/auth` | register, login, get current user |
| Users | `/api/users` | profile update, photo upload, save/unsave jobs |
| Jobs | `/api/jobs` | CRUD, search/filter/pagination, nearby jobs |
| Applications | `/api/applications` | apply, cancel, view status, accept/reject (employer) |
| Admin | `/api/admin` | manage users/jobs, dashboard analytics (admin only) |
| Notifications | `/api/notifications` | list, mark read, delete |
| Categories | `/api/categories` | list job categories |

All private routes require an `Authorization: Bearer <token>` header. Role-based routes (`worker`, `employer`, `admin`) are enforced server-side via middleware.

---

## Key Features Implemented

- JWT authentication with bcrypt password hashing
- Role-based authorization (Worker / Employer / Admin) with protected frontend routes
- Job posting, editing, deletion, closing (employer)
- Search, category/wage/district filtering, sorting, and pagination on job listings
- "Nearby jobs" using Haversine distance calculation against the worker's saved coordinates
- Apply / cancel application, application status tracking (worker)
- Accept / reject applicants (employer)
- Save/unsave jobs for later (worker)
- Profile photo & company logo upload via Multer
- In-app notifications (created on new applications, accept/reject events)
- Admin dashboard: user & job moderation (delete, suspend, mark spam), analytics (totals, jobs-by-category)
- Responsive Tailwind UI with dark mode (persisted to localStorage), toasts, and loading states

---

## Default Admin Login (after running `npm run seed`)

```
Email: admin@jobportal.com
Password: Admin@12345
```

Change these via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env` before seeding, and change the password immediately in a real deployment.

---

## Notes for Production

- Set `NODE_ENV=production` and serve the built `client/dist` via a static host or behind the same origin as the API (or configure `CLIENT_URL` for CORS).
- Move uploaded files to a cloud storage bucket (S3, Cloudinary, etc.) instead of local disk for a multi-instance deployment.
- Rotate `JWT_SECRET` and use a strong value in production.
