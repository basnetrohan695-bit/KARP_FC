# KARP FC

Football club website built on the Corner Store MERN project.

- Backend: `Express/` (port 8000)
- Frontend: `integration/Frontend/` (port 5173)
- Database: local MongoDB, `mongodb://127.0.0.1:27017/karpfc`

## Run it

Make sure MongoDB is running on your Mac (`brew services start mongodb-community`), then:

```bash
# 1. backend (terminal 1)
cd Express
npm install
npm run seed     # creates the admin login, shop items, demo matches and demo news
npm run dev      # or: npm start

# 2. frontend (terminal 2)
cd integration/Frontend
npm install
npm run dev      # http://localhost:5173
```

`Express/.env` is already filled in (database, random JWT secret, admin login).
It is git-ignored. On a fresh copy, copy `.env.example` to `.env` and fill it in.

## Admin login

Email and password are the `ADMIN_EMAIL` and `ADMIN_PASSWORD` lines in `Express/.env`.
Log in at `/login`, then use the grey admin bar: Players, Matches, News, Merchandise, Orders, Users.
Changing the password in `.env` after the first seed does nothing, because the account already exists.
Change it from the Users page, or delete the user in MongoDB and seed again.

## Adding your own photos and players

Put image files in `integration/Frontend/public/images/`:

| What | Folder | Example file | Path to save in the database |
| --- | --- | --- | --- |
| Players | `players/` | `player10.jpg` | `/images/players/player10.jpg` |
| News covers | `news/` | `derby-win.jpg` | `/images/news/derby-win.jpg` |
| Merchandise | `merch/` | `home-jersey.jpg` | `/images/merch/home-jersey.jpg` |
| Homepage hero | `images/` | `hero.jpg` | (nothing to save, used automatically) |

Add a player: admin bar > Players > Add new, and type the photo path in the "Photo path" box.
You can also fill the `players` list at the top of `Express/seed.js` and run `npm run seed` again.
Existing records are skipped, so nothing gets duplicated.

If an image file is missing, the site shows `public/images/placeholder.svg` instead.
The demo news and shop items already point at file names like `/images/merch/home-jersey.jpg`.
Drop a file with that name in and it appears.

## API routes added

| Route | Who | What |
| --- | --- | --- |
| `GET /player`, `/player/:id` | everyone | squad, one player |
| `GET /match?status=upcoming,live` or `?status=completed&order=desc` | everyone | fixtures, results |
| `GET /news`, `/news/:id` | everyone | articles, newest first |
| `POST`, `PATCH /:id`, `DELETE /:id` on all three | admin only | create, edit, delete |

All three share `Express/src/routes/crudRoute.js`. Models are in `Express/src/schema/`.
