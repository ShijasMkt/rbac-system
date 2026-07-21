# RBAC System — Full Stack Technical Assessment

A complete **User Management & Role-Based Access Control (RBAC)** system built with Django REST Framework on the backend and React + Vite on the frontend.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [Design Decisions](#design-decisions)
- [Assumptions](#assumptions)
- [Screenshots](#screenshots)

---

## Features

- JWT-based authentication (access + refresh tokens)
- Role-based access control using Django Groups (Admin / User)
- Custom User model with full profile fields
- Admin Dashboard — create users, assign roles, delete users, view role stats
- User Dashboard — view profile and permissions
- Protected routes with automatic role-based redirection
- Axios interceptors for token auto-refresh and unauthorized handling
- Reusable DRF permission classes
- Seed command to auto-create the admin account

---

## Technology Stack

### Backend

| Component          | Technology                          |
|--------------------|-------------------------------------|
| Framework          | Django 4.2+                         |
| API                | Django REST Framework               |
| Database           | PostgreSQL                          |
| Authentication     | djangorestframework-simplejwt       |
| RBAC               | Django Groups + Permissions         |
| Environment Config | python-decouple                     |
| CORS               | django-cors-headers                 |

### Frontend

| Component         | Technology         |
|-------------------|--------------------|
| Framework         | React 19           |
| Build Tool        | Vite 8             |
| Styling           | TailwindCSS 4      |
| Routing           | React Router 7     |
| HTTP Client       | Axios              |
| State Management  | Context API        |

---

## Folder Structure

```
rbac/
├── README.md
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env
│   ├── rbac_project/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── users/
│       ├── __init__.py
│       ├── admin.py
│       ├── apps.py
│       ├── models.py
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       ├── permissions.py
│       ├── migrations/
│       └── management/
│           └── commands/
│               └── seed_admin.py
└── rbac-frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── eslint.config.js
    ├── public/
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── axios.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Layout.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── AdminDashboard.jsx
            ├── UserDashboard.jsx
            ├── UnauthorizedPage.jsx
            └── NotFoundPage.jsx
```

---

## Prerequisites

- **Python** 3.10+
- **Node.js** 18+
- **PostgreSQL** 14+
- **pip** (Python package manager)
- **npm** (Node package manager)

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd rbac
```

### 2. Backend Setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create the PostgreSQL database
createdb rbac

# Configure environment variables in .env
# (update DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT as needed)

# Run migrations
python manage.py makemigrations users
python manage.py migrate

# Seed the admin user and groups
python manage.py seed_admin

# Start the development server
python manage.py runserver
```

The backend runs at **http://127.0.0.1:8000**.

### 3. Frontend Setup

```bash
cd rbac-frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend runs at **http://localhost:5173** and proxies `/api` requests to the backend.

### 4. Default Admin Credentials

| Field    | Value    |
|----------|----------|
| Username | `admin`  |
| Password | `admin123` |

---

## API Documentation

All endpoints are prefixed with `/api/`.

### Authentication

| Method | Endpoint                    | Body                          | Auth   | Description              |
|--------|-----------------------------|-------------------------------|--------|--------------------------|
| POST   | `/api/auth/login/`          | `{ username, password }`      | None   | Returns JWT tokens       |
| POST   | `/api/auth/token/refresh/`  | `{ refresh }`                 | None   | Returns a new access token|

### Users (Admin only)

| Method | Endpoint            | Body                                                      | Description             |
|--------|---------------------|-----------------------------------------------------------|-------------------------|
| GET    | `/api/users/`       | —                                                         | List all users          |
| POST   | `/api/users/`       | `{ username, email, password, first_name, last_name }`    | Create a new user       |
| DELETE | `/api/users/{id}/`  | —                                                         | Delete a user by ID     |

### Roles (Admin only)

| Method | Endpoint              | Body                              | Description              |
|--------|-----------------------|-----------------------------------|--------------------------|
| POST   | `/api/roles/assign/`  | `{ user_id, group_name }`         | Assign a role to a user  |
| GET    | `/api/roles/`         | —                                 | List all roles           |

### Permissions

| Method | Endpoint                | Auth   | Description                      |
|--------|-------------------------|--------|----------------------------------|
| GET    | `/api/me/permissions/`  | Any    | Get current user's groups/perms   |

### Response Examples

**Login — 200 OK**
```json
{
  "access": "eyJ...",
  "refresh": "eyJ...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "first_name": "Admin",
    "last_name": "User",
    "is_active": true,
    "is_staff": true
  }
}
```

**My Permissions — 200 OK**
```json
{
  "username": "admin",
  "groups": ["Admin"],
  "permissions": ["users.add_user", "users.change_user", "users.delete_user"]
}
```

---

## Design Decisions

- **Custom User model** — Extends `AbstractUser` from the start to avoid migration headaches if fields are added later.
- **Django Groups for RBAC** — Uses Django's built-in `Group` and `Permission` system rather than rolling a custom solution. This keeps RBAC maintainable and integrates with DRF's permission framework.
- **Reusable permission classes** — `IsAdmin`, `IsUser`, and `IsAdminOrReadOnly` are defined in a dedicated `permissions.py` and can be applied to any view.
- **Axios interceptors** — The frontend attaches the JWT automatically and handles token refresh transparently. If the refresh fails, the user is redirected to login.
- **Context API for auth state** — Lightweight and sufficient for this scope; avoids adding Redux or Zustand overhead.
- **Vite proxy** — The dev server proxies `/api` to Django so the frontend and backend share the same origin during development, avoiding CORS issues locally.
- **Seed management command** — `seed_admin` creates both groups and the default admin in one step, runnable after every fresh migration.
- **No bonus features** — Docker, Redis, Celery, WebSockets, OAuth, email verification, and other extras are intentionally excluded per the assessment requirements.

---

## Assumptions

- PostgreSQL is available locally with the credentials in `backend/.env`.
- The admin seed command is run once after the initial migration.
- Users assigned to the **Admin** group have full user-management permissions.
- New users are automatically placed in the **User** group upon creation.
- JWT access tokens expire in 30 minutes; refresh tokens expire in 1 day.
- The frontend is the sole consumer of the API (no third-party clients).

---

## Screenshots

> Screenshots will be added here after visual testing.
