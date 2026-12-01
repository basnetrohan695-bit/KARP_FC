# KARP FC

A football club website built with the MERN stack (MongoDB, Express, React, Node.js).
Visitors can browse the squad, fixtures, results and the club shop. Admins manage everything from a dashboard.

Built as a student project at Sunway College Kathmandu (Birmingham City University) by the KARP team.

## Features

**For visitors**
- Home page with the latest match, squad preview, upcoming fixtures and shop preview
- Squad page and individual player profiles (photo, number, position, age, bio, stats)
- Fixtures and results pages
- Club shop: search, category filter, sorting, pagination, product details
- Shopping cart, checkout with **Cash on Delivery**, and order history
- Register and log in (JWT authentication)

**For admins**
- Players: add, edit, delete
- Matches: add, edit, update scores and status (upcoming, live, completed), delete
- Merchandise: add, edit, delete
- Orders: view all orders and change their status (cancelling restores stock)
- Users: view and manage accounts

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, React Toastify |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB (local) or MongoDB Atlas (deployed) |
| Auth | JWT, bcrypt password hashing |
| Hosting | Vercel (frontend and backend), MongoDB Atlas (database) |

## Project structure

```
KARP_FC(MERN)/
├── backend/                 Express API
│   ├── index.js             app setup and routes
│   ├── seed.js              creates the admin account and demo data
│   ├── .env.example         copy to .env and fill in
│   └── src/
│       ├── connectToDb.js   MongoDB connection
│       ├── constant.js      reads settings from .env
│       ├── middleware/      login and admin checks
│       ├── routes/          auth, product, order, user and the shared crudRoute
│       └── schema/          user, product, order, player, match, news models
├── frontend/                React website
│   ├── public/images/       players/, merch/, news/ photos and placeholder.svg
│   ├── vercel.json          lets page refreshes work on Vercel
│   └── src/
│       ├── pages/           home, squad, player profile, fixtures and results
│       ├── product/         shop and product admin pages
│       ├── cart/ order/ user/
│       ├── admin/           one admin page for players and matches
│       ├── components/      cards and shared pieces
│       ├── config.js        club name, contact details, helpers
│       └── api.js           Axios setup (adds the login token)
├── dev.mjs                  one-command local start
└── package.json             helper scripts
```

## Run it locally

You need Node.js 22 and MongoDB running on your computer
(`mongodb://127.0.0.1:27017`).

### Quick start (one command)

```bash
npm run install:all
npm run dev
```

`npm run dev` creates `backend/.env` if it is missing (with a random JWT secret and
a generated admin password, which it prints once), seeds the database, then starts
the backend and the frontend together.

- Website: http://localhost:5173
- API: http://localhost:8000

### Manual start (two terminals)

```bash
# terminal 1 - backend
cd backend
npm install
cp .env.example .env      # then edit .env (see below)
npm run seed
npm run dev

# terminal 2 - frontend
cd frontend
npm install
npm run dev
```

## Environment variables

Backend settings live in `backend/.env`. This file is git-ignored. Never commit it.

| Name | What it is | Example |
| --- | --- | --- |
| `PORT` | API port | `8000` |
| `DB_URL` | MongoDB connection string | `mongodb://127.0.0.1:27017/karpfc` |
| `CLIENT_URL` | Frontend address allowed by CORS (comma-separate several) | `http://localhost:5173` |
| `JWT_SECRET` | Long random text used to sign logins (required) | `openssl rand -hex 32` |
| `ADMIN_EMAIL` | Admin login created by the seed script | `admin@karpfc.local` |
| `ADMIN_PASSWORD` | Admin password created by the seed script | choose your own |

The frontend has one optional setting, `VITE_API_URL`: the address of the API.
It defaults to `http://localhost:8000`.

## Admin login

Run `npm run seed` in `backend/`. It creates the admin using `ADMIN_EMAIL` and
`ADMIN_PASSWORD` from `backend/.env`. Log in at `/login`, then use the admin bar:
Players, Matches, Merchandise, Orders, Users.

The seed script is safe to run again. It skips anything that already exists.
Changing `ADMIN_PASSWORD` later does not change an existing admin account.

## Adding player photos and content

Images are plain files. Nothing is uploaded to a cloud service.

1. Copy the photo into `frontend/public/images/players/`, for example `player10.jpg`.
2. In the admin dashboard open **Players > Add new** (or Edit) and set
   **Photo path** to `/images/players/player10.jpg`.

| Content | Folder | Path to save |
| --- | --- | --- |
| Players | `frontend/public/images/players/` | `/images/players/player10.jpg` |
| Merchandise | `frontend/public/images/merch/` | `/images/merch/home-jersey.jpg` |
| News covers | `frontend/public/images/news/` | `/images/news/cover.jpg` |

If a file is missing, the site shows `placeholder.svg`. For a homepage background photo,
save it as `frontend/public/images/hero.jpg`.

## API overview

Reading is public unless marked. Writing needs an admin login.

| Route | Purpose |
| --- | --- |
| `POST /auth/register`, `POST /auth/login` | create an account, log in (new accounts are never admins) |
| `GET /product`, `/product/categories`, `/product/:id` | shop items (supports search, category, sort, pages) |
| `POST`, `PATCH /:id`, `DELETE /:id` on `/product` | manage merchandise (admin) |
| `GET /player`, `/player/:id` | squad |
| `GET /match?status=upcoming,live` or `?status=completed&order=desc` | fixtures and results |
| `GET /news`, `/news/:id` | articles |
| `POST`, `PATCH /:id`, `DELETE /:id` on `/player`, `/match`, `/news` | manage content (admin) |
| `POST /order` | place an order (logged in) |
| `GET /order/mine`, `GET /order/:id` | my orders (logged in) |
| `GET /order`, `PATCH /order/:id/status` | all orders, change status (admin) |
| `/user` | manage users (admin) |
| `GET /health` | API and database status |

## Deploy on Vercel with MongoDB Atlas

The app runs as two Vercel projects from the same repo, plus an Atlas database.

**1. Database (MongoDB Atlas)**
1. Create a free M0 cluster.
2. Database Access: create a user (letters and numbers in the password).
3. Network Access: allow `0.0.0.0/0` (Vercel's IP addresses change).
4. Copy the connection string and add the database name:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/karpfc?retryWrites=true&w=majority`
5. Put the starting data in Atlas from your computer:
   ```bash
   cd backend
   DB_URL="<your atlas string>" npm run seed
   ```

**2. Backend (Vercel project)**
- Root Directory: `backend`
- Environment variables: `DB_URL`, `JWT_SECRET`, `CLIENT_URL` (your frontend's Vercel address, no trailing slash)
- After deploying, open `https://<backend>.vercel.app/health`. It should show `"db":"connected"`.

**3. Frontend (Vercel project)**
- Root Directory: `frontend`
- Environment variable: `VITE_API_URL` = `https://<backend>.vercel.app` (no `/api`, no trailing slash)
- Redeploy after setting it, because Vite applies it when the site is built.

## Scripts

| Command | Where | What it does |
| --- | --- | --- |
| `npm run dev` | root | install, seed, start backend and frontend |
| `npm run install:all` | root | install both projects |
| `npm run seed` | root or `backend/` | admin account and demo data |
| `npm run lint` | root | check frontend code |
| `npm run build` | root | build the frontend |

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- Admin routes are protected on the server with login and role checks, not only hidden in the interface.
- Public registration cannot create admins.
- Secrets live in `.env`, which is git-ignored. There is no fallback secret in the code.

## Known gaps

- The backend has a news API, but the frontend in this version has no news pages or news admin screen yet.
- Payment is Cash on Delivery only. There is no online payment.
- Live scores are entered by an admin by hand.
- `backend/src/routes` contains a few unused practice files (`firstRoute.js`, `jobRoute.js`, `reviewRoute.js`, `orifinalProductRoute.js`). They are not connected to anything.
