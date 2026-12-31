# Database
Every record also has `owner` (ref User), createdAt, updatedAt. Sessions are kept in `sessions`.

## User
name, email (unique), password (bcrypt hash), role

## Ticket
title, category, priority, description, status, assignee

## Reply
ticket, message
