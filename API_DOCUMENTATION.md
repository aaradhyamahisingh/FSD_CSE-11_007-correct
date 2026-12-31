# API
Base `/api`. All except auth need a session cookie.

- POST /auth/register, /auth/login, /auth/logout
- GET /auth/me, /stats

## books
- GET /books?q=&filter=&page=&limit=
- POST /books (admin only)
- PUT /books/:id (admin only)
- DELETE /books/:id (admin only)

## loans
- GET /loans?q=&filter=&page=&limit=
- POST /loans (admin only)
- POST /loans/:id/action (return book, admin)
