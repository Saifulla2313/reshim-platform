# Reshim Platform - Task and Service Marketplace

## Overview
Reshim is a Russian-language marketplace platform connecting task posters (clients) with taskers (service providers). The platform enables users to publish tasks, browse available opportunities, submit offers, and leave reviews. It supports three user roles: Poster, Tasker, and Both. The project's ambition is to create a robust and user-friendly platform for the service marketplace in Russia.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with Next.js 16 (App Router) using React 19 and TypeScript. It utilizes Radix UI primitives for a consistent design system, styled with Tailwind CSS v4 for dark mode support. Animations are handled by Motion library. State management uses the Context API via `AppContext` for global state. The frontend runs on port 5000.

### Backend Architecture
The backend is an Express.js application written in TypeScript, following a layered architecture (Controller → Service → Model). It uses a comprehensive middleware stack for security (Helmet, CORS, rate limiting), logging (Morgan, Winston), and error handling. Security features include Bcrypt for password hashing, JWT for authentication, Joi for validation, and SQL injection protection. The backend API runs on port 8000.

### Database Architecture
PostgreSQL 14+ is used as the DBMS, featuring a schema with 8 tables (users, categories, tasks, offers, reviews, notifications, refresh_tokens, password_reset_tokens). The design includes extensive indexing (15+), database triggers (12+) for data consistency and rating recalculations, and full-text search capabilities for Russian language content. PostgreSQL was chosen for its ACID compliance, robust features, and community support.

### Authentication & Authorization
The platform uses a JWT-based dual-token strategy with security best practices:

**Token System:**
- **Access Tokens**: Short-lived (15 minutes), used for API authentication, contain user claims (userId, email, role)
- **Refresh Tokens**: Long-lived (7 days), stored hashed (SHA-256) in database with IP/User-Agent metadata
- **Token Rotation**: Enforced security - old refresh token deleted when new pair generated
- **Storage**: Refresh tokens stored as hashed values in `refresh_tokens` table

**Security Features:**
- Bcrypt password hashing (10 salt rounds)
- JWT token signing with secret keys
- Joi validation for request data
- SQL injection protection via parameterized queries
- Rate limiting on authentication endpoints
- Device-specific and global logout support

**Authentication Flow:**
1. **Register/Login**: Returns both access token and refresh token
2. **API Requests**: Client sends access token in Authorization header
3. **Token Refresh**: Client exchanges refresh token for new token pair (old refresh token invalidated)
4. **Logout**: Supports device-specific (single refresh token) or global (all tokens) revocation

**Implementation:**
- `POST /auth/register` - Creates user, returns token pair
- `POST /auth/login` - Authenticates user, returns token pair
- `POST /auth/refresh` - Exchanges refresh token for new pair (token rotation)
- `POST /auth/logout` - Revokes refresh tokens (device or global)
- Middleware: JWT verification for protected routes

## External Dependencies

### Frontend Dependencies
- **UI Framework**: `next@16.0.1`, `react@19.2.0`, `react-dom@19.2.0`
- **Component Library**: `@radix-ui/*`, `lucide-react@0.552.0`, `embla-carousel-react@8.6.0`
- **Styling**: `tailwindcss@4`, `tailwind-merge@3.3.1`, `class-variance-authority@0.7.1`
- **Utilities**: `date-fns@4.1.0`, `react-day-picker@9.11.1`, `motion@12.23.24`, `react-resizable-panels@3.0.6`

### Backend Dependencies
- **Core Framework**: `express@4.18.2`, `typescript@5.x`, `ts-node`, `nodemon`
- **Database**: `pg@8.11.3`
- **Security & Authentication**: `bcrypt@5.1.1`, `jsonwebtoken@9.0.2`, `helmet@7.1.0`, `cors@2.8.5`, `express-rate-limit@7.1.5`
- **Validation & Logging**: `joi@17.11.0`, `winston@3.11.0`, `morgan@1.10.0`
- **Utilities**: `dotenv@16.3.1`, `compression@1.7.4`, `multer@1.4.5-lts.1`
- **Development Tools**: `eslint`, `@typescript-eslint/*`, `jest`, `ts-jest`

### Third-Party Services
- **Database**: PostgreSQL (local or cloud-hosted)
- **Object Storage**: Replit Object Storage (Google Cloud Storage backed) for avatar uploads via presigned URLs

## API Documentation
Swagger documentation is available at `/api/docs` on the backend (port 8000). JSON schema available at `/api/docs.json`. All 36 endpoints are documented with request/response schemas. Full documentation available in `backend/docs/API_ENDPOINTS.md`.

### Key API Endpoints
**Authentication** (`/auth`) - 8 endpoints:
- `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`
- `GET /me` - Current user profile
- `POST /forgot-password`, `POST /reset-password`
- `POST /complete-onboarding`

**Users** (`/users`) - 3 endpoints:
- `GET /:userId` - User profile by ID
- `PUT /profile` - Update own profile
- `POST /avatar` - Upload avatar

**Tasks** (`/tasks`) - 7 endpoints:
- CRUD operations with filters, pagination
- `GET /my-tasks` - User's own tasks
- `POST /:id/complete`, `POST /:id/cancel`

**Offers** (`/offers`) - 6 endpoints:
- `POST /tasks/:taskId/offers` - Create offer
- `GET /tasks/:taskId/offers` - Get task offers (for poster)
- `GET /offers/my` - User's own offers (for tasker)
- `GET /offers/for-my-tasks` - Offers on user's tasks (for poster)
- `POST /offers/:id/accept`, `POST /offers/:id/reject`

**Reviews** (`/reviews`) - 2 endpoints:
- `POST /` - Create review
- `GET /user/:userId` - User's reviews with stats

**Notifications** (`/notifications`) - 3 endpoints:
- `GET /` - List notifications
- `PATCH /:id/read`, `PATCH /read-all`

**Chat** (`/chat`) - 6 endpoints:
- `GET /conversations` - List conversations
- `GET /conversations/unread` - Unread count
- `GET /conversations/:id`, `GET /conversations/:id/messages`
- `POST /conversations/:id/read`
- `POST /tasks/:taskId/conversations` - Start conversation

**Categories** (`/categories`) - 1 endpoint:
- `GET /` - List all categories

## Recent Changes (Nov 2025)
- **Backend API Route Fixes** (Nov 28)
  - Fixed chat routes: added `/chat` prefix so `/api/v1/chat/conversations/unread` works correctly
  - Added `/tasks/my-tasks` endpoint for fetching user's own tasks
  - Fixed authenticate middleware to set both `req.userId` and `req.user.id` for controller compatibility
  - Added `has_completed_onboarding` column to users table
  - Fixed type compatibility in storage and avatar controllers (userId → id)
- **Register.tsx Token Fix** (Nov 28)
  - Fixed token cookie naming: now uses 'access'/'refresh' instead of 'authToken'
  - Added 'Войти' (Login) button on authorization error screen in MyProfile
- **Complete Frontend-Backend Integration** (Nov 28)
  - All components now use correct API endpoints with proper authentication
  - **TaskDetail.tsx**: Fixed endpoint, added offer submission API with auth
  - **EditProfile.tsx**: Profile loading/saving, avatar upload via presigned URLs
  - **Onboarding components**: API call to complete-onboarding endpoint
  - **MyProfile.tsx**: Fixed reviews endpoint, enabled all data loading
  - **ReviewForm.tsx**: Added API for creating reviews
  - **UserProfile.tsx**: Dynamic user profile loading with reviews and stats
  - **MessagesPanel.tsx**: Chat conversations with unread count badge
- **Imported new frontend from delo-site repository** (Nov 28)
  - New branding: DELO - платформа, где решаются дела
  - Updated landing page with modern design
  - New components: CreateTask, EditProfile, HomePage, Login, MessagesPanel, MyOffers, MyProfile, Onboarding*, Register, ReviewForm, TaskDetail, TaskList, UserProfile
  - Uses useAuthFetchWithBase hook with js-cookie for authentication
  - API calls via NEXT_PUBLIC_API_BASE_URL or /api/v1 fallback
  - Fixed BASE_URL in all components to use `/api/v1` instead of hardcoded localhost
- **Object Storage Integration**: Added Replit Object Storage for avatar uploads via presigned URLs
  - New endpoint `POST /storage/upload-url` for getting presigned upload URLs
  - New endpoint `PUT /users/avatar` for updating avatar URL after upload
  - Objects served via `/objects/*` routes
- Complete Swagger documentation for all 38 endpoints
- **Documentation added**:
  - `docs/ENV.md` - Environment variables reference
  - `docs/FRONTEND_INTEGRATION_TASKS.md` - Frontend-backend integration status and tasks
- Note: SMTP not configured - password reset emails require setup