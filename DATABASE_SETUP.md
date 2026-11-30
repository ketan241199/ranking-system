# Database Setup Guide

This document outlines the database schema, tables, constraints, indexes, Row Level Security (RLS) policies, and verification steps for the Ranking System backend powered by PostgreSQL / Supabase.

---

## 🚀 How to Apply the Schema

1. Go to your **Supabase Project Dashboard**.
2. Navigate to **SQL Editor** in the left sidebar.
3. Click **New Query**.
4. Paste the full SQL script below and click **Run**.

---

## 📜 Complete SQL Schema Script

```sql
-- ==========================================
-- 1. USERS
-- ==========================================

CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    auth_user_id UUID UNIQUE
        REFERENCES auth.users(id) ON DELETE SET NULL,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    is_simulated BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 2. POINT EVENTS
-- ==========================================

CREATE TABLE public.point_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,

    points INTEGER NOT NULL CHECK (points <> 0),

    event_type VARCHAR(30) NOT NULL
        CHECK (
            event_type IN (
                'registration',
                'login',
                'activity',
                'bonus',
                'deduction',
                'reversal'
            )
        ),

    idempotency_key VARCHAR(150) UNIQUE,

    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    metadata JSONB NOT NULL DEFAULT '{}'::JSONB
);


-- ==========================================
-- 3. LEADERBOARD SNAPSHOTS
-- ==========================================

CREATE TABLE public.leaderboard_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    period_type VARCHAR(20) NOT NULL
        CHECK (
            period_type IN (
                'daily',
                'weekly',
                'monthly'
            )
        ),

    period_start TIMESTAMPTZ NOT NULL,

    period_end TIMESTAMPTZ NOT NULL,

    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_period
        CHECK (period_end > period_start),

    CONSTRAINT unique_snapshot
        UNIQUE (period_type, period_start)
);


-- ==========================================
-- 4. LEADERBOARD ENTRIES
-- ==========================================

CREATE TABLE public.leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    snapshot_id UUID NOT NULL
        REFERENCES public.leaderboard_snapshots(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.users(id)
        ON DELETE CASCADE,

    rank INTEGER NOT NULL CHECK (rank > 0),

    points BIGINT NOT NULL,

    CONSTRAINT unique_snapshot_user
        UNIQUE (snapshot_id, user_id)
);


-- ==========================================
-- 5. CRON JOB LOGS
-- ==========================================

CREATE TABLE public.cron_job_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    job_name VARCHAR(100) NOT NULL,

    status VARCHAR(20) NOT NULL
        CHECK (
            status IN (
                'running',
                'completed',
                'failed'
            )
        ),

    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    completed_at TIMESTAMPTZ,

    processed_count INTEGER NOT NULL DEFAULT 0,

    error TEXT
);


-- ==========================================
-- 6. INDEXES
-- ==========================================

-- Users
CREATE INDEX idx_users_created_at
ON public.users(created_at);

CREATE INDEX idx_users_simulated
ON public.users(is_simulated);

-- Point events
CREATE INDEX idx_point_events_user
ON public.point_events(user_id);

CREATE INDEX idx_point_events_occurred_at
ON public.point_events(occurred_at);

CREATE INDEX idx_point_events_time_user
ON public.point_events(occurred_at, user_id);

CREATE INDEX idx_point_events_user_time
ON public.point_events(user_id, occurred_at DESC);

CREATE INDEX idx_point_events_type
ON public.point_events(event_type);

-- Leaderboard snapshots
CREATE INDEX idx_snapshots_period
ON public.leaderboard_snapshots(period_type, period_start DESC);

-- Leaderboard entries
CREATE INDEX idx_entries_snapshot_rank
ON public.leaderboard_entries(snapshot_id, rank);

CREATE INDEX idx_entries_user
ON public.leaderboard_entries(user_id);

-- Cron logs
CREATE INDEX idx_cron_logs_job_started
ON public.cron_job_logs(job_name, started_at DESC);


-- ==========================================
-- 7. ENABLE ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.point_events ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.leaderboard_snapshots ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cron_job_logs ENABLE ROW LEVEL SECURITY;


-- ==========================================
-- 8. VERIFY TABLES
-- ==========================================

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;


-- ==========================================
-- 9. VERIFY INDEXES
-- ==========================================

SELECT
    tablename,
    indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

---

## 📊 Schema Overview

| Table | Purpose | Key Constraints |
|---|---|---|
| `public.users` | Stores user profiles and simulation flags. Links to Supabase Auth (`auth.users`). | Unique email, foreign key to `auth.users(id)`. |
| `public.point_events` | Append-only ledger of point transactions. | `points <> 0`, enum check for `event_type`, unique `idempotency_key`. |
| `public.leaderboard_snapshots` | Metadata for periodic leaderboard rankings (daily, weekly, monthly). | Unique `(period_type, period_start)`, `period_end > period_start`. |
| `public.leaderboard_entries` | User ranks and score values within a snapshot. | Unique `(snapshot_id, user_id)`, `rank > 0`. |
| `public.cron_job_logs` | Execution history and debugging logs for background jobs. | Status check `('running', 'completed', 'failed')`. |
