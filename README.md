# Finance Dashboard Backend

Node.js + Express + Prisma + PostgreSQL backend for a finance dashboard with role-based access control.

## Stack
- **Runtime**: Node.js 18+
- **Framework**: Express
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: JWT (jsonwebtoken)
- **Validation**: Zod
- **Password hashing**: bcryptjs

## Setup

1. Clone the repo and install dependencies
```bash
npm install
```

2. Create a PostgreSQL database named `finance_db`

3. Copy `.env.example` to `.env` and fill in your values

4. Run migrations and seed
```bash
npx prisma migrate dev
node prisma/seed.js
```

5. Start the dev server
```bash
npm run dev
```

## Roles & Permissions

| Action                  | VIEWER | ANALYST | ADMIN |
|-------------------------|--------|---------|-------|
| Login / Register        | ✓      | ✓       | ✓     |
| View records            | ✓      | ✓       | ✓     |
| Create / update records | ✗      | ✓       | ✓     |
| Delete records          | ✗      | ✗       | ✓     |
| Dashboard summary       | ✗      | ✓       | ✓     |
| Manage users            | ✗      | ✗       | ✓     |

## API Endpoints

### Auth
| Method | Path           | Auth | Description        |
|--------|----------------|------|--------------------|
| POST   | /auth/register | No   | Register new user  |
| POST   | /auth/login    | No   | Login, returns JWT |

**Example Request (Register):**
```json
{
  "email": "test@example.com",
  "password": "password123",
  "name": "Jane Analyst",
  "role": "ANALYST"
}
```

**Example Response (Login/Register):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": { "id": "cls123...", "email": "test@example.com", "name": "Jane Analyst", "role": "ANALYST" }
  }
}
```

### Users
| Method | Path              | Role       | Description         |
|--------|-------------------|------------|---------------------|
| GET    | /users            | Admin      | List all users      |
| GET    | /users/:id        | Self/Admin | Get user by id      |
| PATCH  | /users/:id/role   | Admin      | Change user role    |
| PATCH  | /users/:id/status | Admin      | Activate/deactivate |
| DELETE | /users/:id        | Admin      | Delete user         |

**Example Response (GET /users):**
```json
{
  "success": true,
  "data": {
    "users": [
      { "id": "cls123...", "email": "admin@finance.com", "name": "Admin User", "role": "ADMIN", "status": "ACTIVE" }
    ],
    "meta": { "page": 1, "limit": 10, "total": 3, "totalPages": 1 }
  }
}
```

### Records
| Method | Path         | Role           | Query Params                          |
|--------|--------------|----------------|---------------------------------------|
| POST   | /records     | Analyst, Admin | —                                     |
| GET    | /records     | All            | type, category, from, to, page, limit |
| GET    | /records/:id | All            | —                                     |
| PATCH  | /records/:id | Analyst, Admin | —                                     |
| DELETE | /records/:id | Admin          | —                                     |

**Example Request (POST /records):**
```json
{
  "amount": 2500,
  "type": "INCOME",
  "category": "Freelance",
  "date": "2024-10-15T10:00:00Z",
  "notes": "Consulting work"
}
```

**Example Response (GET /records):**
```json
{
  "success": true,
  "data": {
    "records": [
      {
        "id": "clk987...",
        "amount": "2500",
        "type": "INCOME",
        "category": "Freelance",
        "date": "2024-10-15T10:00:00.000Z",
        "createdBy": { "id": "cls123...", "name": "Jane Analyst" }
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

### Dashboard
| Method | Path                  | Role           | Query Params |
|--------|-----------------------|----------------|--------------|
| GET    | /dashboard/summary    | Analyst, Admin | —            |
| GET    | /dashboard/categories | Analyst, Admin | —            |
| GET    | /dashboard/recent     | All            | limit        |
| GET    | /dashboard/trends     | Analyst, Admin | year         |

**Example Response (GET /dashboard/summary):**
```json
{
  "success": true,
  "data": {
    "totalIncome": 12500.00,
    "totalExpenses": 4350.50,
    "netBalance": 8149.50
  }
}
```

**Example Response (GET /dashboard/trends?year=2024):**
```json
{
  "success": true,
  "data": [
    { "month": 1, "monthName": "Jan", "income": 5000, "expense": 1200, "net": 3800 },
    { "month": 2, "monthName": "Feb", "income": 5800, "expense": 1500, "net": 4300 }
  ]
}
```

## Assumptions
- Soft delete on `FinancialRecord`: deleted records are hidden from all queries but not removed from DB
- Inactive users cannot log in even with a valid token
- Analysts can update their own records; only admins can delete any record
- JWT expiry is 7 days; no refresh token is implemented (out of scope)
