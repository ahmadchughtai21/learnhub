# LearnHub

A full stack Learning Management System built with the MERN stack. LearnHub gives students a place to enroll in courses and follow their learning, gives instructors tools to publish and manage courses with structured lessons, and gives administrators analytics plus user and course management.

## Tech Stack

- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Axios-compatible REST API
- Frontend: React, React Router, Axios, Bootstrap, Vite
- Authentication: JWT bearer tokens with role-based access control for `admin`, `instructor`, and `student`

## Project Structure

```
backend/
  config/db.js
  controllers/
  middleware/authMiddleware.js
  models/User.js
  models/Course.js
  models/Enrollment.js
  routes/
  .env.example
  package.json
  server.js
frontend/
  public/favicon.svg
  src/App.jsx
  src/App.css
  src/main.jsx
  src/components/
  src/context/AuthContext.jsx
  src/pages/
  src/routes/ProtectedRoute.jsx
  src/services/api.js
  index.html
  package.json
  vite.config.js
README.md
```

## Features

- Registration and login with validation, bcrypt password hashing, and JWT issuance
- Role-based authorization for students, instructors, and administrators
- Course catalog with search, category filters, and live updates
- Course detail page with lesson viewer and enrollment
- Instructor dashboard to create, edit, and delete courses and add lessons
- Student dashboard with enrolled courses and progress tracking
- Admin dashboard with platform analytics, user management, and course moderation

## API Endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/register` | Public |
| POST | `/api/login` | Public |
| GET | `/api/me` | Authenticated |
| GET | `/api/courses` | Public |
| GET | `/api/courses/:id` | Public |
| POST | `/api/courses` | Instructor, Admin |
| PUT | `/api/courses/:id` | Instructor owner, Admin |
| DELETE | `/api/courses/:id` | Instructor owner, Admin |
| POST | `/api/enroll` | Student |
| GET | `/api/my-courses` | Student |
| GET | `/api/admin/users` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |
| GET | `/api/admin/analytics` | Admin |

## Setup

### Prerequisites

- Node.js 20 or newer
- MongoDB running locally or a MongoDB Atlas connection string

### Backend

```
cd backend
npm install
cp .env.example .env
```

Set the values in `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/learnhub
JWT_SECRET=replace_with_a_long_random_secret
```

Start the API:

```
npm start
```

For development with auto reload:

```
npm run dev
```

### Frontend

```
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` requests to `http://localhost:5000`. To point the frontend at a different API origin, set `VITE_API_URL` (for example `https://api.example.com/api`) before building or running.

## Production Build and Deployment

Build the frontend:

```
cd frontend
npm run build
```

The production assets are generated in `frontend/dist`. Serve that directory with any static host or reverse proxy.

Deploy the backend on a Node.js host with the environment variables from `.env`. Set `VITE_API_URL` to the public backend URL including `/api`, then rebuild the frontend.

## Docker Deployment

The repository includes `docker-compose.yml` with three containers: `learnhub_db` (MongoDB on a private network), `learnhub_backend` (Express API), and `learnhub_frontend` (nginx serving the built React app and proxying `/api` to the backend).

Create a `.env` file next to `docker-compose.yml`:

```
MONGO_ROOT_USERNAME=learnhub
MONGO_ROOT_PASSWORD=change_me
JWT_SECRET=change_me
```

Build and start the stack:

```
docker compose up -d --build
```

The frontend container joins the external `tronlix_default` network used by the Cloudflare tunnel. Route the public hostname to `http://learnhub_frontend:80`:

| Hostname | Type | Service |
| --- | --- | --- |
| `learnhub.ahmadchughtai.me` | HTTP | `learnhub_frontend:80` |

## First Administrator

The first account registered on an empty database is automatically assigned the `admin` role. Register that account through the Register page, then use the Admin dashboard to manage the platform. All later registrations can choose `student` or `instructor`.
