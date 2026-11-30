# Ranking System API

A scalable real-time ranking and point system backend built with Node.js, Express, Supabase (PostgreSQL), and Node-Cron.

## Features

- **Authentication & User Management**: Secure registration, login, and user profile management using Supabase Auth and PostgreSQL.
- **Append-Only Point Ledger**: Event-driven point awards (`registration`, `login`, `activity`) with idempotency guarantees.
- **Automated Background Jobs**:
  - **Daily Simulation Job**: Simulates new user onboarding and welcome points once per day.
  - **Activity Points Job**: Awards activity points every 2 minutes with automated tracking in `cron_job_logs`.
- **API Documentation**: Interactive OpenAPI / Swagger UI documentation at `/api-docs`.
- **Input Validation & Security**: Built with Zod schemas and standard error handling.

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express 5
- **Database**: Supabase / PostgreSQL
- **Scheduling**: Node-Cron
- **Documentation**: Swagger UI Express / Swagger JSDoc
- **Validation**: Zod

## Getting Started

### 1. Prerequisites
- Node.js >= 18
- Supabase project

### 2. Environment Setup
Copy the environment example file:
```bash
cp .env.example .env
```
Fill in your Supabase credentials:
```env
PORT=3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your_supabase_secret_service_role_key
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_anon_key
```

### 3. Database Schema Setup
Execute the SQL schema in your Supabase SQL Editor. See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for table definitions, constraints, indexes, and RLS policies.

### 4. Install Dependencies & Run
```bash
npm install

# Start development server with hot-reload
npm run dev

# Or start production server
npm start
```

### 5. API Documentation
Once the server is running, navigate to:
```
http://localhost:3000/api-docs
```
