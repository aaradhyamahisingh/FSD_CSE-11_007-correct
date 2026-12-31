# API
Base `/api`. All except auth need a session cookie.

- POST /auth/register, /auth/login, /auth/logout
- GET /auth/me, /stats

## events
- GET /events?q=&filter=&page=&limit=
- POST /events (admin only)
- PUT /events/:id (admin only)
- DELETE /events/:id (admin only)

## registrations
- GET /registrations?q=&filter=&page=&limit=
- POST /registrations (logged in, scoped)
- DELETE /registrations/:id (logged in, scoped)
