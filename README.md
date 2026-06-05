# Codex

A collection of projects by Adil.

## Dreaserous Contact Project

Full project for the Dreaserous Productions Contact Page Challenge.

### Structure
- `backend/` : Express.js server + SQLite database
- `frontend/` : Angular project (with contact form + FAQ components)

### How to Run

#### Backend
```bash
cd backend
npm install
node server.js
```
Runs on port 3000.

#### Frontend
```bash
cd frontend
npm install
ng serve --proxy-config proxy.conf.json
```
Runs on port 4200.

### Access
Open http://localhost:4200 (or Codespaces port preview).

### Features
- Contact form with validation (name, email, subject, message)
- FAQ section (expand/collapse + search)
- Mobile responsive
- Dark mode toggle
- Proper error handling and user feedback throughout
