# FindIt — Lost & Found Network

A MERN-based public lost-and-found platform. This repository starts with a secure authentication foundation and a responsive React interface.

## Stack
- React + Vite, React Router, Axios, Lucide React
- Node.js + Express 5, MongoDB + Mongoose
- JWT stored in an HTTP-only cookie; bcrypt password hashing
- Helmet, CORS, rate limiting, Zod validation
- No paid AI APIs or external AI provider required

## Local setup

### Requirements
Node.js 20+, npm, and MongoDB (local service or MongoDB Atlas).

### Backend
```powershell
cd server
npm install
Copy-Item .env.example .env
# Edit .env and set a long random JWT_SECRET and your MongoDB URI
npm run dev
```
Backend: http://localhost:5000

Create the first admin (after configuring .env):
```powershell
npm run create-admin
```

### Frontend
In another terminal:
```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```
Frontend: http://localhost:5173

## Environment
See `server/.env.example` and `client/.env.example`. Never commit real secrets or `.env` files.

## Current foundation
- Registration, login, logout, and current-session endpoint
- Role-based protected user and admin routes
- Responsive white-and-blue SaaS interface
- Health endpoint at `/api/health`

Lost/found item CRUD, image uploads, search, and matching are planned next. Matching will use a custom deterministic algorithm; no paid AI API is required.
