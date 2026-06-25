# Separate User Accounts Guide

## How the System Works

Your Legal Connect app now supports **completely separate accounts** for clients and lawyers with different login credentials.

## User Registration & Login Flow

### 1. **Creating Accounts**

#### For Clients:
1. Go to `/signup`
2. Fill in:
   - Full Name
   - Email (e.g., `client@example.com`)
   - Select Role: **"Client / General Public"**
   - Password
3. Click "Create account"
4. Login with these credentials → Redirects to `/client` dashboard

#### For Lawyers:
1. Go to `/signup`
2. Fill in:
   - Full Name
   - Email (e.g., `lawyer@example.com`)
   - Select Role: **"Lawyer / Advocate"**
   - Password
3. Click "Create account"
4. Login with these credentials → Redirects to `/lawyer` dashboard

### 2. **Automatic Role-Based Routing**

When users login, they are automatically redirected based on their role:
- **Client** → `/client` dashboard
- **Lawyer** → `/lawyer` dashboard
- **Researcher** → `/researcher` dashboard

### 3. **Access Protection**

The middleware prevents cross-role access:
- If a **client** tries to access `/lawyer/*` → Redirected to `/client`
- If a **lawyer** tries to access `/client/*` → Redirected to `/lawyer`

## Example Scenario

### Scenario: You want both a client and lawyer account

**Option 1: Two Separate Accounts (Recommended)**
```
Client Account:
- Email: john.client@gmail.com
- Role: Client
- Access: /client/* routes only

Lawyer Account:
- Email: john.lawyer@gmail.com
- Role: Lawyer
- Access: /lawyer/* routes only
```

**Option 2: Convert Existing Account**
If you have a client account but want to use it as a lawyer:
1. Run the SQL migration: `database/migrations/set_user_as_lawyer.sql`
2. This changes the role from 'client' to 'lawyer'
3. Logout and login again
4. You'll now access `/lawyer` dashboard

## Database Structure

### profiles table
```sql
id          | email                  | role     | full_name
------------|------------------------|----------|----------
uuid-1      | client@example.com     | client   | John Doe
uuid-2      | lawyer@example.com     | lawyer   | Jane Smith
```

### lawyer_profiles table (Only for lawyers)
```sql
id     | lawyer_id | specialization      | years_of_experience
-------|-----------|---------------------|--------------------
uuid-1 | uuid-2    | ['Criminal Law']    | 5
```

## Key Points

✅ **Completely Separate Logins**: Each account has its own email and password
✅ **Role-Based Access**: Automatic routing based on user role
✅ **Protected Routes**: Middleware prevents unauthorized access
✅ **Separate Data**: Client and lawyer data are isolated
✅ **Single Email = Single Role**: One email can only be one role at a time

## Creating Test Accounts

### Create a Test Client
```
Email: testclient@example.com
Password: Test123456!
Role: Client
```

### Create a Test Lawyer
```
Email: testlawyer@example.com
Password: Test123456!
Role: Lawyer
```

## Current Status

Your account `hamdeen.a2004@gmail.com` is currently a **CLIENT**.

To use lawyer features, you have two options:

**A. Create a new lawyer account:**
- Use a different email (e.g., `hamdeen.lawyer@gmail.com`)
- Select "Lawyer / Advocate" role during signup

**B. Convert current account to lawyer:**
- Run `set_user_as_lawyer.sql` in Supabase
- Logout and login again
- Note: You'll lose access to client dashboard

## Recommended Setup

For testing/development:
1. Keep `hamdeen.a2004@gmail.com` as **client**
2. Create `hamdeen.lawyer@gmail.com` as **lawyer**
3. Test both dashboards separately

This way you can experience both interfaces without losing data!
