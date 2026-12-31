# Database
Every record also has `owner` (ref User), createdAt, updatedAt. Sessions are kept in `sessions`.

## User
name, email (unique), password (bcrypt hash), role

## Event
title, venue, date, seats, booked

## Registration
event, attendee, phone
