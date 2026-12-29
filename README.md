# KYAU CSE Class Routine Management System (MERN)

Khwaja Yunus Ali University · Department of CSE · pre-loaded with the **Summer-2026 routine (v1.5)**.

**Stack:** MongoDB · Express · React (Vite) · Node.js · JWT auth

## Run it

Requirements: Node 18+ and MongoDB (local install, Atlas, or `docker compose up -d`).

```bash
npm run install:all                      # installs root, server and client deps
cp server/.env.example server/.env       # edit JWT_SECRET etc.
docker compose up -d                     # optional: starts MongoDB on :27017
npm run dev                              # API :5000 + web app http://localhost:5173
```

The first start seeds the database automatically (batches, 23 teachers, courses, 143 classes, Tuesday events, accounts).
Re-seed from scratch any time with `npm run seed` (wipes routine data and non-student accounts).

No MongoDB at hand? Set `MONGO_URI=memory` in `server/.env` for a throw-away in-memory database (downloads a mongod binary on first run; data is lost on restart).

Production: `npm run build && npm start` — Express serves the built React app and the API on one port (5000).

## Default logins (change them!)

| Role | Login | Password |
|---|---|---|
| Admin | `admin@kyau.edu.bd` | `Admin@123` |
| Teacher | `<initials>@kyau.edu.bd` e.g. `jms@kyau.edu.bd`, `iht@kyau.edu.bd` | `Teacher@123` |
| Student | self sign-up (pick batch / section) | your choice |

## Features

**Students** – sign up with batch/section, see today's classes (with cancellations and makeup info), weekly routine, notices, free-room finder, print/PDF.
**Teachers** – personal weekly schedule, today's classes, cancel a class for a specific date with reason + makeup info, post notices to a batch or everyone.
**Admin (routine committee)** – add/edit/delete classes with automatic **conflict detection** (teacher, room, batch/section/lab group, Tuesday events; "Save anyway" override), manage teachers, courses, batches, Tuesday events, routine version info, users and roles, password resets.
**Everyone** – browse routine by batch, teacher or room; free rooms by day and slot.

## Project layout

```
server/src  config, db, models/, routes/ (auth, routine, admin), middleware/auth.js,
            utils/conflicts.js, data/routineData.js (the routine) + seed.js
client/src  pages/ (Home, Routine, FreeRooms, Notices, Cancellations, Admin*), components/RoutineGrid.jsx
```

## Notes on the seeded data

* Time slots: 08:30, 09:50, 11:10, 12:30, 01:50, 03:10 (80 min each, ends 04:30 PM); Sunday–Thursday.
* The PDF only prints titles for 7 courses; add the other titles under **Data → Courses**.
* The routine was transcribed from the PDF layout. A few cells (mainly multi-slot labs) were hard to place exactly — check them against the official PDF and fix in **Manage classes**. Three cells that clashed on teacher/room were shifted to the nearest free slot (Sun CSE 22-A 1109, Wed CSE 21 1204 L2, Thu CSE 22-B 1106).
