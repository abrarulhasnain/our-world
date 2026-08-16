# OUR WORLD

## Software Design Document (SDD)

**Version:** 1.0
**Project:** Our World
**Document Type:** Software Design Document
**Platform:** Web Application
**Architecture:** Modular Monolith
**Frontend:** React + JavaScript + Tailwind CSS
**Backend:** FastAPI + Python
**Database:** Supabase PostgreSQL
**Authentication:** Supabase Auth
**Storage:** Supabase Storage
**Real-Time:** Supabase Realtime
**Deployment:** Vercel + Supabase
**Primary Development OS:** Windows

---

# 1. Introduction

## 1.1 Purpose

This Software Design Document defines the technical architecture and design of **Our World**.

The SRS defines **what the system must do**.

This document defines **how the system will be built** to satisfy those requirements.

The design prioritizes:

* Simplicity
* Security
* Privacy
* Maintainability
* Modular development
* Low operational cost
* Good user experience
* Future open-source compatibility

The system is intentionally designed as a **modular monolith** because the initial application is a private project for two users. A microservices architecture would introduce unnecessary complexity.

---

# 2. System Overview

Our World consists of four primary infrastructure components:

```text
                         OUR WORLD
                              │
                              │
                    ┌─────────▼─────────┐
                    │   React Frontend  │
                    │ JavaScript/Tailwind│
                    └─────────┬─────────┘
                              │
                       HTTPS / REST
                              │
                    ┌─────────▼─────────┐
                    │   FastAPI Backend  │
                    │  Modular Monolith  │
                    └──────┬──────┬──────┘
                           │      │
             ┌─────────────┘      └──────────────┐
             │                                    │
     ┌───────▼────────┐                  ┌────────▼────────┐
     │ Supabase       │                  │ Supabase Storage│
     │ PostgreSQL     │                  │ Media Files     │
     └────────────────┘                  └─────────────────┘
             │
     ┌───────▼────────┐
     │ Supabase Auth  │
     └────────────────┘

Additional Services:

FastAPI ───────→ AI Provider Abstraction
Frontend ──────→ Supabase Realtime
Google Calendar ──→ Our World
```

---

# 3. Architectural Style

## 3.1 Modular Monolith

The backend will use a modular monolithic architecture.

All backend modules run within one FastAPI application but are logically separated.

Example:

```text
FastAPI
│
├── Authentication
├── Relationships
├── Memories
├── Affection
├── Calendar
├── Future Plans
├── Treats
├── Gifts
├── Communication
├── Time Capsules
├── AI
├── Media
└── Analytics
```

Each module should have clearly defined responsibilities.

This makes the application easier to:

* Develop
* Debug
* Test
* Deploy
* Understand
* Open-source
* Expand later

---

# 4. High-Level Architecture

## 4.1 Presentation Layer

The frontend is responsible for:

* UI rendering
* User interactions
* Form handling
* Client-side validation
* Navigation
* Animations
* API communication
* Real-time event handling
* Temporary UI state

The frontend must not contain security-sensitive business rules.

---

# 5. Frontend Architecture

## 5.1 Technology

The frontend will use:

* React
* JavaScript
* Tailwind CSS
* Vite

React will provide component-based UI architecture.

Tailwind CSS will provide styling and responsive design.

Vite will provide development and production build tooling.

---

# 6. Frontend Structure

The planned frontend structure is:

```text
frontend/
│
├── public/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── ui/
│   │   └── relationship/
│   │
│   ├── pages/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── memories/
│   │   ├── love/
│   │   ├── future/
│   │   ├── treats/
│   │   ├── calendar/
│   │   ├── communication/
│   │   ├── know-me/
│   │   ├── fun/
│   │   ├── ai/
│   │   └── settings/
│   │
│   ├── layouts/
│   │
│   ├── hooks/
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── realtime.js
│   │   └── storage.js
│   │
│   ├── types/
│   │
│   ├── utils/
│   │
│   ├── styles/
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

---

# 7. Component Architecture

Components should be divided into three categories.

## 7.1 Common Components

Reusable components such as:

* Buttons
* Modals
* Cards
* Inputs
* Date pickers
* Dropdowns
* Tabs
* Toasts
* Loading states
* Empty states
* Image viewers

## 7.2 Layout Components

Examples:

* Sidebar
* Header
* Navigation
* Dashboard layout
* Mobile navigation
* Page container

## 7.3 Feature Components

Feature-specific components.

Example:

```text
HugSender
KissSender
AffectionCounter
MemoryCard
MemoryTimeline
CountdownCard
TreatCard
ConflictCard
TimeCapsuleCard
```

---

# 8. Frontend State Management

The initial system should avoid unnecessary global state complexity.

Local React state should be used for local UI state.

Shared application state should be introduced only where necessary.

Examples of shared state:

* Authenticated user
* Current relationship
* Theme/settings
* Real-time relationship status

Server data should primarily come from backend API requests rather than being duplicated unnecessarily in client state.

---

# 9. Backend Architecture

## 9.1 Technology

Backend:

**Python + FastAPI**

FastAPI will provide:

* REST API
* Request validation
* Authentication verification
* Business logic
* Database access
* AI integration
* Media authorization
* Calendar integration
* Real-time coordination where required

---

# 10. Backend Structure

```text
backend/
│
├── app/
│   │
│   ├── api/
│   │   ├── auth/
│   │   ├── relationships/
│   │   ├── memories/
│   │   ├── affection/
│   │   ├── calendar/
│   │   ├── future/
│   │   ├── treats/
│   │   ├── gifts/
│   │   ├── communication/
│   │   ├── know_me/
│   │   ├── time_capsules/
│   │   ├── ai/
│   │   ├── media/
│   │   └── analytics/
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── dependencies.py
│   │   └── logging.py
│   │
│   ├── database/
│   │   ├── connection.py
│   │   ├── models/
│   │   └── repositories/
│   │
│   ├── models/
│   │
│   ├── schemas/
│   │
│   ├── services/
│   │   ├── auth/
│   │   ├── memories/
│   │   ├── affection/
│   │   ├── calendar/
│   │   ├── ai/
│   │   ├── media/
│   │   └── storage/
│   │
│   ├── utils/
│   │
│   └── main.py
│
└── tests/
```

---

# 11. API Layer

The API layer is responsible for:

* Receiving requests
* Authenticating users
* Validating input
* Calling appropriate services
* Returning responses

Business logic should not be placed directly inside route handlers.

Example:

```text
HTTP Request
     ↓
API Router
     ↓
Authentication
     ↓
Schema Validation
     ↓
Service
     ↓
Repository
     ↓
Database
```

---

# 12. Service Layer

Services contain application/business logic.

Example:

```text
POST /affection/kiss

        ↓

Kiss API Router

        ↓

Affection Service

        ↓

Check:
- User authenticated?
- Relationship valid?
- Credit available?

        ↓

Deduct credit

        ↓

Create transaction

        ↓

Publish realtime event

        ↓

Return response
```

---

# 13. Database Layer

Supabase PostgreSQL will be the primary database.

The database will store:

* User metadata
* Relationship information
* Memories
* Affection transactions
* Affection balances
* Calendar events
* Future plans
* Treats
* Gifts
* Check-ins
* Conflicts
* Q&A
* Personal preferences
* Time capsules
* Scheduled content
* AI-related metadata
* Media metadata

Actual database structure will be defined in:

`docs/03-Database/DDD.md`

---

# 14. Supabase Architecture

Supabase will provide several infrastructure services.

## 14.1 Supabase Auth

Used for:

* Email authentication
* Google authentication
* Session management
* User identity

## 14.2 Supabase PostgreSQL

Used as the primary relational database.

## 14.3 Supabase Storage

Used for:

* Photos
* Videos
* Audio
* Documents

## 14.4 Supabase Realtime

Used for real-time relationship interactions.

Examples:

* Hugs
* Kisses
* Love interactions
* Real-time UI updates

---

# 15. Authentication Architecture

Authentication flow:

```text
User
 ↓
React
 ↓
Supabase Auth
 ↓
Authentication
 ↓
Session / Access Token
 ↓
React
 ↓
FastAPI
 ↓
Token Verification
 ↓
Authenticated Request
```

FastAPI must verify the authenticated user's identity before accessing protected resources.

The backend must never trust a user ID supplied by the frontend without verifying the authenticated session.

---

# 16. Authorization

Authentication answers:

> "Who are you?"

Authorization answers:

> "Are you allowed to access this?"

Every protected request must verify:

1. User is authenticated.
2. User belongs to the relationship.
3. User owns or is allowed to access the requested resource.
4. Resource privacy state permits access.

---

# 17. Relationship Authorization Model

Because there are exactly two partners:

```text
Relationship
│
├── Partner A
└── Partner B
```

Every relationship-owned record should ultimately be associated with a relationship ID.

The backend should verify:

```text
authenticated_user
        ↓
belongs_to_relationship?
        ↓
resource.belongs_to_same_relationship?
```

---

# 18. Scheduled Private Content Architecture

This is one of the most important security features.

A private item will contain information similar to:

```text
visibility = private
created_by = user_A
unlock_at = 2027-08-10
```

Before unlock:

```text
User A → ALLOWED
User B → DENIED
```

After unlock:

```text
User A → ALLOWED
User B → ALLOWED
```

The authorization check must occur on the backend.

The frontend must never be the only layer enforcing this restriction.

---

# 19. AI Privacy Architecture

AI access will be controlled by the backend.

Architecture:

```text
User
 ↓
FastAPI
 ↓
Permission Check
 ↓
Data Selection
 ↓
AI Context Builder
 ↓
AI Provider
 ↓
Response
```

The AI service should never receive unrestricted database access.

Instead, the backend constructs the specific context that the AI is permitted to see.

---

# 20. AI Provider Abstraction

The AI architecture will use a provider abstraction.

```text
AIService
   │
   ├── Provider Interface
   │
   ├── Provider A
   ├── Provider B
   └── Provider C
```

The application should not depend directly on a single AI provider.

This allows future support for:

* Free providers
* OpenAI-compatible APIs
* Gemini
* OpenAI
* Other providers

The provider can be changed through configuration.

---

# 21. AI Features

The AI architecture should support:

* Relationship assistant
* Monthly journal
* Conversation starters
* Gift suggestions
* Date planning
* Memory search
* Relationship insights
* Conflict pattern detection
* "What would make today better?"
* Trivia generation

AI features should be implemented as independent services rather than one giant AI module.

---

# 22. Media Architecture

Media will be stored in Supabase Storage.

The database stores metadata.

Example:

```text
Database
│
├── media_id
├── owner
├── relationship_id
├── file_name
├── file_type
├── storage_path
├── created_at
└── visibility
```

Actual binary data:

```text
Supabase Storage
│
├── images/
├── videos/
├── audio/
└── documents/
```

---

# 23. Media Security

Private media must not be publicly accessible.

Access should be controlled using authenticated authorization and temporary/signed access where appropriate.

The database determines whether a user is allowed to access the media.

---

# 24. Real-Time Architecture

Supabase Realtime will be used for live interactions.

Example:

```text
Abrar Browser
     │
     │ Send Kiss
     ↓
FastAPI / Database
     │
     ↓
Supabase Realtime
     │
     ↓
Manahil Browser
     │
     ↓
💋 Animation
```

Real-time events should not bypass authorization.

The receiving client should still validate that the event belongs to the current relationship.

---

# 25. Affection Credit Architecture

Hugs and kisses use a transaction-based model.

Example:

```text
Affection Balance

Manahil
│
├── Hugs: 5
└── Kisses: 3
```

Transactions:

```text
+5 hugs
-1 hug
+2 hugs
```

The system should maintain a transaction history rather than only storing the current balance.

This provides:

* Auditability
* History
* Statistics
* Recovery
* Future analytics

---

# 26. Calendar Architecture

Our World will contain its own internal calendar.

Google Calendar integration will initially use:

**Google Calendar → Our World**

The system will read authorized calendar information and represent relevant events inside Our World.

Our World will not initially write events back to Google Calendar.

---

# 27. Background Processing

The project will avoid heavy infrastructure such as Celery and Redis during the initial version.

Scheduled functionality should use a lightweight worker/scheduler approach.

Potential scheduled operations:

* Unlock scheduled content
* Generate monthly recap
* Generate AI journal
* Process time capsules
* Anniversary events
* Scheduled system tasks

The architecture should keep scheduled jobs isolated so a more advanced worker system can be introduced later.

---

# 28. API Communication

Primary communication:

```text
React
   │
   │ HTTPS
   ↓
FastAPI REST API
```

JSON will be the default API data format.

File uploads will use appropriate multipart/form-data handling or direct storage upload flows.

---

# 29. Error Handling

The backend should return consistent error responses.

Example:

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested memory was not found."
  }
}
```

Errors should not expose:

* Database internals
* Stack traces
* Secrets
* Authentication tokens
* Sensitive implementation details

---

# 30. Logging

The backend should implement structured logging.

Logs may contain:

* Request ID
* Endpoint
* HTTP method
* Response status
* Processing time
* Error category

Sensitive relationship content must not be written to logs unnecessarily.

Examples of information that should not be logged:

* Private notes
* Passwords
* Access tokens
* AI private content
* Uploaded file contents

---

# 31. Configuration Management

Configuration should be controlled through environment variables.

Example:

```text
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY
DATABASE_URL

AI_PROVIDER
AI_API_KEY

GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
```

Secrets must never be committed to Git.

`.env` files must be excluded from version control.

`.env.example` should document required configuration without containing real secrets.

---

# 32. Deployment Architecture

Initial deployment:

```text
                 Internet
                    │
             ┌──────▼──────┐
             │   Vercel    │
             │   Frontend  │
             └──────┬──────┘
                    │
                   HTTPS
                    │
             ┌──────▼──────┐
             │   Backend   │
             │   FastAPI   │
             └──────┬──────┘
                    │
             ┌──────▼──────────┐
             │    Supabase     │
             │                 │
             │ PostgreSQL      │
             │ Auth            │
             │ Storage         │
             │ Realtime        │
             └─────────────────┘
```

The FastAPI backend will require a suitable hosting environment because Vercel is primarily being used for the frontend.

The exact backend hosting provider can be finalized during the deployment design stage.

---

# 33. Security Architecture

Security priorities:

### Authentication

Supabase Auth.

### Authorization

Backend relationship/resource checks.

### Database Security

Supabase/PostgreSQL security policies where appropriate.

### Storage Security

Private buckets and controlled access.

### API Security

Authenticated requests and input validation.

### AI Security

Permission-filtered context.

### Secret Management

Environment variables.

### Transport Security

HTTPS in production.

---

# 34. Data Flow Example: Creating a Memory

```text
User
 ↓
React Memory Form
 ↓
POST /memories
 ↓
FastAPI
 ↓
Authenticate User
 ↓
Validate Relationship
 ↓
Validate Request
 ↓
Memory Service
 ↓
Database
 ↓
Create Memory
 ↓
Return Memory
 ↓
React
 ↓
Display Memory
```

---

# 35. Data Flow Example: Scheduled Private Message

```text
Abrar
 ↓
Create Message
 ↓
visibility = private
unlock_at = selected date
 ↓
FastAPI
 ↓
Database
 ↓
Stored
 ↓
Manahil requests messages
 ↓
Backend checks unlock_at
 ↓
Date not reached
 ↓
ACCESS DENIED
```

After unlock:

```text
Date reached
 ↓
Backend authorization
 ↓
ACCESS GRANTED
 ↓
Message returned
```

---

# 36. Data Flow Example: AI Request

```text
User
 ↓
AI Request
 ↓
FastAPI
 ↓
Authenticate
 ↓
Check Relationship
 ↓
Determine permitted data
 ↓
Build AI Context
 ↓
AI Provider
 ↓
AI Response
 ↓
FastAPI
 ↓
User
```

---

# 37. Data Flow Example: Hug/Kiss

```text
User clicks 🤗
        ↓
Frontend
        ↓
API request
        ↓
Authentication
        ↓
Check relationship
        ↓
Check available credit
        ↓
Deduct credit
        ↓
Create transaction
        ↓
Realtime event
        ↓
Partner receives event
        ↓
Animation
```

---

# 38. Routing Architecture

Frontend routes should follow feature boundaries.

Example:

```text
/
├── /login
├── /register
├── /dashboard
├── /memories
├── /love
├── /future
├── /treats
├── /gifts
├── /calendar
├── /communication
├── /know-me
├── /dictionary
├── /fun
├── /our-story
├── /time-capsules
├── /ai
└── /settings
```

Protected routes must require authentication.

---

# 39. API Versioning

The backend API should use a version prefix.

Example:

```text
/api/v1/
```

Example:

```text
/api/v1/memories
/api/v1/affection
/api/v1/calendar
```

This makes future API changes easier to manage.

---

# 40. Testing Architecture

Testing should exist at multiple levels.

## Unit Tests

Test:

* Business logic
* Credit calculations
* Date calculations
* Privacy rules
* Utility functions

## Integration Tests

Test:

* API + database
* Authentication
* Storage
* AI services
* Calendar integration

## Frontend Tests

Test:

* Components
* Forms
* User interactions
* Important flows

## End-to-End Tests

Test complete scenarios such as:

```text
Login
 ↓
Open Love
 ↓
Send Kiss
 ↓
Credit decreases
 ↓
Partner receives kiss
```

---

# 41. Maintainability

The codebase should follow:

* Clear naming
* Feature-based organization
* Small modules
* Reusable components
* Separation of concerns
* Environment-based configuration
* Centralized error handling
* Centralized authentication logic
* Documentation of important architectural decisions

---

# 42. Open Source Considerations

Although the initial project is private, the architecture should remain suitable for future open-source release.

Therefore:

* No personal information should be hard-coded.
* No real relationship data should be committed.
* Secrets must be externalized.
* Example/demo data should be separate.
* Environment configuration should be documented.
* Personal branding should not be deeply embedded into the core architecture.

The actual relationship content will remain external to the source code.

---

# 43. Development Principles

The project should follow these principles:

### Build Simple First

Avoid infrastructure that does not solve an immediate problem.

### Security at Backend

Never depend on frontend hiding for privacy.

### Feature Isolation

Each major feature should have a clear module.

### Reusable UI

Build common components once and reuse them.

### API First

Frontend should communicate with backend through defined APIs.

### Database as Source of Truth

Persistent relationship data belongs in the database, not browser storage.

### AI as a Service

AI should remain replaceable.

### Privacy by Default

Private content should remain private until explicitly allowed.

---

# 44. Technology Stack Summary

| Layer               | Technology           |
| ------------------- | -------------------- |
| Frontend            | React                |
| Language            | JavaScript           |
| Styling             | Tailwind CSS         |
| Build Tool          | Vite                 |
| Backend             | FastAPI              |
| Backend Language    | Python               |
| Database            | Supabase PostgreSQL  |
| Authentication      | Supabase Auth        |
| File Storage        | Supabase Storage     |
| Realtime            | Supabase Realtime    |
| API                 | REST                 |
| AI                  | Provider Abstraction |
| Calendar            | Google Calendar API  |
| Frontend Deployment | Vercel               |
| Backend Deployment  | To be finalized      |
| Version Control     | Git                  |
| Repository          | GitHub               |
| Development OS      | Windows              |

---

# 45. Architectural Decisions

The following decisions are considered baseline decisions for the project:

### ADR-001

Use React instead of a larger full-stack frontend framework.

### ADR-002

Use FastAPI for backend APIs.

### ADR-003

Use Supabase as the primary backend infrastructure provider.

### ADR-004

Use PostgreSQL as the database.

### ADR-005

Use Supabase Storage for media.

### ADR-006

Use Supabase Realtime instead of implementing custom WebSocket infrastructure initially.

### ADR-007

Use a modular monolith rather than microservices.

### ADR-008

Use an AI provider abstraction rather than locking the application to one AI provider.

### ADR-009

Use internal calendar functionality as the primary calendar and initially support Google Calendar → Our World synchronization.

### ADR-010

Avoid Redis/Celery initially because the project is small and personal.

---

# 46. Future Architectural Evolution

If Our World is later open-sourced or expanded to many couples, the architecture can evolve without requiring a complete rewrite.

Potential future changes:

```text
Current

React
  ↓
FastAPI Monolith
  ↓
Supabase
```

Possible future:

```text
React
  ↓
API Gateway
  ↓
Modular Services
  ├── Relationship Service
  ├── Memory Service
  ├── AI Service
  ├── Media Service
  └── Notification Service
       ↓
PostgreSQL / Storage / Queue
```

This migration should only happen when actual scale or complexity justifies it.

---

# 47. SDD Completion Criteria

The SDD is considered complete when:

* Overall architecture is defined.
* Frontend architecture is defined.
* Backend architecture is defined.
* Database technology is defined.
* Authentication architecture is defined.
* Storage architecture is defined.
* Realtime architecture is defined.
* AI architecture is defined.
* Calendar integration architecture is defined.
* Security architecture is defined.
* Deployment architecture is defined.
* Testing architecture is defined.
* Future scalability strategy is documented.


