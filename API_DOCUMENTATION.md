# API
Base `/api`. All except auth need a session cookie.

- POST /auth/register, /auth/login, /auth/logout
- GET /auth/me, /stats

## tickets
- GET /tickets?q=&filter=&page=&limit=
- POST /tickets (logged in, scoped)
- PUT /tickets/:id (admin only)
- DELETE /tickets/:id (admin only)

## replies
- GET /replies?q=&filter=&page=&limit=
- POST /replies (logged in, scoped)
- DELETE /replies/:id (admin only)
