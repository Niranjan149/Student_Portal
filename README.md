# StudySpace — Student Studies Portal

A small full-stack portal for organizing study resources by subject. The React interface supports searching/filtering the library and adding or removing entries; the Express API stores them in MySQL.

## Requirements

- Node.js 18 or newer
- MySQL 8 or compatible MySQL server

## Setup

1. Run the SQL in `database/schema.sql` using your MySQL client. This creates the `student_portal` database, the resource table, and a few sample rows.
2. Copy `server/.env.example` to `server/.env`.
3. Set `DB_USER=root` and enter your own local MySQL password as `DB_PASSWORD` in `server/.env`. The actual password is intentionally not stored in the project. Keep `.env` private; it is ignored by Git.
4. From the project root, install dependencies with `npm install` and `npm install --prefix server` and `npm install --prefix client`.
5. Start MySQL, then run `npm run dev` from the project root.
6. Open the Vite address shown in the terminal (normally `http://localhost:5173`). The API runs on `http://localhost:4000`.

## Features

- Browse, search, and filter study resources by subject
- Add resources with a title, subject, type, description, and optional link
- Delete resources from the library
- MySQL-backed REST API with create, read, update, and delete endpoints

## API

- `GET /api/health` — API health check
- `GET /api/resources` — list resources
- `POST /api/resources` — create a resource
- `PUT /api/resources/:id` — update a resource
- `DELETE /api/resources/:id` — delete a resource

The API expects JSON for create/update requests. `title`, `subject`, and `type` are required.
