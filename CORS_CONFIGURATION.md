# CORS Configuration Guide

How to configure or disable CORS in Reshim Backend

---

## Current CORS Setup

**File:** `backend/src/app.ts` (lines 28-34)

```typescript
app.use(
  cors({
    origin: appConfig.corsOrigin,
    credentials: true,
  })
);
```

**Configuration:** `backend/src/config/app.ts` (line 16)

```typescript
corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
```

---

## Option 1: Disable CORS Completely (Allow All Origins)

### Method A: Via .env file (Recommended)

**File:** `backend/.env`

```env
# Set CORS_ORIGIN to wildcard
CORS_ORIGIN=*
```

Then restart backend:
```powershell
pm2 restart reshim-backend
```

### Method B: Edit code directly

**File:** `backend/src/app.ts`

Replace lines 28-34 with:

```typescript
// CORS - Allow all origins
app.use(
  cors({
    origin: '*',
    credentials: false,
  })
);
```

⚠️ **Warning:** This allows requests from ANY domain. Not recommended for production!

---

## Option 2: Allow Multiple Specific Domains

### Via .env file

**File:** `backend/.env`

```env
# Multiple domains separated by comma
CORS_ORIGIN=http://localhost:3000,http://localhost:5000,https://reshim.ru,https://www.reshim.ru
```

### Edit code for advanced logic

**File:** `backend/src/app.ts`

```typescript
// CORS - Multiple domains
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:5000',
        'https://reshim.ru',
        'https://www.reshim.ru'
      ];
      
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);
```

---

## Option 3: Disable CORS for Development Only

**File:** `backend/src/app.ts`

```typescript
// CORS - Disable in development, strict in production
app.use(
  cors({
    origin: appConfig.isDevelopment ? '*' : appConfig.corsOrigin,
    credentials: appConfig.isDevelopment ? false : true,
  })
);
```

This allows all origins in development but enforces restrictions in production.

---

## Option 4: Remove CORS Middleware Completely

**File:** `backend/src/app.ts`

**Remove or comment out** lines 28-34:

```typescript
// CORS
// app.use(
//   cors({
//     origin: appConfig.corsOrigin,
//     credentials: true,
//   })
// );
```

⚠️ **Warning:** Without CORS middleware, browsers will still enforce CORS policies!

---

## Quick Fix for Testing

If you just need to test the API quickly:

### 1. Update .env

```env
CORS_ORIGIN=*
```

### 2. Restart backend

```powershell
# If using PM2
pm2 restart reshim-backend

# If running manually
# Ctrl+C to stop, then:
npm run dev
```

### 3. Verify

Check backend logs:
```powershell
pm2 logs reshim-backend
```

---

## Testing CORS

### Test with curl

```bash
# Test preflight request
curl -H "Origin: http://example.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS \
  http://localhost:8000/api/v1/auth/login

# Should return CORS headers
```

### Test in Browser Console

```javascript
fetch('http://localhost:8000/api/v1/categories')
  .then(r => r.json())
  .then(data => console.log(data))
  .catch(err => console.error('CORS Error:', err));
```

If CORS is disabled, this should work from any website.

---

## Recommended Settings

### Development

```env
# Allow all origins for easy testing
CORS_ORIGIN=*
```

### Production

```env
# Only allow your frontend domains
CORS_ORIGIN=https://reshim.ru,https://www.reshim.ru
```

---

## Complete Example: Flexible CORS Configuration

**File:** `backend/src/app.ts`

```typescript
import cors from 'cors';
import { appConfig } from './config/app';

// Parse CORS origins from environment
const getCorsOrigins = (): string[] | string => {
  const origin = appConfig.corsOrigin;
  
  // Allow all
  if (origin === '*') return '*';
  
  // Multiple origins
  if (origin.includes(',')) {
    return origin.split(',').map(o => o.trim());
  }
  
  // Single origin
  return [origin];
};

// Configure CORS
const corsOptions = {
  origin: (origin: string | undefined, callback: Function) => {
    const allowed = getCorsOrigins();
    
    // Allow all
    if (allowed === '*') {
      return callback(null, true);
    }
    
    // No origin (mobile apps, Postman)
    if (!origin) {
      return callback(null, true);
    }
    
    // Check if origin is allowed
    if (Array.isArray(allowed) && allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
```

---

## Troubleshooting

### Issue: "CORS policy: No 'Access-Control-Allow-Origin' header"

**Solution:**
1. Make sure CORS middleware is enabled
2. Check CORS_ORIGIN in .env matches your frontend URL
3. Restart backend after changes

### Issue: "CORS error with credentials"

**Solution:**
Change credentials to false if you don't need cookies:

```typescript
app.use(
  cors({
    origin: '*',
    credentials: false,  // Changed from true
  })
);
```

### Issue: OPTIONS requests failing

**Solution:**
Add explicit OPTIONS handler before routes:

```typescript
// Handle preflight requests
app.options('*', cors());
```

---

## Summary

| Method | Use Case | Security |
|--------|----------|----------|
| `CORS_ORIGIN=*` | Development/Testing | ⚠️ Low |
| Specific domains | Production | ✅ High |
| No CORS middleware | Internal API only | ⚠️ Low |
| Dynamic origins | Multi-domain apps | ✅ Medium |

**Recommended for you:**
```env
# In .env file
CORS_ORIGIN=*
```

Then restart:
```powershell
pm2 restart reshim-backend
```

---

**Version:** 1.0  
**Date:** November 17, 2025
