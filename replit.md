# Reshim Platform - Task and Service Marketplace

## Overview

Reshim is a Russian-language marketplace platform connecting task posters (clients) with taskers (service providers). The platform enables users to publish tasks, browse available opportunities, submit offers, and leave reviews. Built with Next.js 16 on the frontend and Express.js with PostgreSQL on the backend, it follows a modern full-stack architecture with JWT-based authentication.

The application supports three user roles:
- **Poster**: Users who post tasks and hire taskers
- **Tasker**: Users who complete tasks for payment
- **Both**: Users who can act as both poster and tasker

## 🚀 Replit Migration Status

**✅ Phase 3.5: Frontend-Backend Integration Complete! (November 8, 2025)**

**Completed:**
- ✅ Frontend dependencies installed (444 packages)
- ✅ Backend dependencies installed (622 packages)
- ✅ Next.js configured for port 5000 with host 0.0.0.0
- ✅ PostgreSQL database configured with SSL
- ✅ Database migrations executed (users, categories, tasks, offers, reviews, etc.)
- ✅ Backend server running on port 8000
- ✅ **Phase 1**: Authentication system (register, login, me, logout)
- ✅ **Phase 2**: Task CRUD operations (create, list, get, update, delete)
- ✅ **Phase 3**: Offers Management System with repository pattern
  - ✅ Types & DTOs for offers (request/response)
  - ✅ OfferRepository with CRUD methods
  - ✅ 5 separate services (create, listTaskOffers, listMyOffers, accept, reject)
  - ✅ 5 separate controllers (one per operation)
  - ✅ Joi validators (create, accept, reject)
  - ✅ Transaction-safe accept/reject with repository methods
  - ✅ Architect reviewed - PASS ✅
- ✅ **Phase 3.5**: Frontend API Integration
  - ✅ Structured API client system (6 modular files)
  - ✅ /home page - loads latest tasks via API
  - ✅ /create-task - creates tasks via API
  - ✅ /task-detail/[id] - loads task and offers via API
  - ✅ /task-list - loads filtered tasks via API
  - ✅ /my-offers - loads user offers via API
  - ✅ All mock data removed from data-loading paths
  - ✅ Loading states and error handling implemented
- ✅ Modular architecture - each component in separate file
- ✅ Type-safe API responses with proper numeric serialization
- ✅ Custom error handling (400, 403, 404) with typed error classes
- ✅ UUID validation middleware preventing 500 errors
- ✅ Backend stability improvements (PostgreSQL error handling, graceful shutdown)
- ✅ **Global error handlers** - Server never crashes on uncaught exceptions/rejections (November 9, 2025)
  - ✅ Express middleware error handler - catches all route errors
  - ✅ uncaughtException handler - logs and continues running
  - ✅ unhandledRejection handler - logs and continues running
  - ✅ UUID validation in list tasks endpoint - prevents SQL errors from invalid category IDs
- ✅ **Onboarding tracking** - has_completed_onboarding field added to User model (November 9, 2025)
- ✅ **Bug fixes** (November 9, 2025)
  - ✅ Fixed complete-onboarding controller accessing req.userId instead of req.user.userId
  - ✅ Added trust proxy setting for Replit environment (fixes rate limiting warnings)
  - ✅ Removed console.error from frontend onboarding page (ESLint compliance)

**API Endpoints Ready:**
- ✅ POST /api/v1/auth/register - User registration
- ✅ POST /api/v1/auth/login - User login (with rate limiting)
- ✅ GET /api/v1/auth/me - Get current user (JWT protected)
- ✅ POST /api/v1/auth/logout - User logout (JWT protected)
- ✅ GET /api/v1/tasks - List tasks with filtering & pagination
- ✅ GET /api/v1/tasks/:id - Get task by ID
- ✅ POST /api/v1/tasks - Create task (JWT protected)
- ✅ PUT /api/v1/tasks/:id - Update task (JWT protected, owner only)
- ✅ DELETE /api/v1/tasks/:id - Delete task (JWT protected, owner only)
- ✅ POST /api/v1/offers - Create offer (JWT protected, tasker only)
- ✅ GET /api/v1/offers/task/:taskId - List offers for task (JWT protected, task owner only)
- ✅ GET /api/v1/offers/my-offers - List my offers (JWT protected)
- ✅ PUT /api/v1/offers/:id/accept - Accept offer (JWT protected, task owner only)
- ✅ PUT /api/v1/offers/:id/reject - Reject offer (JWT protected, task owner only)
- ✅ GET /health - Health check

**What's next:**
- **Phase 4**: Review system (create, list, get reviews)
- **Phase 5**: User profile management (view, edit profile)
- **Phase 6**: Additional frontend features (offer creation, task status updates)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: Next.js 16 (App Router) with React 19 and TypeScript

**Key Design Decisions**:
- **App Router Structure**: Uses Next.js 14+ app directory pattern with route-based page organization (`/app/login`, `/app/home`, `/app/task-detail`, etc.)
- **Client-Side State Management**: Context API via `AppContext` manages global state including authentication status, selected role, category, and task ID
- **Component Library**: Radix UI primitives wrapped in custom components for consistent design system
- **Styling**: Tailwind CSS v4 with custom theme variables and dark mode support via CSS custom properties
- **Animation**: Motion library (v12) for smooth transitions and micro-interactions
- **Port Configuration**: Frontend runs on port 5000 (configured in package.json scripts)

**Routing Pattern**:
- Authentication flows: `/login`, `/register`
- Onboarding: `/onboarding` with multi-step wizard
- Main application: `/home`, `/create-task`, `/task-list`, `/my-offers`, `/my-profile`, `/edit-profile`
- Dynamic routes: `/task-detail/[id]`, `/review-form`

**Component Organization**:
- Page components in `/app` directories
- Reusable UI components in `/components/ui` (design system)
- Feature components in `/components` (business logic)
- Shared context in `/context`

**Why This Approach**:
- App Router provides better performance with React Server Components capability
- Context API chosen over Redux for simplicity given moderate state complexity
- Radix UI provides accessible, unstyled primitives allowing full design control
- Client-side routing enables SPA-like experience while maintaining SSR capability

### Backend Architecture

**Framework**: Express.js with TypeScript

**Project Structure**:
```
backend/src/
├── app.ts              # Express app configuration
├── server.ts           # Server entry point
├── config/             # Environment and database config
├── controllers/        # Request handlers
├── middlewares/        # Auth, validation, error handling
├── models/             # Data models
├── routes/             # API route definitions
├── services/           # Business logic layer
├── types/              # TypeScript interfaces
├── utils/              # Helper functions (JWT, password, logger, response)
├── validators/         # Joi validation schemas
└── database/
    ├── migrations/     # Database schema migrations
    └── seeds/          # Test data seeders
```

**Key Design Decisions**:
- **Port Configuration**: Backend API runs on port 8000 (not 5000) as defined in REPLIT.md
- **Layered Architecture**: Controller → Service → Model pattern separates concerns
- **Middleware Stack**: 
  - Helmet for security headers
  - CORS configured for localhost:5000 (frontend)
  - Rate limiting for API protection
  - Morgan for HTTP request logging
  - Compression for response optimization
- **Error Handling**: Centralized error middleware with standardized response format
- **Logging**: Winston logger with file rotation and console output
- **Security**: 
  - Bcrypt for password hashing (10 rounds)
  - JWT for stateless authentication
  - Input validation via Joi schemas
  - SQL injection protection through parameterized queries

**Why This Approach**:
- Express provides flexibility and extensive middleware ecosystem
- TypeScript adds type safety and better developer experience
- Layered architecture enables independent testing and maintainability
- Centralized utilities (JWT, password, logger) ensure consistency

### Database Architecture

**DBMS**: PostgreSQL 14+

**Schema Design** (8 tables):
1. **users**: User accounts with role, rating, and completion stats
2. **categories**: Task categorization (11 predefined categories)
3. **tasks**: Task listings with status, budget, and location
4. **offers**: Tasker proposals on tasks
5. **reviews**: Rating and feedback system
6. **notifications**: User notification queue (planned feature)
7. **refresh_tokens**: JWT refresh token storage
8. **password_reset_tokens**: Password recovery tokens

**Key Features**:
- **Indexes**: 15+ indexes for optimized queries on common access patterns (email lookups, task searches, user ratings)
- **Triggers**: 12+ database triggers for:
  - Automatic timestamp updates (updated_at)
  - Rating recalculation when reviews are added/updated
  - Task completion counter updates
- **Full-Text Search**: GIN indexes on task titles and descriptions for Russian language search
- **Constraints**: Foreign keys enforce referential integrity across related tables

**Why PostgreSQL**:
- Robust ACID compliance for financial transactions
- Excellent full-text search capabilities for Russian content
- Mature trigger system for automated data consistency
- JSON support for flexible data structures (notifications payload)
- Strong community and tooling ecosystem

### Authentication & Authorization

**Strategy**: JWT (JSON Web Tokens)

**Implementation**:
- **Access Tokens**: Short-lived (15 minutes) for API authentication
- **Refresh Tokens**: Long-lived (7 days) stored in database for token renewal
- **Password Security**: Bcrypt hashing with 10 salt rounds
- **Token Storage**: Refresh tokens in `refresh_tokens` table with expiry tracking
- **Password Reset**: Time-limited tokens in `password_reset_tokens` table

**Flow**:
1. User registers → password hashed → user created → JWT issued
2. User logs in → credentials verified → access + refresh tokens returned
3. API requests → Bearer token in Authorization header → JWT verified
4. Token expires → refresh token used → new access token issued
5. Password reset → token sent to email → verified → password updated

**Why JWT**:
- Stateless authentication reduces database queries
- Scalable across multiple server instances
- Industry-standard with extensive library support
- Refresh token pattern balances security and user experience

## External Dependencies

### Frontend Dependencies

**UI Framework**:
- `next@16.0.1`: React framework with SSR and routing
- `react@19.2.0` / `react-dom@19.2.0`: Core React libraries

**Component Library**:
- `@radix-ui/*` (15+ packages): Accessible UI primitives (accordion, avatar, checkbox, dialog, dropdown, etc.)
- `lucide-react@0.552.0`: Icon library
- `embla-carousel-react@8.6.0`: Carousel/slider component

**Styling**:
- `tailwindcss@4`: Utility-first CSS framework
- `tailwind-merge@3.3.1`: Merge Tailwind classes without conflicts
- `class-variance-authority@0.7.1`: Type-safe variant management

**Utilities**:
- `date-fns@4.1.0`: Date manipulation and formatting
- `react-day-picker@9.11.1`: Date picker component
- `motion@12.23.24`: Animation library
- `react-resizable-panels@3.0.6`: Resizable panel layouts

### Backend Dependencies

**Core Framework**:
- `express@4.18.2`: Web application framework
- `typescript@5.x`: Type-safe JavaScript
- `ts-node`: TypeScript execution for development
- `nodemon`: Auto-restart on file changes

**Database**:
- `pg@8.11.3`: PostgreSQL client for Node.js

**Security & Authentication**:
- `bcrypt@5.1.1`: Password hashing
- `jsonwebtoken@9.0.2`: JWT token generation/verification
- `helmet@7.1.0`: Security headers middleware
- `cors@2.8.5`: Cross-origin resource sharing
- `express-rate-limit@7.1.5`: Rate limiting middleware

**Validation & Logging**:
- `joi@17.11.0`: Schema validation
- `winston@3.11.0`: Logging framework
- `morgan@1.10.0`: HTTP request logger

**Utilities**:
- `dotenv@16.3.1`: Environment variable management
- `compression@1.7.4`: Response compression
- `multer@1.4.5-lts.1`: File upload handling (for avatar uploads)

**Development Tools**:
- `eslint` + `@typescript-eslint/*`: Code linting
- `jest` + `ts-jest`: Testing framework
- `@types/*` packages: TypeScript type definitions

### Environment Configuration

**Frontend** (`.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_APP_NAME=Решим
```

**Backend** (`backend/.env`):
```
PORT=8000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=reshim_db
DB_USER=postgres
DB_PASSWORD=<password>
JWT_SECRET=<secret_key>
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d
CORS_ORIGIN=http://localhost:5000
```

**Note**: Backend runs on port 8000, frontend on port 5000. Both servers must run simultaneously during development.

### Third-Party Services

**Currently Implemented**:
- PostgreSQL database (local or cloud-hosted)

**Planned/Optional**:
- Email service for password reset and notifications (mentioned in documentation)
- CDN for image hosting (`NEXT_PUBLIC_CDN_URL` configured but not implemented)
- WebSocket server for real-time notifications (`NEXT_PUBLIC_WS_URL` configured but not implemented)
- File storage service for user avatars and task attachments