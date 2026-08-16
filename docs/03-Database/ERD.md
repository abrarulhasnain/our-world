# OUR WORLD

## Entity Relationship Diagram (ERD)

**Version:** 1.0
**Database:** Supabase PostgreSQL
**Project:** Our World
**Status:** Baseline ERD

---

# 1. Purpose

This document defines the relationships between the major database entities of **Our World**.

The ERD is based on:

* SRS v1.0
* SDD v1.0
* DDD v1.0

The database follows a relationship-centered architecture where two users belong to one relationship.

---

# 2. Core Relationship Architecture

```mermaid
erDiagram

    PROFILES ||--o{ RELATIONSHIP_MEMBERS : joins
    RELATIONSHIPS ||--|{ RELATIONSHIP_MEMBERS : contains
    RELATIONSHIPS ||--|| RELATIONSHIP_SETTINGS : has

    PROFILES {
        uuid id PK
        text display_name
        text avatar_url
        date date_of_birth
        timestamptz created_at
        timestamptz updated_at
    }

    RELATIONSHIPS {
        uuid id PK
        text relationship_name
        date anniversary_date
        text cover_image_url
        timestamptz created_at
        timestamptz updated_at
    }

    RELATIONSHIP_MEMBERS {
        uuid id PK
        uuid relationship_id FK
        uuid user_id FK
        timestamptz joined_at
    }

    RELATIONSHIP_SETTINGS {
        uuid relationship_id PK, FK
        text timezone
        text default_currency
        boolean anniversary_enabled
        timestamptz created_at
        timestamptz updated_at
    }
```

### Important rule

A relationship contains exactly **two partners**.

```text
Relationship
      │
      ├── Partner A
      │
      └── Partner B
```

---

# 3. Calendar & Important Dates

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ IMPORTANT_DATES : contains
    RELATIONSHIPS ||--o{ CALENDAR_EVENTS : contains

    PROFILES ||--o{ IMPORTANT_DATES : creates
    PROFILES ||--o{ CALENDAR_EVENTS : creates

    IMPORTANT_DATES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        date date
        time time
        text recurrence_rule
        text category
        timestamptz created_at
        timestamptz deleted_at
    }

    CALENDAR_EVENTS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        timestamptz start_at
        timestamptz end_at
        text location
        boolean all_day
        text recurrence_rule
        text google_event_id
        timestamptz created_at
        timestamptz deleted_at
    }
```

Supports:

* Birthdays
* Anniversary
* First meeting
* First call
* Eid
* Special events
* Custom dates
* Recurring events
* Google Calendar synchronization

---

# 4. Memories

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ MEMORIES : contains
    PROFILES ||--o{ MEMORIES : creates

    MEMORIES ||--o{ MEMORY_MEDIA : contains
    MEDIA ||--o{ MEMORY_MEDIA : attached_to

    MEMORIES ||--o{ MEMORY_TAGS : tagged_with
    TAGS ||--o{ MEMORY_TAGS : contains

    RELATIONSHIPS ||--o{ TAGS : owns
    PROFILES ||--o{ TAGS : creates

    MEMORIES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        date memory_date
        text location
        text visibility
        timestamptz unlock_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    MEDIA {
        uuid id PK
        uuid relationship_id FK
        uuid uploaded_by FK
        text storage_path
        text original_filename
        text mime_type
        bigint file_size
        text media_type
        timestamptz created_at
        timestamptz deleted_at
    }

    MEMORY_MEDIA {
        uuid memory_id FK
        uuid media_id FK
        integer display_order
    }

    TAGS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text name
        timestamptz created_at
    }

    MEMORY_TAGS {
        uuid memory_id FK
        uuid tag_id FK
    }
```

A single memory can therefore contain:

```text
Memory
 ├── Photo
 ├── Photo
 ├── Video
 └── Audio
```

and multiple tags.

---

# 5. Per-User Deletion

```mermaid
erDiagram

    PROFILES ||--o{ USER_DELETED_CONTENT : deletes

    USER_DELETED_CONTENT {
        uuid id PK
        uuid user_id FK
        text resource_type
        uuid resource_id
        timestamptz deleted_at
    }
```

Example:

```text
Abrar deletes Memory #123
        ↓
USER_DELETED_CONTENT
        ↓
Abrar cannot see it

Manahil
        ↓
Still sees Memory #123
```

This is important because **deleting shared content does not automatically delete it for the other partner.**

---

# 6. Affection System

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ AFFECTION_BALANCES : contains
    PROFILES ||--o{ AFFECTION_BALANCES : owns

    RELATIONSHIPS ||--o{ AFFECTION_TRANSACTIONS : records
    PROFILES ||--o{ AFFECTION_TRANSACTIONS : performs
    PROFILES ||--o{ AFFECTION_TRANSACTIONS : receives

    AFFECTION_BALANCES {
        uuid id PK
        uuid relationship_id FK
        uuid user_id FK
        text affection_type
        integer balance
        timestamptz updated_at
    }

    AFFECTION_TRANSACTIONS {
        uuid id PK
        uuid relationship_id FK
        uuid actor_user_id FK
        uuid target_user_id FK
        text affection_type
        integer amount
        text transaction_type
        text reason
        timestamptz created_at
    }
```

Example:

```text
Manahil
   │
   │ sends 1 kiss
   ▼
Abrar

Manahil's balance:
3 → 2

Transaction:
-1 Kiss
```

Every balance modification produces a transaction.

---

# 7. Future & After-Marriage Planning

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ FUTURE_PLANS : contains
    PROFILES ||--o{ FUTURE_PLANS : creates

    FUTURE_PLANS ||--o{ FUTURE_PLAN_MEDIA : contains
    MEDIA ||--o{ FUTURE_PLAN_MEDIA : attached_to

    FUTURE_PLANS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        text category
        numeric estimated_cost
        text currency
        integer priority
        date planned_date
        text status
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    FUTURE_PLAN_MEDIA {
        uuid future_plan_id FK
        uuid media_id FK
        integer display_order
    }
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

# 8. Treats & Gifts

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ TREATS : contains
    PROFILES ||--o{ TREATS : creates
    PROFILES ||--o{ TREATS : owes
    PROFILES ||--o{ TREATS : receives

    RELATIONSHIPS ||--o{ TREAT_WISHLIST : contains
    PROFILES ||--o{ TREAT_WISHLIST : creates

    RELATIONSHIPS ||--o{ GIFTS : contains
    PROFILES ||--o{ GIFTS : creates
    PROFILES ||--o{ GIFTS : receives

    TREATS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        uuid owed_by FK
        uuid owed_to FK
        text title
        text description
        text status
        date due_date
        timestamptz completed_at
        timestamptz created_at
    }

    TREAT_WISHLIST {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        integer priority
        text status
        timestamptz created_at
    }

    GIFTS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        uuid recipient_id FK
        text title
        text description
        numeric estimated_cost
        text currency
        date gift_date
        text status
        text visibility
        timestamptz unlock_at
        timestamptz created_at
    }
```

---

# 9. Communication & Conflict Resolution

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ RELATIONSHIP_ISSUES : contains
    PROFILES ||--o{ RELATIONSHIP_ISSUES : creates

    RELATIONSHIPS ||--o{ MISUNDERSTANDINGS : contains
    MISUNDERSTANDINGS ||--o{ MISUNDERSTANDING_PERSPECTIVES : has
    PROFILES ||--o{ MISUNDERSTANDING_PERSPECTIVES : submits

    RELATIONSHIPS ||--o{ CHECKINS : contains
    PROFILES ||--o{ CHECKINS : submits

    RELATIONSHIPS ||--o{ APPRECIATIONS : contains
    PROFILES ||--o{ APPRECIATIONS : creates
    PROFILES ||--o{ APPRECIATIONS : receives

    RELATIONSHIPS ||--o{ APOLOGIES : contains
    PROFILES ||--o{ APOLOGIES : creates
    PROFILES ||--o{ APOLOGIES : receives

    RELATIONSHIPS ||--o{ EMOTIONAL_DRAFTS : contains
    PROFILES ||--o{ EMOTIONAL_DRAFTS : creates

    RELATIONSHIP_ISSUES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text what_happened
        text how_it_felt
        text what_i_wish
        text response
        text status
        text visibility
        timestamptz unlock_at
        timestamptz resolved_at
    }

    MISUNDERSTANDINGS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text status
        timestamptz created_at
        timestamptz resolved_at
    }

    MISUNDERSTANDING_PERSPECTIVES {
        uuid id PK
        uuid misunderstanding_id FK
        uuid user_id FK
        text perspective
        timestamptz created_at
        timestamptz revealed_at
    }

    CHECKINS {
        uuid id PK
        uuid relationship_id FK
        uuid user_id FK
        date checkin_date
        text what_went_well
        text what_bothered
        text what_made_happy
        text improvement
        text additional_note
        timestamptz created_at
    }

    APPRECIATIONS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        uuid recipient_id FK
        text title
        text message
        timestamptz unlock_at
        timestamptz created_at
    }

    APOLOGIES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        uuid recipient_id FK
        text what_happened
        text my_role
        text perceived_impact
        text apology
        text commitment
        text need_from_partner
        text status
        timestamptz created_at
    }

    EMOTIONAL_DRAFTS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text content
        timestamptz available_at
        text status
        timestamptz created_at
        timestamptz shared_at
    }
```

---

# 10. Know Me & Personal Memory

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ KNOW_ME_CATEGORIES : contains
    PROFILES ||--o{ KNOW_ME_CATEGORIES : creates

    KNOW_ME_CATEGORIES ||--o{ KNOW_ME_ENTRIES : contains
    PROFILES ||--o{ KNOW_ME_ENTRIES : owns

    RELATIONSHIPS ||--o{ MENTIONED_ITEMS : contains
    PROFILES ||--o{ MENTIONED_ITEMS : records
    PROFILES ||--o{ MENTIONED_ITEMS : mentioned_by

    RELATIONSHIPS ||--o{ OBSERVATIONS : contains
    PROFILES ||--o{ OBSERVATIONS : creates
    PROFILES ||--o{ OBSERVATIONS : receives

    KNOW_ME_CATEGORIES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text name
        timestamptz created_at
    }

    KNOW_ME_ENTRIES {
        uuid id PK
        uuid category_id FK
        uuid user_id FK
        text title
        text value
        timestamptz created_at
        timestamptz updated_at
    }

    MENTIONED_ITEMS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        uuid mentioned_by FK
        text content
        date source_date
        text status
        timestamptz created_at
    }

    OBSERVATIONS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        uuid about_user FK
        text content
        timestamptz unlock_at
        timestamptz created_at
        timestamptz gifted_at
    }
```

---

# 11. Relationship Dictionary

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ DICTIONARY_ENTRIES : contains
    PROFILES ||--o{ DICTIONARY_ENTRIES : creates

    DICTIONARY_ENTRIES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text term
        text meaning
        text origin_story
        date origin_date
        timestamptz created_at
        timestamptz updated_at
    }
```

---

# 12. Relationship Q&A

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ QA_QUESTIONS : contains
    QA_QUESTIONS ||--o{ QA_ANSWERS : receives
    PROFILES ||--o{ QA_ANSWERS : submits

    QA_QUESTIONS {
        uuid id PK
        uuid relationship_id FK
        text question
        text source
        timestamptz created_at
    }

    QA_ANSWERS {
        uuid id PK
        uuid question_id FK
        uuid user_id FK
        text answer
        timestamptz created_at
        timestamptz revealed_at
    }
```

This supports:

```text
Question
   ↓
Abrar answers
   ↓
Manahil answers
   ↓
Reveal
   ↓
Both answers shown
```

---

# 13. Relationship Trivia

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ TRIVIA_QUESTIONS : generates
    TRIVIA_QUESTIONS ||--o{ TRIVIA_ATTEMPTS : receives
    PROFILES ||--o{ TRIVIA_ATTEMPTS : answers

    TRIVIA_QUESTIONS {
        uuid id PK
        uuid relationship_id FK
        text question
        text correct_answer
        text source_entity
        uuid source_id
        timestamptz created_at
    }

    TRIVIA_ATTEMPTS {
        uuid id PK
        uuid question_id FK
        uuid user_id FK
        text answer
        boolean is_correct
        timestamptz answered_at
    }
```

---

# 14. Relationship XP

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ XP_TRANSACTIONS : records
    PROFILES ||--o{ XP_TRANSACTIONS : earns

    XP_TRANSACTIONS {
        uuid id PK
        uuid relationship_id FK
        uuid user_id FK
        integer amount
        text action_type
        uuid reference_id
        timestamptz created_at
    }
```

XP is an activity/reward layer and should not be treated as a measure of relationship quality.

---

# 15. Challenges

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ CHALLENGES : contains
    CHALLENGES ||--o{ CHALLENGE_COMPLETIONS : receives
    PROFILES ||--o{ CHALLENGE_COMPLETIONS : completes

    CHALLENGES {
        uuid id PK
        uuid relationship_id FK
        text title
        text description
        date week_start
        date week_end
        timestamptz created_at
    }

    CHALLENGE_COMPLETIONS {
        uuid id PK
        uuid challenge_id FK
        uuid user_id FK
        timestamptz completed_at
        text note
    }
```

---

# 16. Time Capsules

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ TIME_CAPSULES : contains
    PROFILES ||--o{ TIME_CAPSULES : creates

    TIME_CAPSULES ||--o{ TIME_CAPSULE_ITEMS : contains
    PROFILES ||--o{ TIME_CAPSULE_ITEMS : creates
    MEDIA ||--o{ TIME_CAPSULE_ITEMS : contains

    TIME_CAPSULES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        timestamptz unlock_at
        text status
        timestamptz created_at
    }

    TIME_CAPSULE_ITEMS {
        uuid id PK
        uuid capsule_id FK
        uuid created_by FK
        text content_type
        text text_content
        uuid media_id
        timestamptz created_at
    }
```

---

# 17. Mirror Messages

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ MIRROR_MESSAGES : contains
    PROFILES ||--o{ MIRROR_MESSAGES : creates

    MIRROR_MESSAGES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text content
        timestamptz unlock_at
        timestamptz created_at
        timestamptz opened_at
    }
```

---

# 18. Voice Affirmations

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ VOICE_AFFIRMATIONS : contains
    PROFILES ||--o{ VOICE_AFFIRMATIONS : creates
    MEDIA ||--o{ VOICE_AFFIRMATIONS : stores

    VOICE_AFFIRMATIONS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        uuid media_id FK
        timestamptz created_at
    }
```

---

# 19. Relationship Seasons

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ RELATIONSHIP_SEASONS : contains
    PROFILES ||--o{ RELATIONSHIP_SEASONS : creates

    RELATIONSHIP_SEASONS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text season_name
        text description
        date start_date
        date end_date
        timestamptz created_at
    }
```

---

# 20. Monthly Recaps & AI Journal

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ MONTHLY_RECAPS : contains
    RELATIONSHIPS ||--o{ AI_JOURNAL_ENTRIES : contains

    MONTHLY_RECAPS {
        uuid id PK
        uuid relationship_id FK
        date month
        text title
        text generated_content
        boolean generated_by_ai
        timestamptz created_at
    }

    AI_JOURNAL_ENTRIES {
        uuid id PK
        uuid relationship_id FK
        date month
        text content
        text model_provider
        text model_name
        timestamptz generated_at
        timestamptz edited_at
    }
```

---

# 21. AI Architecture

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ AI_CONVERSATIONS : has
    PROFILES ||--o{ AI_CONVERSATIONS : starts

    AI_CONVERSATIONS ||--o{ AI_MESSAGES : contains

    RELATIONSHIPS ||--o{ AI_PERMISSIONS : controls
    PROFILES ||--o{ AI_PERMISSIONS : grants

    RELATIONSHIPS ||--o{ AI_INSIGHTS : generates

    AI_CONVERSATIONS {
        uuid id PK
        uuid relationship_id FK
        uuid user_id FK
        text title
        timestamptz created_at
        timestamptz updated_at
    }

    AI_MESSAGES {
        uuid id PK
        uuid conversation_id FK
        text role
        text content
        timestamptz created_at
    }

    AI_PERMISSIONS {
        uuid id PK
        uuid relationship_id FK
        uuid granted_by FK
        text data_scope
        boolean granted_to_ai
        timestamptz expires_at
        timestamptz created_at
        timestamptz revoked_at
    }

    AI_INSIGHTS {
        uuid id PK
        uuid relationship_id FK
        text insight_type
        text content
        date source_period_start
        date source_period_end
        timestamptz created_at
        timestamptz dismissed_at
    }
```

---

# 22. Daily Needs

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ DAILY_NEEDS : contains
    PROFILES ||--o{ DAILY_NEEDS : submits

    DAILY_NEEDS {
        uuid id PK
        uuid relationship_id FK
        uuid user_id FK
        text content
        date date
        text ai_nudge
        boolean shared_with_partner
        timestamptz created_at
    }
```

---

# 23. Relationship Timeline

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ RELATIONSHIP_MILESTONES : contains
    PROFILES ||--o{ RELATIONSHIP_MILESTONES : creates
    MEMORIES ||--o{ RELATIONSHIP_MILESTONES : references

    RELATIONSHIP_MILESTONES {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text title
        text description
        date milestone_date
        text category
        uuid memory_id
        timestamptz created_at
    }
```

---

# 24. Collections

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ COLLECTIONS : contains
    PROFILES ||--o{ COLLECTIONS : creates

    COLLECTIONS ||--o{ COLLECTION_ITEMS : contains
    PROFILES ||--o{ COLLECTION_ITEMS : adds

    COLLECTIONS {
        uuid id PK
        uuid relationship_id FK
        uuid created_by FK
        text name
        text description
        timestamptz created_at
    }

    COLLECTION_ITEMS {
        uuid id PK
        uuid collection_id FK
        text resource_type
        uuid resource_id
        uuid added_by FK
        timestamptz created_at
    }
```

---

# 25. Custom Fields

```mermaid
erDiagram

    RELATIONSHIPS ||--o{ CUSTOM_FIELD_DEFINITIONS : owns
    PROFILES ||--o{ CUSTOM_FIELD_DEFINITIONS : creates

    CUSTOM_FIELD_DEFINITIONS ||--o{ CUSTOM_FIELD_VALUES : has

    CUSTOM_FIELD_DEFINITIONS {
        uuid id PK
        uuid relationship_id FK
        text module
        text field_name
        text field_type
        uuid created_by FK
        timestamptz created_at
    }

    CUSTOM_FIELD_VALUES {
        uuid id PK
        uuid field_definition_id FK
        text resource_type
        uuid resource_id
        text value_text
        numeric value_number
        boolean value_boolean
        date value_date
        timestamptz created_at
    }
```

---

# 26. Complete High-Level ERD

The following diagram represents the overall architecture without displaying every column.

```mermaid
erDiagram

    PROFILES ||--o{ RELATIONSHIP_MEMBERS : joins
    RELATIONSHIPS ||--|{ RELATIONSHIP_MEMBERS : contains
    RELATIONSHIPS ||--|| RELATIONSHIP_SETTINGS : has

    RELATIONSHIPS ||--o{ MEMORIES : contains
    MEMORIES ||--o{ MEMORY_MEDIA : has
    MEDIA ||--o{ MEMORY_MEDIA : attached
    MEMORIES ||--o{ MEMORY_TAGS : has
    TAGS ||--o{ MEMORY_TAGS : used

    RELATIONSHIPS ||--o{ IMPORTANT_DATES : contains
    RELATIONSHIPS ||--o{ CALENDAR_EVENTS : contains

    RELATIONSHIPS ||--o{ FUTURE_PLANS : contains
    FUTURE_PLANS ||--o{ FUTURE_PLAN_MEDIA : has
    MEDIA ||--o{ FUTURE_PLAN_MEDIA : attached

    RELATIONSHIPS ||--o{ AFFECTION_BALANCES : has
    RELATIONSHIPS ||--o{ AFFECTION_TRANSACTIONS : records

    RELATIONSHIPS ||--o{ TREATS : contains
    RELATIONSHIPS ||--o{ TREAT_WISHLIST : contains
    RELATIONSHIPS ||--o{ GIFTS : contains

    RELATIONSHIPS ||--o{ RELATIONSHIP_ISSUES : contains
    RELATIONSHIPS ||--o{ MISUNDERSTANDINGS : contains
    MISUNDERSTANDINGS ||--o{ MISUNDERSTANDING_PERSPECTIVES : has
    RELATIONSHIPS ||--o{ CHECKINS : contains
    RELATIONSHIPS ||--o{ APPRECIATIONS : contains
    RELATIONSHIPS ||--o{ APOLOGIES : contains
    RELATIONSHIPS ||--o{ EMOTIONAL_DRAFTS : contains

    RELATIONSHIPS ||--o{ KNOW_ME_CATEGORIES : has
    KNOW_ME_CATEGORIES ||--o{ KNOW_ME_ENTRIES : contains
    RELATIONSHIPS ||--o{ MENTIONED_ITEMS : contains
    RELATIONSHIPS ||--o{ OBSERVATIONS : contains
    RELATIONSHIPS ||--o{ DICTIONARY_ENTRIES : contains

    RELATIONSHIPS ||--o{ QA_QUESTIONS : contains
    QA_QUESTIONS ||--o{ QA_ANSWERS : receives

    RELATIONSHIPS ||--o{ TRIVIA_QUESTIONS : contains
    TRIVIA_QUESTIONS ||--o{ TRIVIA_ATTEMPTS : receives

    RELATIONSHIPS ||--o{ XP_TRANSACTIONS : records
    RELATIONSHIPS ||--o{ CHALLENGES : contains
    CHALLENGES ||--o{ CHALLENGE_COMPLETIONS : has

    RELATIONSHIPS ||--o{ TIME_CAPSULES : contains
    TIME_CAPSULES ||--o{ TIME_CAPSULE_ITEMS : contains

    RELATIONSHIPS ||--o{ MIRROR_MESSAGES : contains
    RELATIONSHIPS ||--o{ VOICE_AFFIRMATIONS : contains

    RELATIONSHIPS ||--o{ RELATIONSHIP_SEASONS : has
    RELATIONSHIPS ||--o{ MONTHLY_RECAPS : has
    RELATIONSHIPS ||--o{ AI_JOURNAL_ENTRIES : has

    RELATIONSHIPS ||--o{ AI_CONVERSATIONS : has
    AI_CONVERSATIONS ||--o{ AI_MESSAGES : contains
    RELATIONSHIPS ||--o{ AI_PERMISSIONS : controls
    RELATIONSHIPS ||--o{ AI_INSIGHTS : generates

    RELATIONSHIPS ||--o{ DAILY_NEEDS : contains
    RELATIONSHIPS ||--o{ RELATIONSHIP_MILESTONES : contains

    RELATIONSHIPS ||--o{ COLLECTIONS : contains
    COLLECTIONS ||--o{ COLLECTION_ITEMS : contains

    RELATIONSHIPS ||--o{ CUSTOM_FIELD_DEFINITIONS : owns
    CUSTOM_FIELD_DEFINITIONS ||--o{ CUSTOM_FIELD_VALUES : contains
```

---

# 27. Core Data Flow

The fundamental data relationship is:

```text
                    SUPABASE AUTH
                         │
                         ▼
                     PROFILE
                         │
                         ▼
                 RELATIONSHIP MEMBER
                         │
                         ▼
                   RELATIONSHIP
                         │
          ┌──────────────┼──────────────┐
          │              │              │
          ▼              ▼              ▼
       Memories       Calendar       Affection
          │
          ├── Media
          └── Tags

                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
       Future          Treats          Gifts
        Plans

                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
      Communication    Know Me         Memories
          │
          ├── Issues
          ├── Check-ins
          ├── Apologies
          └── Appreciations

                         │
                         ▼
                        AI
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
     Conversations    Insights       Journals
```

---

# 28. ERD Design Decisions

### Decision 1 — Two-person relationship

The system is designed specifically around two partners.

### Decision 2 — No relationship invite system

The current design assumes the relationship is configured through the application's account setup rather than an invite-code workflow.

### Decision 3 — Per-user deletion

Deleting shared content from one user's view does not remove it from the other user's view.

### Decision 4 — Affection transactions

Kisses/hugs use a ledger rather than simply modifying a number.

### Decision 5 — Multiple media

A memory can contain multiple media files.

### Decision 6 — Tags

Tags are relationship-specific and reusable.

### Decision 7 — Soft deletion

Important records support recovery.

### Decision 8 — Scheduled privacy

Private content can become visible to the partner at a specific date/time.

### Decision 9 — AI permissions

AI access to private information requires explicit permission.

### Decision 10 — Customization

Custom categories and fields are supported where useful.

---

# 29. ERD Implementation Notes

The ERD represents the logical database model.

During implementation:

* Foreign keys must be enforced.
* Appropriate indexes must be created.
* RLS policies must be implemented.
* Cascading behavior must be explicitly defined.
* Soft-delete behavior must be handled consistently.
* Database migrations must be version controlled.
* Business rules that require transactions should be implemented using PostgreSQL transactions/functions or controlled FastAPI service logic.

---

# 30. ERD Completion Criteria

The ERD is considered complete when:

* Every major SRS module maps to database entities.
* Every major DDD table has defined relationships.
* Foreign-key relationships are clear.
* Media relationships are represented.
* Affection ledger relationships are represented.
* Privacy/scheduled access is represented.
* AI data relationships are represented.
* Calendar relationships are represented.
* Custom-field relationships are represented.
* The model can be implemented in Supabase PostgreSQL without major structural changes.

---
