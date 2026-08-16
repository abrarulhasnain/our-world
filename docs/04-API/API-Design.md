# OUR WORLD

# API DESIGN DOCUMENT (APID)

**Version:** 1.0
**Project:** Our World
**Platform:** Web Application
**Frontend:** React + JavaScript + Tailwind CSS
**Backend:** FastAPI + Python
**Database:** Supabase PostgreSQL
**Authentication:** Supabase Auth
**Storage:** Supabase Storage
**AI:** Provider-independent AI service
**API Base:** `/api`
**API Version:** `v1`

---

# 1. Purpose

This document defines the REST API architecture for **Our World**.

The API acts as the communication layer between the React frontend and backend services.

```text
React Frontend
      │
      │ HTTPS / REST
      ▼
FastAPI Backend
      │
      ├── Authentication
      ├── Authorization
      ├── Business Logic
      ├── Validation
      ├── AI Service
      └── Search
      │
      ├───────────────┐
      ▼               ▼
Supabase DB      Supabase Storage
```

---

# 2. API Design Principles

The API follows these principles:

1. RESTful endpoint design
2. Versioned API
3. JWT-based authentication
4. Relationship-level authorization
5. Backend-enforced permissions
6. Consistent response format
7. Input validation
8. Soft-delete support where applicable
9. Cursor-based pagination
10. Provider-independent AI architecture
11. Secure media handling
12. Clear HTTP status codes
13. OpenAPI documentation through FastAPI

---

# 3. Base URL

Development:

```text
http://localhost:8000/api/v1
```

Production:

```text
https://api.<production-domain>/api/v1
```

The production domain will be finalized during deployment.

---

# 4. Authentication

Authentication is handled by **Supabase Auth**.

The frontend obtains a Supabase access token after authentication.

The token is sent to FastAPI:

```http
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

FastAPI validates the JWT before processing protected requests.

---

# 5. Authentication Flow

```text
User
 │
 ▼
React
 │
 ▼
Supabase Auth
 │
 ├── Google OAuth
 │
 ▼
Access Token
 │
 ▼
React
 │
 │ Authorization: Bearer JWT
 ▼
FastAPI
 │
 ▼
Verify JWT
 │
 ▼
Identify User
 │
 ▼
Check Relationship Membership
 │
 ▼
Process Request
```

---

# 6. First-Time User Flow

After Google authentication:

```text
Google Login
     ↓
Supabase Auth
     ↓
FastAPI /auth/me
     ↓
Does profile exist?
     │
     ├── NO
     │    ↓
     │  Setup Page
     │    ↓
     │  Create Profile
     │
     └── YES
          ↓
       Dashboard
```

---

# 7. Relationship Connection

Our World supports exactly one relationship per account.

The relationship creation process:

```text
Partner A
   │
   ▼
Create Relationship
   │
   ▼
Generate Invite
   │
   ├── Invite Link
   └── Invite Code
   │
   ▼
Partner B
   │
   ▼
Accept Invite
   │
   ▼
Relationship Members
   │
   ├── Partner A
   └── Partner B
```

---

# 8. Authorization Model

Every protected resource follows:

```text
JWT
 ↓
Authenticated User
 ↓
Relationship Membership
 ↓
Resource Relationship
 ↓
Permission Check
 ↓
Allow / Deny
```

The frontend must never be trusted to determine authorization.

Example:

```http
GET /api/v1/memories/123
```

FastAPI verifies:

```text
Is user authenticated?
        ↓
Does user belong to the relationship?
        ↓
Does memory #123 belong to that relationship?
        ↓
Has this user deleted/hidden it?
        ↓
Is it currently visible?
        ↓
Return data
```

---

# 9. Standard Response Format

All API responses use a consistent structure.

### Success

```json
{
  "success": true,
  "data": {},
  "message": null
}
```

### Error

```json
{
  "success": false,
  "data": null,
  "message": "Memory not found",
  "error": {
    "code": "MEMORY_NOT_FOUND",
    "details": null
  }
}
```

---

# 10. HTTP Status Codes

| Code | Meaning                            |
| ---- | ---------------------------------- |
| 200  | Successful request                 |
| 201  | Resource created                   |
| 204  | Successful request with no content |
| 400  | Bad request                        |
| 401  | Unauthenticated                    |
| 403  | Forbidden                          |
| 404  | Resource not found                 |
| 409  | Conflict                           |
| 422  | Validation error                   |
| 500  | Internal server error              |
| 503  | External service unavailable       |

---

# 11. Pagination

The API primarily uses cursor-based pagination.

Example:

```http
GET /api/v1/memories?limit=20&cursor=<cursor>
```

Response:

```json
{
  "success": true,
  "data": {
    "items": [],
    "next_cursor": "abc123",
    "has_more": true
  },
  "message": null
}
```

---

# 12. Authentication Endpoints

### Get Current User

```http
GET /auth/me
```

Response:

```json
{
  "id": "uuid",
  "email": "user@example.com",
  "profile": {}
}
```

### Complete Profile

```http
POST /auth/profile
```

### Update Profile

```http
PATCH /auth/profile
```

### Delete Profile

```http
DELETE /auth/profile
```

---

# 13. Relationship Endpoints

### Create Relationship

```http
POST /relationships
```

### Get Relationship

```http
GET /relationships/me
```

### Update Relationship

```http
PATCH /relationships/me
```

### Create Invite

```http
POST /relationships/me/invites
```

### Accept Invite

```http
POST /relationships/invites/{invite_code}/accept
```

### Get Partner

```http
GET /relationships/me/partner
```

### Get Relationship Settings

```http
GET /relationships/me/settings
```

### Update Relationship Settings

```http
PATCH /relationships/me/settings
```

---

# 14. Memories API

### Create Memory

```http
POST /memories
```

### Get Memories

```http
GET /memories
```

Supported filters:

```text
?tag=travel
?date_from=2026-01-01
?date_to=2026-12-31
?created_by=<user_id>
?search=trip
```

### Get Single Memory

```http
GET /memories/{memory_id}
```

### Update Memory

```http
PATCH /memories/{memory_id}
```

### Delete/Hide Memory

```http
DELETE /memories/{memory_id}
```

Deletion is user-specific.

### Restore Memory

Not available in v1 because the selected design does not expose restoration.

---

# 15. Media API

Media files are uploaded directly to Supabase Storage.

The backend provides upload metadata/signing functionality where necessary.

### Request Upload

```http
POST /media/upload-url
```

### Register Uploaded Media

```http
POST /media
```

### Get Media

```http
GET /media/{media_id}
```

### Delete/Hide Media

```http
DELETE /media/{media_id}
```

### Media Flow

```text
React
  │
  ▼
FastAPI
  │
  ▼
Generate upload permission
  │
  ▼
Supabase Storage
  │
  ▼
Upload file
  │
  ▼
FastAPI
  │
  ▼
Save metadata
```

---

# 16. Calendar API

### Get Calendar Events

```http
GET /calendar/events
```

### Create Event

```http
POST /calendar/events
```

### Get Event

```http
GET /calendar/events/{event_id}
```

### Update Event

```http
PATCH /calendar/events/{event_id}
```

### Delete Event

```http
DELETE /calendar/events/{event_id}
```

### Important Dates

```http
GET /calendar/important-dates
POST /calendar/important-dates
PATCH /calendar/important-dates/{date_id}
DELETE /calendar/important-dates/{date_id}
```

---

# 17. Google Calendar API

Google Calendar integration supports:

* Read events
* Create events
* Update events
* Synchronization

### Connect Google Calendar

```http
POST /integrations/google-calendar/connect
```

### Get Connection

```http
GET /integrations/google-calendar
```

### Sync

```http
POST /integrations/google-calendar/sync
```

### Disconnect

```http
DELETE /integrations/google-calendar
```

---

# 18. Affection API

Affection supports:

* Hugs
* Kisses
* Love
* Custom affection types

Each partner has a balance.

### Get Balances

```http
GET /affection/balances
```

Example:

```json
{
  "kisses": 3,
  "hugs": 7,
  "love": 12
}
```

### Add Credits

```http
POST /affection/credits
```

### Send Affection

```http
POST /affection/send
```

Example:

```json
{
  "type": "kiss",
  "amount": 1,
  "recipient_id": "uuid"
}
```

Result:

```text
Kiss balance:
3 → 2

Transaction:
-1 kiss
```

### Transaction History

```http
GET /affection/transactions
```

### Custom Affection Type

```http
POST /affection/types
```

---

# 19. Future Plans API

### Get Plans

```http
GET /future-plans
```

### Create Plan

```http
POST /future-plans
```

### Get Plan

```http
GET /future-plans/{plan_id}
```

### Update Plan

```http
PATCH /future-plans/{plan_id}
```

### Delete Plan

```http
DELETE /future-plans/{plan_id}
```

Filters:

```text
?category=travel
?priority=high
?status=planned
```

Categories include:

```text
After Marriage
Dream Trips
Future Home
Things We'll Do Together
Custom
```

---

# 20. Treat API

### Get Treats

```http
GET /treats
```

### Create Treat

```http
POST /treats
```

### Update Treat

```http
PATCH /treats/{treat_id}
```

### Complete Treat

```http
POST /treats/{treat_id}/complete
```

### Delete Treat

```http
DELETE /treats/{treat_id}
```

---

# 21. Treat Wishlist API

```http
GET /treat-wishlist
POST /treat-wishlist
PATCH /treat-wishlist/{item_id}
DELETE /treat-wishlist/{item_id}
```

---

# 22. Random Treat Generator

```http
POST /treats/random
```

Response:

```json
{
  "title": "Chocolate",
  "owed_by": "uuid",
  "owed_to": "uuid"
}
```

---

# 23. Gifts API

### Get Gifts

```http
GET /gifts
```

### Create Gift

```http
POST /gifts
```

### Update Gift

```http
PATCH /gifts/{gift_id}
```

### Delete Gift

```http
DELETE /gifts/{gift_id}
```

Scheduled gifts can contain:

```text
unlock_at
```

---

# 24. Something Bothered Me API

### Create Issue

```http
POST /issues
```

### Get Issues

```http
GET /issues
```

### Get Issue

```http
GET /issues/{issue_id}
```

### Respond

```http
POST /issues/{issue_id}/response
```

### Resolve

```http
POST /issues/{issue_id}/resolve
```

### Delete/Hide

```http
DELETE /issues/{issue_id}
```

---

# 25. Misunderstanding Resolver

### Create

```http
POST /misunderstandings
```

### Submit Perspective

```http
POST /misunderstandings/{id}/perspective
```

### Reveal Perspectives

```http
POST /misunderstandings/{id}/reveal
```

### Resolve

```http
POST /misunderstandings/{id}/resolve
```

The backend ensures that one partner cannot read the other's unrevealed perspective.

---

# 26. Weekly Check-ins

### Submit Check-in

```http
POST /checkins
```

### Get Check-ins

```http
GET /checkins
```

### Get Specific Check-in

```http
GET /checkins/{checkin_id}
```

### Update

```http
PATCH /checkins/{checkin_id}
```

---

# 27. Appreciation API

```http
GET /appreciations
POST /appreciations
GET /appreciations/{id}
PATCH /appreciations/{id}
DELETE /appreciations/{id}
```

Supports scheduled gifting:

```json
{
  "unlock_at": "2027-02-14T00:00:00Z"
}
```

---

# 28. Apology Builder API

### Create Apology

```http
POST /apologies
```

### Get Apologies

```http
GET /apologies
```

### Send Apology

```http
POST /apologies/{id}/send
```

### Respond

```http
POST /apologies/{id}/response
```

### Resolve

```http
POST /apologies/{id}/resolve
```

---

# 29. Emotional Dump / Invisible Mode

### Create Draft

```http
POST /emotional-drafts
```

### Get My Drafts

```http
GET /emotional-drafts
```

### Edit

```http
PATCH /emotional-drafts/{id}
```

### Share After Waiting Period

```http
POST /emotional-drafts/{id}/share
```

### Delete

```http
DELETE /emotional-drafts/{id}
```

The backend controls the `available_at` timestamp.

---

# 30. Know Me API

### Categories

```http
GET /know-me/categories
POST /know-me/categories
PATCH /know-me/categories/{id}
DELETE /know-me/categories/{id}
```

### Entries

```http
GET /know-me/entries
POST /know-me/entries
PATCH /know-me/entries/{id}
DELETE /know-me/entries/{id}
```

Examples:

```text
Favorite food
Favorite flower
Things I dislike
Things that make me happy
Things I want
```

---

# 31. Mentioned This Once

```http
GET /mentioned-items
POST /mentioned-items
PATCH /mentioned-items/{id}
DELETE /mentioned-items/{id}
```

Example:

```text
"She once said she wants to visit Skardu."
```

---

# 32. Things I Notice About You

```http
GET /observations
POST /observations
PATCH /observations/{id}
DELETE /observations/{id}
POST /observations/{id}/gift
```

An observation can remain private until:

```text
unlock_at
```

or be explicitly gifted.

---

# 33. Relationship Dictionary

```http
GET /dictionary
POST /dictionary
GET /dictionary/{id}
PATCH /dictionary/{id}
DELETE /dictionary/{id}
```

---

# 34. Relationship Q&A

### Get Questions

```http
GET /qa/questions
```

### Create Question

```http
POST /qa/questions
```

### Answer

```http
POST /qa/questions/{id}/answer
```

### Reveal

```http
POST /qa/questions/{id}/reveal
```

### Get Answers

```http
GET /qa/questions/{id}/answers
```

---

# 35. Relationship Trivia

### Generate Trivia

```http
POST /trivia/generate
```

### Get Question

```http
GET /trivia/questions/{id}
```

### Submit Answer

```http
POST /trivia/questions/{id}/answer
```

### Get Score

```http
GET /trivia/score
```

---

# 36. Relationship XP

### Get XP

```http
GET /xp
```

### Get XP History

```http
GET /xp/transactions
```

XP transactions are normally created by backend business logic rather than directly by the frontend.

---

# 37. Weekly Challenges

### Get Current Challenge

```http
GET /challenges/current
```

### Get Challenges

```http
GET /challenges
```

### Complete Challenge

```http
POST /challenges/{id}/complete
```

### Add Completion Note

```http
PATCH /challenges/{id}/completion
```

---

# 38. Relationship Seasons

### Get Seasons

```http
GET /seasons
```

### Create Season

```http
POST /seasons
```

### Update Season

```http
PATCH /seasons/{id}
```

### Delete Season

```http
DELETE /seasons/{id}
```

---

# 39. Monthly Recap

### Generate Recap

```http
POST /recaps/monthly/generate
```

### Get Recaps

```http
GET /recaps/monthly
```

### Get Recap

```http
GET /recaps/monthly/{id}
```

---

# 40. AI Journal

### Generate Journal

```http
POST /ai/journal/generate
```

### Get Journal Entries

```http
GET /ai/journal
```

### Get Entry

```http
GET /ai/journal/{id}
```

### Edit Entry

```http
PATCH /ai/journal/{id}
```

---

# 41. AI Conversations

### Create Conversation

```http
POST /ai/conversations
```

### Get Conversations

```http
GET /ai/conversations
```

### Get Conversation

```http
GET /ai/conversations/{id}
```

### Send Message

```http
POST /ai/conversations/{id}/messages
```

### Delete Conversation

```http
DELETE /ai/conversations/{id}
```

---

# 42. AI Provider Architecture

The application must not directly couple business logic to one AI provider.

```text
FastAPI
   │
   ▼
AI Service Interface
   │
   ├── Gemini Provider
   ├── OpenAI Provider
   └── Future Provider
```

Example internal interface:

```python
class AIProvider:
    async def generate(self, prompt: str):
        pass
```

This allows the provider to be replaced without redesigning the API.

---

# 43. AI Permissions

AI access is controlled using two levels:

### Global permission

```text
Allow AI to access relationship data
```

### Feature-level permission

Examples:

```text
Allow AI to analyze memories
Allow AI to analyze check-ins
Allow AI to analyze conflicts
Allow AI to generate monthly journal
```

Endpoints:

```http
GET /ai/permissions
POST /ai/permissions
PATCH /ai/permissions/{id}
DELETE /ai/permissions/{id}
```

---

# 44. AI Relationship Insights

```http
POST /ai/insights/generate
GET /ai/insights
GET /ai/insights/{id}
POST /ai/insights/{id}/dismiss
```

Potential insight types:

```text
Conflict Pattern
Relationship Season
Love Language Pattern
Conversation Suggestion
Daily Need
Relationship Recap
```

AI must not present relationship insights as medical, psychological, or diagnostic conclusions.

---

# 45. Daily "What Would Make Today Better?"

### Submit

```http
POST /daily-needs
```

### Get My Entry

```http
GET /daily-needs/today
```

### Generate Nudge

```http
POST /daily-needs/{id}/nudge
```

The AI should receive only the information permitted by the relevant AI permission settings.

---

# 46. Time Capsule API

### Create Capsule

```http
POST /time-capsules
```

### Add Item

```http
POST /time-capsules/{id}/items
```

### Get Capsule

```http
GET /time-capsules/{id}
```

### Open Capsule

```http
POST /time-capsules/{id}/open
```

The backend verifies whether:

```text
current_time >= unlock_at
```

before revealing content.

---

# 47. Mirror Messages

```http
GET /mirror-messages
POST /mirror-messages
GET /mirror-messages/{id}
DELETE /mirror-messages/{id}
```

Visibility is controlled by:

```text
unlock_at
```

---

# 48. Voice Affirmations

```http
GET /voice-affirmations
POST /voice-affirmations
GET /voice-affirmations/{id}
DELETE /voice-affirmations/{id}
```

Audio is stored in Supabase Storage.

---

# 49. Timeline API

### Get Timeline

```http
GET /timeline
```

Supported filters:

```text
?date_from=
?date_to=
?category=
?search=
```

The timeline may combine:

```text
Memories
Milestones
Important Dates
Gifts
Trips
Treats
Relationship events
```

---

# 50. Collections API

```http
GET /collections
POST /collections
GET /collections/{id}
PATCH /collections/{id}
DELETE /collections/{id}
```

### Add Item

```http
POST /collections/{id}/items
```

### Remove Item

```http
DELETE /collections/{id}/items/{item_id}
```

---

# 51. Global Search

### Search

```http
GET /search?q=<query>
```

Optional:

```text
?type=memory
?type=future_plan
?type=treat
?type=gift
?type=dictionary
?type=timeline
```

Or:

```text
GET /search?q=skardu&type=all
```

Search can cover all supported relationship modules.

---

# 52. Filters

Where applicable, endpoints support:

```text
search
date_from
date_to
created_by
category
status
tag
priority
sort
limit
cursor
```

Example:

```http
GET /memories?search=trip&tag=travel&limit=20
```

---

# 53. Private / Scheduled Content

Some content may contain:

```text
visibility = private
unlock_at = future date
```

The frontend may hide locked content from the UI, but **the backend remains the final authority**.

Example:

```text
Current date
      ↓
Before unlock_at
      ↓
403 / hidden resource
```

After:

```text
Current date >= unlock_at
      ↓
Content becomes accessible
```

This prevents users from bypassing scheduled visibility by modifying frontend code.

---

# 54. User-Specific Deletion

For shared content:

```text
DELETE /memories/123
```

does not necessarily delete the database object.

Instead:

```text
User
 ↓
User-specific deletion record
 ↓
Content hidden for that user
```

The other partner continues to see it.

---

# 55. Soft Delete Strategy

Resources supporting soft deletion use:

```text
deleted_at
```

The API excludes deleted records by default.

Administrative/internal recovery mechanisms may exist later but are not exposed in v1.

---

# 56. Validation

FastAPI/Pydantic validates:

* Required fields
* String lengths
* Dates
* UUIDs
* Numeric values
* Enum values
* File metadata
* Relationship IDs
* Pagination parameters

Example:

```json
{
  "title": "",
  "memory_date": "invalid"
}
```

returns:

```http
422 Unprocessable Entity
```

---

# 57. Error Codes

Examples:

```text
AUTH_REQUIRED
INVALID_TOKEN
PROFILE_NOT_FOUND
RELATIONSHIP_NOT_FOUND
RELATIONSHIP_ALREADY_EXISTS
NOT_RELATIONSHIP_MEMBER
PARTNER_NOT_FOUND
RESOURCE_NOT_FOUND
RESOURCE_NOT_VISIBLE
RESOURCE_DELETED
INVALID_INVITE
INVITE_EXPIRED
AFFECTION_INSUFFICIENT_BALANCE
INVALID_UNLOCK_DATE
AI_PERMISSION_REQUIRED
AI_PROVIDER_ERROR
MEDIA_UPLOAD_ERROR
GOOGLE_CALENDAR_ERROR
VALIDATION_ERROR
INTERNAL_ERROR
```

---

# 58. API Security

The API must:

* Require HTTPS in production.
* Validate Supabase JWTs.
* Never trust frontend-supplied authorization.
* Verify relationship membership.
* Validate resource ownership.
* Protect scheduled content.
* Validate uploaded files.
* Restrict file types and sizes.
* Never expose private storage credentials.
* Keep AI API keys on the backend.
* Keep Google OAuth secrets on the backend.
* Avoid returning unnecessary personal data.

---

# 59. Supabase Integration

Supabase provides:

```text
Authentication
PostgreSQL
Storage
Row Level Security
```

FastAPI acts as the application's business-logic layer.

```text
React
  ↓
FastAPI
  ↓
Supabase
```

The frontend should not bypass application business rules simply because Supabase is directly accessible.

---

# 60. FastAPI Project Structure

Recommended structure:

```text
backend/
│
├── app/
│   ├── main.py
│   │
│   ├── api/
│   │   └── v1/
│   │       ├── router.py
│   │       ├── auth.py
│   │       ├── relationships.py
│   │       ├── memories.py
│   │       ├── media.py
│   │       ├── calendar.py
│   │       ├── affection.py
│   │       ├── future_plans.py
│   │       ├── treats.py
│   │       ├── gifts.py
│   │       ├── issues.py
│   │       ├── misunderstandings.py
│   │       ├── checkins.py
│   │       ├── appreciations.py
│   │       ├── apologies.py
│   │       ├── know_me.py
│   │       ├── observations.py
│   │       ├── dictionary.py
│   │       ├── qa.py
│   │       ├── trivia.py
│   │       ├── challenges.py
│   │       ├── time_capsules.py
│   │       ├── seasons.py
│   │       ├── timeline.py
│   │       ├── search.py
│   │       └── ai.py
│   │
│   ├── core/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   ├── repositories/
│   ├── middleware/
│   └── utils/
│
└── tests/
```

---

# 61. API Service Layers

The backend follows:

```text
Router
  ↓
Schema Validation
  ↓
Service
  ↓
Repository
  ↓
Supabase/PostgreSQL
```

Example:

```text
POST /memories
      ↓
memories.py
      ↓
MemoryCreate schema
      ↓
MemoryService
      ↓
MemoryRepository
      ↓
PostgreSQL
```

---

# 62. API Documentation

FastAPI automatically provides:

```text
/docs
```

Swagger UI

```text
/redoc
```

ReDoc

```text
/openapi.json
```

OpenAPI specification.

These are enabled in development.

Production exposure can be restricted or protected later.

---

# 63. API Versioning

Current version:

```text
/api/v1
```

Future breaking changes will use:

```text
/api/v2
```

Existing v1 endpoints should not be silently changed in breaking ways.

---

# 64. API Testing

Every major module should have:

### Unit tests

For:

* Services
* Business rules
* Validation
* Utility functions

### Integration tests

For:

* Supabase
* Authentication
* Database operations
* Storage

### API tests

For:

* Successful requests
* Unauthorized requests
* Forbidden requests
* Invalid data
* Missing resources
* Relationship isolation
* Scheduled content
* User-specific deletion

---

# 65. Critical Security Test

The following scenario must always fail:

```text
Partner A

GET /memories/<Partner B's unrelated resource>
```

Expected:

```http
403 Forbidden
```

or:

```http
404 Not Found
```

depending on the security policy.

The API must never expose data simply because a valid UUID was supplied.

---

# 66. API Design Completion Criteria

The API design is considered complete when:

* Authentication flow is defined.
* Supabase JWT verification is defined.
* Relationship authorization is defined.
* Core CRUD endpoints are defined.
* Pagination is defined.
* Search/filtering is defined.
* Media handling is defined.
* Calendar integration is defined.
* AI architecture is provider-independent.
* AI permissions are defined.
* Scheduled content is protected.
* User-specific deletion is defined.
* Error handling is defined.
* API versioning is defined.
* OpenAPI documentation is defined.
* Testing requirements are defined.

---

# 67. Future API Modules

Potential future additions:

```text
Notifications
Mobile Push
Advanced Analytics
Relationship Export
PDF Book Generation
Advanced AI Analysis
More Google integrations
Additional calendar providers
Offline synchronization
```

These are intentionally not required for the initial production version.

---

# 68. Final API Architecture

```text
                         ┌─────────────────┐
                         │  React Frontend │
                         └────────┬────────┘
                                  │
                              HTTPS / REST
                                  │
                                  ▼
                         ┌─────────────────┐
                         │     FastAPI     │
                         │    /api/v1      │
                         └────────┬────────┘
                                  │
             ┌────────────────────┼────────────────────┐
             │                    │                    │
             ▼                    ▼                    ▼
       Authentication        Business Logic        AI Service
             │                    │                    │
             ▼                    ▼                    ▼
       Supabase Auth          Repository          AI Provider
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
             PostgreSQL                  Supabase Storage
                    │
                    ▼
              Relationship Data
```

**Status: API Design v1.0 — Complete**
