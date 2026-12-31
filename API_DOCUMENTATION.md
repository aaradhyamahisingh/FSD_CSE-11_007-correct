# API
Base `/api`. All except auth need a session cookie.

- POST /auth/register, /auth/login, /auth/logout
- GET /auth/me, /stats

## transactions
- GET /transactions?q=&filter=&page=&limit=
- POST /transactions (logged in, scoped)
- PUT /transactions/:id (logged in, scoped)
- DELETE /transactions/:id (logged in, scoped)

## budgets
- GET /budgets?q=&filter=&page=&limit=
- POST /budgets (logged in, scoped)
- PUT /budgets/:id (logged in, scoped)
- DELETE /budgets/:id (logged in, scoped)
