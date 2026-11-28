# Database roles

## `trustlink_app` (API service role)

The Rust API must NOT connect as `postgres.*` — that role bypasses Row Level
Security, which would silently disable all policies in `migrations/0001_init.sql`.

`trustlink_app` is a least-privilege login role:

- `NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS`
- `USAGE` on schema `public`
- `SELECT, INSERT, UPDATE, DELETE` on all current and future tables
- `USAGE, SELECT` on sequences
- `EXECUTE` on all functions (required for `app_current_user_id()` /
  `is_agreement_participant()`)

Its password is **never committed** — it lives only in `services/api/.env`
(`DATABASE_URL`). To rotate: `alter role trustlink_app with password '...'`
via the Supabase SQL editor as `postgres`, then update `.env`.

## RLS context convention

The API sets a transaction-scoped setting before running user-scoped queries:

```sql
set local app.user_id = '<profile uuid>';
```

`app_current_user_id()` reads it; when unset, all policies fail closed.
Internal jobs/workers run queries **without** `app.user_id` — policies that
admit `app_current_user_id() is null` are intentionally service-only paths.
