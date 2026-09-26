# Netflix-clone

A full-stack Netflix-inspired streaming app with a Node.js/Express backend, MongoDB storage, and a static frontend.

## Features

- Netflix-style landing page and sections
- Login, signup, and subscription flows
- Personalized movie recommendations stored per email
- In-memory MongoDB for local development
- One-command startup from the project root

## Prerequisites

- Node.js 18+
- npm
- Python 3 (used by the frontend static server in this repo)

## Quick start

1. Open a terminal in the project root.
2. Install the backend dependencies:
   npm install --prefix backend
3. Start the app:
   npm start

This launches:
- the backend on http://localhost:5000
- the frontend on http://localhost:8000

## Alternative root commands

- Install backend dependencies:
  npm run install:backend
- Run tests:
  npm test
- Start app without npm scripts:
  node start.js

## Project structure

- frontend/: static HTML, CSS, and JavaScript for the Netflix-like UI
- backend/: Express API, Mongo model definitions, and tests
- start.js: starts both backend and frontend services together

## Notes

- The backend uses an in-memory MongoDB instance automatically when no MONGO_URI is set.
- If you want to use a real MongoDB database, set MONGO_URI in the backend environment before starting the server.
- The app is designed for local development/demo use.
