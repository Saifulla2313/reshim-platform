# pgAdmin - Database Setup Guide

Complete guide for setting up Reshim database using pgAdmin 4

---

## Method 1: Execute Complete SQL File (Recommended)

### Step 1: Open pgAdmin 4

1. Launch pgAdmin 4
2. Connect to your PostgreSQL server
3. Enter password: `Saifulla23`

### Step 2: Create Database (if not created yet)

1. Right-click on **Databases** (in left panel)
2. Select **Create** → **Database...**
3. Fill in:
   - Database: `reshim_production`
   - Owner: `postgres`
   - Encoding: `UTF8`
4. Click **Save**

### Step 3: Open Query Tool

1. Click on `reshim_production` database (in left panel)
2. Click **Tools** → **Query Tool** (or press F5)

### Step 4: Load SQL File

**Option A: Copy-Paste**
1. Open file: `backend/database_setup_complete.sql`
2. Select All (Ctrl+A) and Copy (Ctrl+C)
3. Paste into Query Tool (Ctrl+V)
4. Click **Execute** button (▶️) or press F5

**Option B: Open File**
1. In Query Tool, click **File** icon (📁)
2. Browse to: `backend/database_setup_complete.sql`
3. Click **Open**
4. Click **Execute** button (▶️) or press F5

### Step 5: Verify Execution

Check the **Messages** tab at the bottom:
- Should see: `Query returned successfully`
- No error messages

### Step 6: Verify Tables Created

1. In left panel: `reshim_production` → **Schemas** → **public** → **Tables**
2. Right-click on **Tables** → **Refresh**
3. You should see 8 tables:
   - users
   - categories
   - tasks
   - offers
   - reviews
   - notifications
   - refresh_tokens
   - password_reset_tokens

---

## Method 2: Execute Individual Migration Files

If you prefer to run migrations one by one:

### Files to execute in order:

```
backend/src/database/migrations/
├── 001_create_users_table.sql
├── 002_create_categories_table.sql
├── 003_create_tasks_table.sql
├── 004_create_offers_table.sql
├── 005_create_reviews_table.sql
├── 006_create_notifications_table.sql
├── 007_create_refresh_tokens_table.sql
├── 008_create_password_reset_tokens_table.sql
└── 009_alter_tasks_add_status_fields.sql

backend/src/database/seeds/
└── 001_seed_categories.sql
```

### For each file:

1. Open Query Tool (Tools → Query Tool)
2. Click **File** icon → Browse to migration file
3. Click **Execute** (▶️)
4. Wait for "Query returned successfully"
5. Move to next file

---

## Method 3: Using psql Command Line

If you prefer command line:

```bash
# Navigate to backend directory
cd backend

# Set password
$env:PGPASSWORD = "Saifulla23"

# Execute complete setup
psql -U postgres -d reshim_production -f database_setup_complete.sql

# Or execute individual files
psql -U postgres -d reshim_production -f src/database/migrations/001_create_users_table.sql
psql -U postgres -d reshim_production -f src/database/migrations/002_create_categories_table.sql
# ... and so on
```

---

## Verify Database Setup

### Check Tables

In Query Tool, run:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

Should return 8 tables.

### Check Categories Data

```sql
SELECT * FROM categories ORDER BY name;
```

Should return 20 categories.

### Check Triggers

```sql
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;
```

Should show multiple triggers for rating calculations and updated_at.

### Check Indexes

```sql
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

Should show 15+ indexes.

---

## Troubleshooting

### Error: "database does not exist"

**Solution:**
1. Create database first (see Step 2 above)
2. Then execute SQL

### Error: "relation already exists"

**Solution:**
- This is OK! The scripts use `CREATE TABLE IF NOT EXISTS`
- You can safely re-run the scripts

### Error: "permission denied"

**Solution:**
1. Make sure you're connected as `postgres` user
2. Or grant permissions:
```sql
GRANT ALL PRIVILEGES ON DATABASE reshim_production TO postgres;
```

### Error: "syntax error"

**Solution:**
1. Make sure you copied entire SQL file
2. Check file encoding is UTF-8
3. Try executing migrations one by one

---

## Database User Setup (Optional)

If you want to create a separate user for the application:

```sql
-- Create user
CREATE USER reshim_user WITH ENCRYPTED PASSWORD 'Reshim2025SecurePassword!';

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE reshim_production TO reshim_user;

-- Connect to database
\c reshim_production

-- Grant schema permissions
GRANT ALL ON SCHEMA public TO reshim_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO reshim_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO reshim_user;

-- Grant default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO reshim_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO reshim_user;
```

---

## File Locations

### Complete Setup File
```
backend/database_setup_complete.sql
```
All migrations + seeds in one file

### Individual Files

**Migrations:**
```
backend/src/database/migrations/
├── 001_create_users_table.sql
├── 002_create_categories_table.sql
├── 003_create_tasks_table.sql
├── 004_create_offers_table.sql
├── 005_create_reviews_table.sql
├── 006_create_notifications_table.sql
├── 007_create_refresh_tokens_table.sql
├── 008_create_password_reset_tokens_table.sql
└── 009_alter_tasks_add_status_fields.sql
```

**Seeds (Initial Data):**
```
backend/src/database/seeds/
└── 001_seed_categories.sql
```

---

## Quick Reference

### pgAdmin Shortcuts

- **F5** - Execute query
- **F7** - Open file
- **F8** - Format SQL
- **Ctrl+/** - Comment/uncomment lines
- **Ctrl+Space** - Auto-complete

### Common SQL Commands

```sql
-- List all tables
\dt

-- Describe table structure
\d table_name

-- Count rows in table
SELECT COUNT(*) FROM table_name;

-- Delete all data (be careful!)
TRUNCATE TABLE table_name CASCADE;

-- Drop table (be careful!)
DROP TABLE table_name CASCADE;
```

---

## Summary

✅ **Recommended:** Use `database_setup_complete.sql` - one file with everything  
✅ **Alternative:** Execute individual migration files in order  
✅ **Verify:** Check tables, categories, triggers, and indexes  

**Total Time:** 2-3 minutes

---

**Version:** 1.0  
**Date:** November 17, 2025
