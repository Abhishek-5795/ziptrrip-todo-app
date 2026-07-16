# Ziptrrip Todo App

A full-stack Todo management application built as part of the Ziptrrip developer assignment. It is a **true Multi-Page Application (MPA)** with a **Node.js + TypeScript + Express + MongoDB** backend, a **React + Vite** frontend, and **JWT-based authentication**, so that every user only ever sees their own todos.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Features](#features)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [API Reference](#api-reference)
9. [Data Models](#data-models)
10. [Testing](#testing)
11. [Postman Collection](#postman-collection)
12. [Design Decisions & Architecture Notes](#design-decisions--architecture-notes)
13. [Assignment Checklist](#assignment-checklist)

---

## Overview

The app lets a user register/log in, then create, view, update, and delete todos. Each todo has a title, description, priority, status, due date, and tags, and belongs to exactly one user. There are three distinct pages, each a separate HTML entry point (not client-side routes):

| Page | URL | Purpose |
|---|---|---|
| Todo List | `/` (`index.html`) | Main dashboard — list, filter, search, create, edit, delete todos |
| Todo Detail | `/todo.html?id=<todoId>` | Single todo view, receives the todo's ID as a **query parameter** |
| Auth | `/auth.html` | Login / Register (toggle between the two) |

---


## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Backend runtime | Node.js | JavaScript/TypeScript runtime |
| Backend framework | Express.js | REST API routing & middleware |
| Language | TypeScript | Used across the entire backend for type safety |
| Database | MongoDB + Mongoose | Document DB with schema-level validation |
| Authentication | JWT (`jsonwebtoken`) + `bcryptjs` | Stateless auth, salted password hashing |
| Validation | `express-validator` | Declarative request validation on every route |
| Frontend library | React 18 | Component-based UI |
| Build tool | Vite | Multi-page build (3 HTML entries → 3 bundles) |
| HTTP client | Axios | With request/response interceptors for auth |
| Testing | Jest + Supertest + `mongodb-memory-server` | Fully isolated, in-memory integration tests |
| API documentation / manual testing | Postman Collection | Pre-built collection with all endpoints |
| IDs | `uuid`, MongoDB `ObjectId` | |

---

## Project Structure

```
todo-app/
├── backend/
│   ├── src/
│   │   ├── app.ts                     # Express app: middleware, routes, error handling, server bootstrap
│   │   ├── config/
│   │   │   └── db.ts                  # MongoDB connection (Mongoose)
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts     # requireAuth — verifies JWT, attaches userId to request
│   │   ├── models/
│   │   │   ├── user.model.ts          # User schema (name, email, hashed password)
│   │   │   └── todo.model.ts          # Todo schema (title, description, priority, status, dueDate, tags, userId)
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts     # register / login / me
│   │   │   └── todo.controller.ts     # CRUD + stats + filters + bulk delete
│   │   ├── routes/
│   │   │   ├── auth.routes.ts         # /api/auth/*
│   │   │   └── todo.routes.ts         # /api/todos/*  (all protected by requireAuth)
│   │   └── tests/
│   │       └── todo.test.ts           # Jest + Supertest integration tests (auth + todos)
│   ├── tsconfig.json
│   ├── package.json
│   ├── DOCS.md                        # Backend-specific architecture notes
│   └── .env                           # Local environment config (not committed)
│
├── frontend/
│   ├── index.html                     # MPA entry 1 → Todo list page
│   ├── todo.html                      # MPA entry 2 → Todo detail page
│   ├── auth.html                      # MPA entry 3 → Login / Register page
│   ├── vite.config.js                 # Multi-page rollup config (3 inputs)
│   ├── src/
│   │   ├── main.jsx                   # Bootstraps TodoList (auth-guarded)
│   │   ├── todo-main.jsx              # Bootstraps TodoDetail (auth-guarded)
│   │   ├── auth-main.jsx              # Bootstraps Auth (redirects if already logged in)
│   │   ├── index.css                  # Design system: tokens, typography, components
│   │   ├── api/
│   │   │   ├── auth.js                # register/login/logout, session storage, requireAuth guard
│   │   │   └── todos.js               # Axios instance + JWT interceptor for all todo requests
│   │   └── pages/
│   │       ├── TodoList.jsx           # Page 1 UI + logic
│   │       ├── TodoDetail.jsx         # Page 2 UI + logic
│   │       └── Auth.jsx               # Page 3 UI + logic
│   └── package.json
│
└── postman/
    └── ziptrrip-todos.postman_collection.json   # Full Postman collection (Auth + Todos)
```

---

## Features

### 🔐 Authentication
- Register and login with **JWT** (7-day token expiry).
- Passwords are **hashed with bcrypt** before being stored — never saved in plain text.
- Every todo document stores a `userId`, so users can only ever read/update/delete **their own** todos.
- Protected pages (`/`, `/todo.html`) automatically redirect to `/auth.html` if there is no valid session.
- If a token expires or becomes invalid, the app automatically clears the session and redirects to login.
- `GET /api/auth/me` returns the currently authenticated user.

### 📝 Todo Management (CRUD)
- Create, read, update, and delete todos.
- Each todo has: `title`, `description`, `priority` (low/medium/high), `status` (pending/in-progress/completed), `dueDate`, and `tags`.
- **Filter** by status and priority.
- **Search** todos by title (case-insensitive).
- **Sort** by any field (default: newest first).
- Quick **status-only update** endpoint (for fast checkbox/select interactions without re-sending the whole todo).
- **Bulk delete** all completed todos in one action.
- Overdue detection on the frontend (a due date in the past on a non-completed todo is flagged).
- Live **stats** (total / pending / in-progress / completed) and a **progress bar** based on completion %.

### 🖥️ Frontend (3-page MPA)
- **Page 1 — Todo List (`/`):** stats dashboard, progress bar, search + filters, create/edit modal, inline status changes, delete, "clear completed" action.
- **Page 2 — Todo Detail (`/todo.html?id=...`):** reads the todo ID from the **query string**, fetches and displays full todo details (title, description, priority, status, created/updated/due dates, tags), plus status change and delete actions.
- **Page 3 — Auth (`/auth.html`):** single form that toggles between Sign In and Create Account.
- Custom design system — Space Grotesk for headings, Inter for body text, a cohesive color palette (not a default/unstyled look).
- Fully responsive layout.

### ✅ Backend Quality
- **TypeScript throughout** the backend (models, controllers, routes, middleware).
- **express-validator** validation on every write endpoint (register, login, create todo, update todo, update status) — invalid data never reaches the database.
- Centralized error handling and a 404 handler for unknown routes.
- MongoDB **indexes** on `userId + status/priority` and `userId + createdAt` for fast, scoped queries.
- Consistent JSON response shape: `{ success, message?, data/todo/todos/stats, errors? }`.

---

## Getting Started

### Prerequisites
- Node.js v18 or later
- A MongoDB instance — either a local MongoDB server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (see [Environment Variables](#environment-variables) below), then:

```bash
npm run dev
```

The API starts at **`http://localhost:5000`**.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app opens at **`http://localhost:3000`**. Vite proxies all `/api/*` requests to `http://localhost:5000`, so both servers must be running at the same time during development.

If you are not logged in, you will automatically be redirected to `/auth.html`.

### 3. Production Build (frontend)

```bash
cd frontend
npm run build
```

This produces three separate bundles (one per HTML entry point) inside `dist/`.

### 4. Production Build (backend)

```bash
cd backend
npm run build   # compiles TypeScript to dist/
npm start       # runs the compiled server
```

---

## Environment Variables

Create `backend/.env` (in the `backend/` folder — **not** inside `src/`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/ziptrrip-todos
NODE_ENV=development
JWT_SECRET=<a long, random, secret string>
```

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on (default `5000`) |
| `MONGO_URI` | MongoDB connection string (Atlas or local, e.g. `mongodb://localhost:27017/ziptrrip-todos`) |
| `NODE_ENV` | `development`, `production`, or `test` (in `test`, the DB connection is skipped since Jest spins up its own in-memory MongoDB) |
| `JWT_SECRET` | Secret used to sign/verify JWTs — keep this private and never commit it |

> ⚠️ **Never commit `.env` to git.** Add it to `.gitignore` before pushing to your repository. If Atlas is used, whitelist your IP under **Network Access** in the Atlas dashboard, or connections will be refused.

---

## API Reference

Base URL (local): `http://localhost:5000/api`

All Todo endpoints require the header:
```
Authorization: Bearer <JWT token>
```

### Auth Endpoints

| Method | Endpoint | Auth required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create a new account. Returns a JWT + user object. |
| POST | `/api/auth/login` | No | Log in with email + password. Returns a JWT + user object. |
| GET | `/api/auth/me` | Yes | Returns the currently authenticated user. |

**Register — request body**
```json
{ "name": "abhishek", "email": "abhishek@example.com", "password": "password123" }
```
**Register — success response (201)**
```json
{
  "success": true,
  "message": "Account created",
  "token": "<jwt>",
  "user": { "id": "...", "name": "abhishek", "email": "abhishek@example.com" }
}
```

**Login — request body**
```json
{ "email": "abhishek@example.com", "password": "password123" }
```

### Todo Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/todos` | Get all of the current user's todos, with optional filters. Also returns `stats`. |
| GET | `/api/todos/:id` | Get one todo by ID (must belong to the current user). |
| POST | `/api/todos` | Create a new todo. |
| PUT | `/api/todos/:id` | Update a todo (full update). |
| PATCH | `/api/todos/:id/status` | Update only the `status` field. |
| DELETE | `/api/todos/:id` | Delete a single todo. |
| DELETE | `/api/todos/completed/all` | Delete **all** completed todos for the current user. |

**Query parameters — `GET /api/todos`**

| Param | Allowed values | Example |
|---|---|---|
| `status` | `pending`, `in-progress`, `completed` | `?status=pending` |
| `priority` | `low`, `medium`, `high` | `?priority=high` |
| `search` | any string (matches title, case-insensitive) | `?search=groceries` |
| `sort` | any todo field | `?sort=createdAt` |
| `order` | `asc`, `desc` (default `desc`) | `?order=asc` |

**Create Todo — request body**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "high",
  "status": "pending",
  "dueDate": "2026-08-01",
  "tags": ["home", "urgent"]
}
```

**GET /api/todos — success response (200)**
```json
{
  "success": true,
  "stats": { "total": 5, "pending": 2, "inProgress": 1, "completed": 2 },
  "todos": [ /* array of todo objects */ ]
}
```

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Returns `{ status: "ok" }` — useful to verify the server is running. |

### HTTP Status Codes Used

| Code | Meaning |
|---|---|
| 200 | Success (read/update/delete) |
| 201 | Resource created (register, create todo) |
| 400 | Validation error (bad/missing input) |
| 401 | Missing / invalid / expired token, or wrong credentials |
| 404 | Resource or route not found |
| 409 | Conflict — email already registered |
| 500 | Unexpected server error |

---

## Data Models

### User

| Field | Type | Notes |
|---|---|---|
| `name` | String | required, max 60 chars |
| `email` | String | required, unique, lowercased, validated format |
| `password` | String | required, min 6 chars, **hashed with bcrypt**, never returned by default |
| `createdAt` / `updatedAt` | Date | auto-managed by Mongoose timestamps |

### Todo

| Field | Type | Notes |
|---|---|---|
| `title` | String | required, max 100 chars |
| `description` | String | optional, max 500 chars |
| `priority` | `low` \| `medium` \| `high` | default `medium` |
| `status` | `pending` \| `in-progress` \| `completed` | default `pending` |
| `dueDate` | Date | optional |
| `tags` | String[] | optional |
| `userId` | ObjectId (ref `User`) | required — set automatically from the JWT, never trusted from the request body |
| `createdAt` / `updatedAt` | Date | auto-managed by Mongoose timestamps |

**Indexes:** `{ userId, status, priority }` and `{ userId, createdAt }` — keep the most common queries (a user's todos, filtered and sorted) fast as the collection grows.

---

## Testing

Unit/integration tests are written with **Jest + Supertest**, running against an **in-memory MongoDB instance** (`mongodb-memory-server`) — no external database is needed to run the suite, and every test run starts from a clean slate.

### Run the tests

```bash
cd backend
npm test
```

### Test coverage (19 test cases)

**Auth API**
- `POST /api/auth/register`
  - ✅ registers a new user and returns a token
  - ✅ fails with a 409 on duplicate email
  - ✅ fails with a 400 on a password shorter than 6 characters
- `POST /api/auth/login`
  - ✅ logs in successfully with correct credentials
  - ✅ fails with a 401 on wrong password

**Todo API (authenticated)**
- Auth guard
  - ✅ rejects any request without a token (401)
- `POST /api/todos`
  - ✅ creates a todo successfully
  - ✅ fails without a title (400)
  - ✅ fails with an invalid priority value (400)
- `GET /api/todos`
  - ✅ returns only the logged-in user's todos
  - ✅ does **not** return another user's todos (data isolation)
  - ✅ filters todos by status
  - ✅ searches todos by title
- `GET /api/todos/:id`
  - ✅ returns a single todo
  - ✅ returns 404 for a non-existent todo
- `PUT /api/todos/:id`
  - ✅ updates a todo's fields
- `PATCH /api/todos/:id/status`
  - ✅ updates only the status field
- `DELETE /api/todos/:id`
  - ✅ deletes a single todo
- `DELETE /api/todos/completed/all`
  - ✅ deletes all completed todos for the logged-in user, leaving other statuses untouched

---

## Postman Collection

A ready-to-import Postman collection is included at:

```
postman/ziptrrip-todos.postman_collection.json
```

**Contents:**
- **Auth** folder → Register, Login, Get Current User (Me)
- **Health Check**
- **Todos** → Get All Todos, Get Todos (filter by status), Get Todos (search), Get Todo by ID, Create Todo, Update Todo, Update Status Only, Delete Todo, Delete All Completed

**Collection variables** (pre-configured):

| Variable | Default | Purpose |
|---|---|---|
| `baseUrl` | `http://localhost:5000/api` | Base URL for all requests |
| `token` | *(empty)* | Populate after Register/Login to authenticate Todo requests |
| `todoId` | *(empty)* | Populate with a created todo's ID to test single-todo endpoints |

**How to use it:**
1. Open Postman → **Import** → select the JSON file above.
2. Run **Register** (or **Login**) first — copy the returned `token` into the `token` collection variable.
3. Run **Create Todo** — copy the returned todo's `_id` into the `todoId` variable.
4. All other Todo requests will now work out of the box using those variables.

---

## Design Decisions & Architecture Notes

- **Why TypeScript on the backend?** Compile-time type safety, better autocomplete, and fewer runtime surprises as the codebase grows.
- **Why Mongoose over the raw MongoDB driver?** Schema-level validation, cleaner query syntax, and automatic `createdAt`/`updatedAt` timestamps.
- **Why separate controllers from routes?** Single Responsibility Principle — routes only declare method + path + middleware + validation; controllers hold all business logic and are independently testable.
- **Why `express-validator`?** Declarative, per-route validation rules with structured error responses, so invalid data is rejected before it ever reaches the database.
- **Why JWT instead of sessions?** Keeps the API stateless and easy to scale horizontally — no server-side session store required.
- **Why an MPA instead of an SPA?** Directly required by the assignment; implemented with Vite's multi-page build (three HTML entry points, three bundles, no client-side router).
- **Why `mongodb-memory-server` for tests?** Tests run fully isolated and don't touch a real database — safe to run anywhere, including CI, with zero setup.

---

## Assignment Checklist

| Requirement | Status |
|---|---|
| Frontend is a Multi-Page Application (not SPA) | ✅ 3 separate HTML entries via Vite multi-page build |
| Todo list page with features | ✅ Filters, search, sort, stats, progress bar, CRUD |
| Single todo page reads `id` from query parameter | ✅ `/todo.html?id=<todoId>` |
| JavaScript/TypeScript backend server | ✅ Node.js + Express + TypeScript |
| CRUD APIs for todos | ✅ Create, Read (list + single), Update, Delete, + status patch + bulk delete |
| Data persisted in a database | ✅ MongoDB via Mongoose |
| Unit tests (optional, included) | ✅ Jest + Supertest, 19 test cases |
| Postman / REST client files (optional, included) | ✅ Full Postman collection |
| Documentation in `.md` files in the repo | ✅ This `README.md` + `backend/DOCS.md` |
| **Extra:** TypeScript | ✅ |
| **Extra:** Database usage | ✅ MongoDB |
| **Extra:** Code organization | ✅ Layered structure: routes → controllers → models, separate middleware, `api/` layer on the frontend |
| **Extra:** Unit tests | ✅ |
| **Extra:** Postman collection | ✅ |



