# Database
Every record also has `owner` (ref User), createdAt, updatedAt. Sessions are kept in `sessions`.

## User
name, email (unique), password (bcrypt hash), role

## Book
title, author, category, copies, available

## Loan
book, borrowerEmail, dueDate, returnedAt, status, fine
