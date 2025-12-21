# Node Backend – Mehfil

## Purpose
Acts as the API layer between frontend and C++ backend.

## Tech Used
- Node.js
- Express
- JSON-based storage
- Middleware for validation

## Key Files
- server.js – Main entry point
- routes/ – API route definitions
- middleware/ – Auth & validation
- data/auth.json – Persistent user storage

## Important APIs
- POST /api/auth/login
- POST /api/auth/signup
- GET /api/suggestions
- POST /api/connect
- GET /api/user/stats

## Why Node Backend?
- Handles HTTP requests
- Connects frontend with native C++ logic
- Manages session and persistence
