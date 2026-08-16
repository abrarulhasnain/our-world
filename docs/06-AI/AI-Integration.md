# OUR WORLD

# AI INTEGRATION & AI SAFETY DOCUMENT

**Version:** 1.0
**Project:** Our World
**Platform:** Web Application
**Frontend:** React + JavaScript + Tailwind CSS
**Backend:** FastAPI + Python
**Database / Auth:** Supabase
**AI Provider:** Google Gemini API
**AI Architecture:** Backend-controlled AI service
**Primary Users:** Two partners
**Language:** English

---

# 1. Document Purpose

This document defines how Artificial Intelligence is integrated into **Our World**.

It specifies:

* AI features
* AI architecture
* Gemini integration
* Data access
* Permission management
* Privacy boundaries
* Prompt architecture
* AI-generated content
* AI conversation storage
* Automated insights
* Safety rules
* Error handling
* AI cost management
* Future extensibility

The goal is to make AI useful while maintaining strong control over the couple's personal data.

---

# 2. AI Philosophy

AI in Our World should behave as:

> **A warm relationship companion that helps the couple understand, remember, plan, and communicate better.**

It must not behave as:

* A therapist
* A psychologist
* A relationship judge
* A replacement for human communication
* A third partner
* An authority deciding whether the relationship is healthy

The AI should assist rather than control.

---

# 3. AI Provider

Our World will use:

**Google Gemini API**

The backend communicates with Gemini.

The React frontend must **never directly call the Gemini API**.

Architecture:

```text
React Frontend
      ↓
FastAPI Backend
      ↓
AI Service Layer
      ↓
Google Gemini API
      ↓
AI Response
      ↓
FastAPI
      ↓
React
```

---

# 4. Why AI Must Be Backend Controlled

The Gemini API key must never be exposed to the browser.

Incorrect:

```text
React
  ↓
Gemini API
```

Correct:

```text
React
  ↓
FastAPI
  ↓
Permission Check
  ↓
Data Preparation
  ↓
Gemini
```

The backend is responsible for:

* Authentication
* Authorization
* Permission checking
* Data retrieval
* Data filtering
* Prompt construction
* Gemini communication
* Response validation
* AI conversation storage
* Usage tracking

---

# 5. AI Architecture

The AI subsystem consists of several logical components.

```text
                    ┌──────────────────┐
                    │  React Frontend  │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  FastAPI API     │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ AI Permission    │
                    │ Manager          │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ AI Context       │
                    │ Builder          │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ Prompt Manager   │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ Gemini Service   │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Google Gemini    │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Response         │
                    │ Validator        │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Database / User  │
                    └──────────────────┘
```

---

# 6. AI Feature Inventory

Our World will support the following AI features.

## 6.1 AI Relationship Journal

Generates a monthly narrative based on relationship activity.

Example:

> March was a busy month for both of you. Even though university kept you occupied, you continued adding memories and checking in with each other...

The journal should feel like a story rather than a statistical report.

---

# 6.2 Relationship Insights

AI analyzes relevant relationship activity and generates gentle observations.

Example:

> You both seem to have created more memories this month than last month.

Insights must avoid judgment.

---

# 6.3 Conversation Starters

AI generates conversation topics based on relevant relationship context.

Examples:

* Future plans
* Memories
* Interests
* Recent events
* Unfinished conversations
* Q&A topics

Example:

> You haven't talked about your future home ideas recently. Maybe that's a fun conversation for tonight.

---

# 6.4 Conflict Pattern Detector

AI can analyze:

* Something Bothered Me entries
* Check-ins
* Resolved conflicts
* Unresolved conflicts

Example:

> Several recent entries mention communication becoming difficult during busy university weeks.

The AI should not state:

> Your relationship has a communication problem.

Instead:

> This topic appears repeatedly and may be worth discussing together.

---

# 6.5 Love Language Insights

AI can examine logged behavior such as:

* Appreciation messages
* Affection
* Planning activities
* Voice messages
* Treats
* Supportive actions
* Future planning

It may generate observations such as:

> Abrar appears to express affection frequently through planning and acts of service.

This is an observation, not a psychological diagnosis.

---

# 6.6 What Would Make Today Better?

Each partner can answer:

> What would make today better?

AI can analyze the responses and identify whether a supportive action may help.

Example:

User:

> I just want someone to talk to today.

AI may generate:

> Manahil may appreciate a little extra conversation today.

The system must avoid revealing unnecessary details from the original private response.

---

# 6.7 Relationship Trivia

AI can generate questions from stored relationship information.

Example:

> What is Manahil's favorite dessert?

The answer should come from information already stored in Our World.

---

# 6.8 Weekly Challenges

AI generates small relationship challenges.

Examples:

* Tell your partner one thing you've never said.
* Share a favorite memory.
* Plan something small together.
* Write three things you appreciate about each other.

Challenges should remain positive and realistic.

---

# 6.9 Memory Story Generation

AI can turn selected memories into a narrative.

Input:

```text
Date
Location
Photos
Description
People
Notes
```

Output:

> That evening started as an ordinary day at university but somehow became one of those small moments you both still remember...

The user must be able to edit generated content.

---

# 6.10 Monthly Relationship Recap

AI summarizes the month's relationship activity.

Potential inputs:

* Memories
* Firsts
* Treats
* Affection
* Check-ins
* Appreciations
* Future plans
* Challenges
* Important dates

Output:

* Narrative
* Highlights
* Positive moments
* Things to discuss
* Upcoming events

---

# 7. Automatic AI Insights

AI is allowed to generate periodic insights automatically.

Architecture:

```text
Scheduled Backend Task
        ↓
Check AI Permissions
        ↓
Collect Allowed Data
        ↓
Generate Context
        ↓
Gemini
        ↓
Validate Response
        ↓
Save Insight
        ↓
Display Inside Application
```

No external notification is sent.

---

# 8. AI Permission System

Our World uses **two levels of AI permission**.

## 8.1 Global AI Permission

Example:

```text
Allow AI to use my relationship data

[ ON ]
```

If disabled, AI features requiring that user's data cannot access it.

---

## 8.2 Per-Feature Permission

Users can control individual features.

Example:

```text
AI Permissions

AI Journal              ON
Relationship Insights   ON
Conflict Analysis      OFF
Love Language           ON
Daily Needs             OFF
Conversation Starters   ON
```

---

# 9. Shared Data Permission

Some AI features require data from both partners.

Example:

```text
Abrar → AI Permission: ON
Manahil → AI Permission: ON

Shared AI analysis: AVAILABLE
```

If one partner has not granted permission:

```text
Abrar → ON
Manahil → OFF

Shared analysis: BLOCKED
```

The system must not bypass the missing permission.

---

# 10. Private Vault AI Access

Private Vault content follows a stricter rule.

AI cannot automatically access Private Vault content.

Default:

```text
Private Vault
     ↓
AI Access
     ↓
DENIED
```

For a specific action, the owner can explicitly authorize access.

Example:

```text
Analyze this private note with AI?

[ Allow Once ]
[ Cancel ]
```

This is a one-time explicit permission.

---

# 11. AI Data Access Pipeline

Every AI request must follow:

```text
User Request
     ↓
Authentication
     ↓
Authorization
     ↓
Feature Permission
     ↓
Private Data Check
     ↓
Partner Permission Check
     ↓
Relevant Data Collection
     ↓
AI Context Construction
     ↓
Gemini Request
     ↓
Response Validation
     ↓
Save / Display
```

There must never be unrestricted database access from the AI layer.

---

# 12. AI Context Builder

The AI Context Builder determines what information is relevant to a specific AI request.

Example:

For Conversation Starter:

```text
Recent memories
Future plans
Recent Q&A
Upcoming events
Recent interests
```

There is no reason to send:

```text
Treat history
Private Vault
Unrelated old memories
Authentication information
```

unless specifically required.

---

# 13. AI Data Access Levels

The AI system should conceptually divide information into:

### Level 1 — Public to the Relationship

Shared content:

* Shared memories
* Shared plans
* Shared timeline
* Shared events

### Level 2 — Partner Data

Information belonging to one partner:

* Know Me
* Personal preferences
* Their own entries

Requires that partner's AI permission.

### Level 3 — Private Vault

Personal private content.

Requires explicit per-action permission.

### Level 4 — System Data

Never sent to AI:

* Passwords
* Authentication tokens
* API keys
* Session information
* Database credentials
* Internal security data

---

# 14. Raw Data Policy

The selected architecture allows raw relationship data to be sent to Gemini when an authorized AI feature requires it.

However, the system should still follow **data minimization**.

Only relevant information should normally be included.

Example:

A memory-story request should not automatically send the entire relationship database.

---

# 15. Gemini API Integration

The backend should have a dedicated service.

Conceptually:

```text
backend/
└── app/
    └── services/
        └── ai/
            ├── gemini_service.py
            ├── ai_manager.py
            ├── permission_manager.py
            ├── context_builder.py
            ├── prompt_manager.py
            └── response_validator.py
```

The exact structure can be refined during implementation.

---

# 16. Gemini Configuration

AI configuration should be stored in environment variables.

Example:

```text
GEMINI_API_KEY=...
GEMINI_MODEL=...
```

The API key must never be committed to Git.

It must not appear in:

* React code
* Browser requests
* Public repositories
* Frontend environment variables

---

# 17. Prompt Architecture

Prompts should not be scattered throughout API route files.

Use a centralized prompt management system.

Conceptually:

```text
Prompt Manager
│
├── journal_prompt
├── insight_prompt
├── conflict_prompt
├── conversation_prompt
├── trivia_prompt
├── challenge_prompt
├── recap_prompt
└── daily_needs_prompt
```

This makes prompts easier to:

* Update
* Test
* Version
* Debug
* Improve

---

# 18. System Prompt Principles

The global AI instruction should establish:

```text
You are the AI companion inside Our World.

You help two partners:
- remember their story
- communicate better
- plan their future
- appreciate each other
- discover patterns in their own data

You must:
- remain neutral
- avoid judgment
- avoid diagnosing
- avoid manipulation
- respect permissions
- never invent relationship facts
- clearly distinguish facts from interpretations
```

---

# 19. Non-Diagnostic Policy

AI must never diagnose:

* Depression
* Anxiety disorders
* Personality disorders
* Attachment disorders
* Abuse
* Mental illnesses

It must also avoid definitive statements such as:

> "Your partner is toxic."

Instead:

> "Some recent entries describe repeated frustration around communication. It may be worth discussing this pattern together."

---

# 20. Relationship Safety

The AI must not encourage:

* Manipulation
* Emotional blackmail
* Revenge
* Jealousy games
* Surveillance
* Coercive behavior
* Testing the partner
* Deceptive behavior

It should encourage direct, respectful communication.

---

# 21. No Partner Ranking

AI must not rank partners.

Avoid:

```text
Abrar is 72% better at the relationship.
```

Avoid:

```text
Manahil cares more.
```

Relationship XP and statistics are for fun and reflection, not judging who is the better partner.

---

# 22. AI Interpretation Rules

AI-generated observations should distinguish:

### Fact

> You added 12 memories in March.

### Observation

> March contained more memories than February.

### Interpretation

> This may indicate that you were intentionally documenting more moments together.

The AI should avoid presenting interpretation as fact.

---

# 23. AI Hallucination Prevention

AI must not invent:

* Dates
* Memories
* Events
* Quotes
* Feelings
* Conversations
* Partner preferences

If information is missing:

> I don't have enough information to determine that.

Generated stories should be clearly based on supplied information.

---

# 24. AI Response Validation

Gemini responses should pass through a validation layer before being stored or displayed.

Conceptually:

```text
Gemini Response
      ↓
Format Validation
      ↓
Safety Validation
      ↓
Fact / Structure Validation
      ↓
Application
```

Structured AI outputs should preferably use JSON schemas where appropriate.

---

# 25. Structured AI Output

For features requiring structured information:

```json
{
  "title": "...",
  "summary": "...",
  "observations": [],
  "suggestions": []
}
```

The backend validates the structure before returning it to React.

---

# 26. AI Conversation History

AI conversations are saved.

Each conversation can contain:

```text
Conversation
├── User
├── Timestamp
├── Feature
├── User Message
├── AI Response
└── Metadata
```

Example:

```text
AI Journal
March 2026
Generated on: ...
```

---

# 27. AI Conversation Management

Users should be able to:

* View previous AI conversations
* Continue a conversation
* Delete conversations
* Start a new conversation

The UI should make it clear which feature generated the conversation.

---

# 28. AI Usage Tracking

The backend should track AI usage.

Potential fields:

```text
user_id
feature
timestamp
model
request_status
token_usage
estimated_cost
```

This helps monitor the Gemini free-tier usage.

---

# 29. Free-Tier Protection

Because the project initially uses the Gemini free tier, the backend should prevent unnecessary AI calls.

Strategies:

* Cache generated insights
* Avoid regenerating unchanged content
* Generate monthly journals once
* Generate periodic insights on schedule
* Rate-limit repeated requests
* Store generated results
* Use smaller prompts when possible

---

# 30. Automatic Insight Frequency

Automatic insights should not run constantly.

Recommended model:

```text
Periodic Job
      ↓
Check whether enough new data exists
      ↓
If yes → Generate Insight
      ↓
If no → Skip
```

This prevents wasting API requests.

---

# 31. AI Caching

Example:

```text
March Relationship Journal
        ↓
Generated once
        ↓
Saved
        ↓
Displayed repeatedly
```

Opening the journal should not trigger another Gemini request.

---

# 32. AI Failure Handling

If Gemini is unavailable:

```text
AI is temporarily unavailable.

Your relationship data is safe.
Please try again later.
```

The rest of the application must continue working.

AI is an enhancement, not a core dependency for normal relationship management.

---

# 33. AI Timeout

AI requests should have a reasonable timeout.

If the request takes too long:

```text
We couldn't get an AI response right now.

[ Try Again ]
```

---

# 34. Gemini API Error Handling

Possible errors:

```text
Authentication Error
Rate Limit
Quota Exceeded
Timeout
Invalid Request
Model Error
Network Error
Malformed Response
```

The backend converts provider-specific errors into application-friendly responses.

---

# 35. AI Permission Denied

If AI permission is disabled:

```text
AI access is currently disabled.

Enable AI access in Settings
to use this feature.
```

No data should be sent to Gemini.

---

# 36. Partner Permission Missing

Example:

```text
This insight requires shared relationship data.

Both partners must allow AI access
for this feature.
```

The system must not reveal which specific private data is unavailable unless appropriate.

---

# 37. AI Settings

Settings page:

```text
AI & PRIVACY

AI Access
[ ON ]

Feature Permissions

AI Journal
[ ON ]

Relationship Insights
[ ON ]

Conflict Analysis
[ ON ]

Love Language
[ ON ]

Conversation Starters
[ ON ]

Daily Needs
[ ON ]

Trivia
[ ON ]

Challenges
[ ON ]
```

---

# 38. Private Vault AI Permission UI

When attempting AI analysis:

```text
PRIVATE NOTE

AI access is disabled for this note.

Allow AI to analyze this note once?

[ Allow Once ]
[ Cancel ]
```

The decision applies only to the requested action unless the user explicitly chooses otherwise.

---

# 39. AI Dashboard

The AI section should contain:

```text
🤖 AI CENTER

┌───────────────────────────────┐
│ Monthly Journal               │
│ March 2026                    │
│ [ Read ]                      │
└───────────────────────────────┘

┌───────────────────────────────┐
│ Something Our World Noticed   │
│ ...                           │
└───────────────────────────────┘

┌───────────────────────────────┐
│ Conversation Starter          │
│ ...                           │
└───────────────────────────────┘

┌───────────────────────────────┐
│ Relationship Insights         │
│ ...                           │
└───────────────────────────────┘
```

---

# 40. AI Journal Generation Flow

```text
End of Month
      ↓
Scheduler
      ↓
Check Permissions
      ↓
Collect Relevant Monthly Data
      ↓
Build Context
      ↓
Generate Prompt
      ↓
Gemini
      ↓
Validate
      ↓
Save Journal
      ↓
Display in AI Center
```

---

# 41. AI Conversation Starter Flow

```text
User opens Conversation Starters
          ↓
Retrieve relevant context
          ↓
Permission check
          ↓
Gemini
          ↓
Generate 3–5 suggestions
          ↓
Display
```

---

# 42. AI Conflict Analysis Flow

```text
Conflict Data
      ↓
Permission Check
      ↓
Both Partners Allowed?
      ↓
YES
      ↓
Context Builder
      ↓
Gemini
      ↓
Pattern Extraction
      ↓
Gentle Insight
      ↓
Save
```

---

# 43. AI Love Language Flow

The AI examines logged behaviors over a meaningful time period.

It should avoid making conclusions from extremely small samples.

Example:

```text
Insufficient data

Continue using Our World to generate
more meaningful observations.
```

---

# 44. Daily Needs Flow

```text
Abrar submits response
Manahil submits response
        ↓
Permission Check
        ↓
AI Analysis
        ↓
Determine whether a supportive
nudge is appropriate
        ↓
Generate gentle suggestion
        ↓
Display inside application
```

The original response should not automatically be exposed to the partner.

---

# 45. AI and Scheduled Content

AI must respect scheduled unlock dates.

If a message is sealed until:

```text
14 February 2030
```

AI cannot access its content before that date unless the owner explicitly grants temporary AI access.

---

# 46. AI and Deleted Data

If a user deletes data that was previously used by an AI feature:

* Future AI requests cannot access the deleted data.
* Existing generated AI content may remain unless the user deletes it.
* The application should clearly document this behavior.

---

# 47. AI and Search

AI-assisted search may help find information inside Our World.

Example:

> "When did Manahil first mention wanting to visit Skardu?"

The system searches authorized application data and returns relevant results.

AI must not search unauthorized private content.

---

# 48. AI Generated Content Ownership

Generated:

* Stories
* Journals
* Insights
* Questions
* Challenges

belong to the application users as part of their relationship data.

Users should be able to:

* Edit
* Save
* Delete
* Export

AI-generated text should remain editable.

---

# 49. AI Transparency

Where useful, the interface should indicate:

```text
Generated with AI
```

The system should not pretend that AI-generated stories were personally written by the partner.

---

# 50. AI Prompt Versioning

Every AI feature should have a prompt version.

Example:

```text
journal_prompt_v1
journal_prompt_v2
```

Generated content can store:

```text
prompt_version
model
generated_at
```

This helps debug changes over time.

---

# 51. AI Logging

Application logs should capture technical information such as:

```text
feature
timestamp
request_id
status
latency
model
error_type
```

Logs must not unnecessarily contain complete sensitive relationship content.

---

# 52. AI Security Rules

Never expose:

```text
GEMINI_API_KEY
Database credentials
Supabase service keys
Authentication tokens
Internal system prompts
```

to the client.

---

# 53. AI API Endpoints

Potential backend API structure:

```text
/api/ai/journal
/api/ai/insights
/api/ai/conversation-starters
/api/ai/conflict-patterns
/api/ai/love-language
/api/ai/daily-needs
/api/ai/trivia
/api/ai/challenges
/api/ai/memory-story
/api/ai/recap
```

These endpoints are conceptual and may be consolidated during implementation.

---

# 54. AI Permission Endpoints

Potential endpoints:

```text
/api/ai/permissions
/api/ai/permissions/{feature}
/api/ai/private-access
```

The backend must always enforce permissions server-side.

Frontend permissions are only UI controls.

---

# 55. AI Database Requirements

The database should support entities conceptually similar to:

```text
ai_permissions
ai_conversations
ai_messages
ai_generated_content
ai_insights
ai_usage
ai_jobs
```

Exact schema is defined in the Database Design Document.

---

# 56. Background AI Jobs

Automatic features can use background jobs.

Examples:

```text
Monthly Journal
Periodic Insights
Relationship Recap
Pattern Analysis
```

The job system should:

1. Check whether generation is needed.
2. Check permissions.
3. Collect allowed data.
4. Generate context.
5. Call Gemini.
6. Validate output.
7. Save result.
8. Record usage.

---

# 57. AI Safety Checklist

Before every AI request:

```text
☑ User authenticated
☑ User authorized
☑ AI globally enabled
☑ Feature enabled
☑ Partner permission checked
☑ Private Vault permission checked
☑ Unlock dates respected
☑ Relevant data selected
☑ No system secrets included
☑ Prompt constructed
☑ Gemini request sent
☑ Response validated
☑ Result safely stored
```

---

# 58. AI Design Principle

The most important architectural rule is:

> **The AI should never decide what it is allowed to see. The application decides first; the AI receives only what the application permits.**

This means:

```text
Database
   ↓
Permission System
   ↓
Context Builder
   ↓
AI
```

and never:

```text
Database
   ↓
AI
   ↓
"AI decides what it needs"
```

---

# 59. Future AI Expansion

The architecture should allow future features such as:

* AI memory search
* AI-generated anniversary letters
* Personalized date ideas
* Gift suggestions
* Future-plan recommendations
* Memory-based storytelling
* Relationship milestone summaries
* Voice-memory organization
* Personalized conversation games
* AI-assisted relationship scrapbook creation

New AI features must use the same permission and safety architecture.

---

# 60. AI Integration Completion Criteria

The AI subsystem is considered ready for development when:

* Gemini integration architecture is defined.
* Backend-only API access is defined.
* AI permissions are defined.
* Per-feature permissions are defined.
* Shared-data permission is defined.
* Private Vault access rules are defined.
* AI feature inventory is defined.
* Prompt architecture is defined.
* AI response validation is defined.
* AI conversation storage is defined.
* Automatic insight generation is defined.
* AI usage tracking is defined.
* Free-tier protection is defined.
* Failure handling is defined.
* Non-diagnostic policy is defined.
* Security rules are defined.
* Background AI jobs are defined.
* AI API structure is defined.

---

# 61. Final AI Architecture

The final architecture for Our World is:

```text
                         OUR WORLD
                             │
                             ▼
                     React Frontend
                             │
                             ▼
                      FastAPI Backend
                             │
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
       Authentication                AI Permission
                                           │
                                           ▼
                                  Context Builder
                                           │
                                           ▼
                                    Prompt Manager
                                           │
                                           ▼
                                    Gemini Service
                                           │
                                           ▼
                                    Google Gemini
                                           │
                                           ▼
                                  Response Validator
                                           │
                            ┌──────────────┴──────────────┐
                            │                             │
                            ▼                             ▼
                       Database                     Frontend
```

The central rule remains:

> **Our World owns the data-access decision. Gemini only receives data after Our World has decided that the AI is allowed to see it.**

**Status: AI Integration & AI Safety Document v1.0 — Complete**
