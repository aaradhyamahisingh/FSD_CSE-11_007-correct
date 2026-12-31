# Database
Every record also has `owner` (ref User), createdAt, updatedAt. Sessions are kept in `sessions`.

## User
name, email (unique), password (bcrypt hash), role

## Transaction
title, type, category, amount, date

## Budget
category, limit
