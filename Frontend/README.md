# MovieBookingApp — Frontend

React frontend for the Spring Boot MovieBookingApplication backend.

## Setup

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` by default and expects the backend at
`http://localhost:8080` (configured in `.env` via `VITE_API_BASE_URL`).

## Before you run it

1. **Start the backend first.** Make sure MySQL is running and
   `application.yml` has the right DB credentials, then start the Spring Boot app
   (default port 8080).
2. **CORS**: the backend's `SecurityConfig` now allows `http://localhost:5173`
   and `http://localhost:3000` as origins. If you run the frontend on a
   different port, add it to the `allowedOrigins` list in `SecurityConfig.java`.
3. **Register an account** via the Sign up page before logging in — there's
   no seed data, so the movie list will be empty until an admin adds movies
   (see below).

## Creating an admin user

The `/api/admin/registeradminuser` endpoint is itself protected by
`ROLE_ADMIN`, meaning you can't create the *first* admin through the API —
that's a chicken-and-egg problem in the current backend. Easiest fix for
local dev: register a normal user through the app, then manually add the
`ROLE_ADMIN` role to that user's row in the `users` roles table in MySQL, e.g.:

```sql
INSERT INTO user_roles (user_id, roles) VALUES (<your_user_id>, 'ROLE_ADMIN');
```

(Table/column names depend on how Hibernate generated your `@ElementCollection`
table — check your DB schema; it's typically named after the entity + field,
like `user_roles`.) Once the user has `ROLE_ADMIN`, log out and back in to
get a fresh JWT with that role, and you'll see the **Admin** tab in the navbar.

## What's included

- **Home** — browse/search/filter movies (public)
- **Movie details** — showtimes grouped by date (public)
- **Booking** — theater-style seat map, select seats, book, confirm/cancel
  (requires login)
- **Login / Register**
- **My Bookings** — view and cancel your bookings
- **Admin** — add movies, theaters, and schedule shows (requires `ROLE_ADMIN`)

## Notes on backend fixes made alongside this frontend

While wiring this up, a few backend bugs were fixed (see the updated
`MovieBookingApp-backend-fixed.zip`):

- `User`, `Booking`, `LoginRequestDTO`, `RegisterRequestDTO` had stray
  auto-generated getter/setter overrides that silently discarded data
  (usernames, passwords, booking status, etc. were never actually saved).
- `MovieController` had a `hashRole` typo instead of `hasRole`.
- `TheaterController.updatetheater` and `BookingController`'s confirm/cancel
  endpoints had malformed `@PathVariable` mappings.
- CORS support was added so the browser doesn't block requests from the
  frontend's origin.
- `LoginResponseDTO` now also returns `userId`, since the frontend needs it
  to create bookings.
