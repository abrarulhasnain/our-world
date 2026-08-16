# OUR WORLD

## Database Design Document (DDD)

**Version:** 1.0
**Project:** Our World
**Document Type:** Database Design Document
**Database:** Supabase PostgreSQL
**Architecture:** Relational Database
**Primary Users:** Two partners
**Status:** Baseline Database Design

---

# 1. Introduction

## 1.1 Purpose

This Database Design Document defines the persistent data architecture for **Our World**.

The document describes:

* Database entities
* Tables
* Relationships
* Primary keys
* Foreign keys
* Important constraints
* Privacy rules
* Deletion behavior
* Media relationships
* Affection credit system
* Calendar data
* AI-related data
* Custom user-defined content
* Indexing strategy

The database is designed around the project's core principle:

> **One relationship contains exactly two partners, while both partners have equal control over the relationship.**

---

# 2. Database Technology

The application will use:

**Supabase PostgreSQL**

Supabase provides:

* PostgreSQL database
* Authentication
* Row Level Security
* Storage integration
* Realtime capabilities
* Database functions
* Triggers

PostgreSQL will be treated as the primary source of truth for application data.

---

# 3. Database Design Principles

The database should follow these principles:

### 3.1 Relationship-Centered

Most relationship data should ultimately belong to a specific relationship.

### 3.2 User Ownership

User-created content should identify its creator.

### 3.3 Privacy by Default

Private content must have explicit visibility rules.

### 3.4 Auditable Transactions

Important balance changes should be recorded rather than simply overwriting values.

### 3.5 Soft Deletion

Important records should normally be soft-deleted instead of immediately destroyed.

### 3.6 Extensibility

Custom categories, tags, fields and collections should be supported.

### 3.7 Searchability

Frequently searched/filterable fields should be indexed.

---

# 4. High-Level Entity Structure

```text
                    ┌──────────────┐
                    │    users     │
                    └──────┬───────┘
                           │
                     ┌─────▼─────┐
                     │relationships│
                     └─────┬─────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
    memories          calendar_events     future_plans
        │
        ▼
      media

Other relationship modules:

affection
treats
gifts
communication
know_me
dictionary
time_capsules
challenges
qa
relationship_insights
ai
```

---

# 5. Identity Model

Supabase Auth manages authentication identities.

The application should maintain an application-level user profile associated with the Supabase Auth user ID.

---

# 6. Users Table

## Table: `profiles`

Stores application-specific user information.

| Field         | Type        | Constraints              |
| ------------- | ----------- | ------------------------ |
| id            | UUID        | PK, references auth user |
| display_name  | TEXT        | NOT NULL                 |
| avatar_url    | TEXT        | NULL                     |
| date_of_birth | DATE        | NULL                     |
| created_at    | TIMESTAMPTZ | NOT NULL                 |
| updated_at    | TIMESTAMPTZ | NOT NULL                 |

### Notes

The `id` should correspond to the authenticated Supabase user ID.

Passwords must **not** be stored here.

Authentication credentials remain managed by Supabase Auth.

---

# 7. Relationships Table

## Table: `relationships`

Represents the relationship between the two users.

| Field             | Type        | Constraints |
| ----------------- | ----------- | ----------- |
| id                | UUID        | PK          |
| created_at        | TIMESTAMPTZ | NOT NULL    |
| updated_at        | TIMESTAMPTZ | NOT NULL    |
| anniversary_date  | DATE        | NULL        |
| relationship_name | TEXT        | NULL        |
| cover_image_url   | TEXT        | NULL        |

The relationship contains exactly two partners.

---

# 8. Relationship Members

## Table: `relationship_members`

Connects profiles to relationships.

| Field           | Type        | Constraints |
| --------------- | ----------- | ----------- |
| id              | UUID        | PK          |
| relationship_id | UUID        | FK          |
| user_id         | UUID        | FK          |
| joined_at       | TIMESTAMPTZ | NOT NULL    |

### Constraints

```text
UNIQUE(relationship_id, user_id)
```

A relationship must have exactly two active members.

---

# 9. Relationship Settings

## Table: `relationship_settings`

Stores relationship-specific configuration.

| Field               | Type        |
| ------------------- | ----------- |
| relationship_id     | UUID PK/FK  |
| timezone            | TEXT        |
| default_currency    | TEXT        |
| anniversary_enabled | BOOLEAN     |
| created_at          | TIMESTAMPTZ |
| updated_at          | TIMESTAMPTZ |

---

# 10. Important Dates

## Table: `important_dates`

Stores birthdays, anniversaries and other important dates.

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| title           | TEXT             |
| description     | TEXT             |
| date            | DATE             |
| time            | TIME NULL        |
| recurrence_rule | TEXT NULL        |
| category        | TEXT             |
| created_at      | TIMESTAMPTZ      |
| updated_at      | TIMESTAMPTZ      |
| deleted_at      | TIMESTAMPTZ NULL |

Examples:

```text
Anniversary
Birthday
First Meeting
First Call
Eid
University Event
Custom
```

Recurring events can use a recurrence rule representation.

---

# 11. Calendar Events

## Table: `calendar_events`

Stores internal calendar events.

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| title           | TEXT             |
| description     | TEXT             |
| start_at        | TIMESTAMPTZ      |
| end_at          | TIMESTAMPTZ      |
| location        | TEXT NULL        |
| all_day         | BOOLEAN          |
| recurrence_rule | TEXT NULL        |
| google_event_id | TEXT NULL        |
| created_at      | TIMESTAMPTZ      |
| updated_at      | TIMESTAMPTZ      |
| deleted_at      | TIMESTAMPTZ NULL |

---

# 12. Google Calendar Integration

The application initially supports:

**Google Calendar → Our World**

The system may store:

* Google account connection metadata
* Google event ID
* Last synchronization timestamp
* Calendar ID
* Sync status

Sensitive OAuth credentials/tokens should not be stored as ordinary application fields without appropriate encryption/secure handling.

---

# 13. Memories

## Table: `memories`

Stores relationship memories.

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| title           | TEXT             |
| description     | TEXT             |
| memory_date     | DATE             |
| location        | TEXT NULL        |
| visibility      | TEXT             |
| unlock_at       | TIMESTAMPTZ NULL |
| created_at      | TIMESTAMPTZ      |
| updated_at      | TIMESTAMPTZ      |
| deleted_at      | TIMESTAMPTZ NULL |

### Visibility

Possible values:

```text
shared
private
scheduled
```

### Rules

`shared`:

Both partners can access it.

`private`:

Only creator can access it.

`schedule`:

Only creator can access it until `unlock_at`.

After `unlock_at`, both partners can access it.

---

# 14. Memory Media

## Table: `media`

Stores uploaded file metadata.

| Field             | Type             |
| ----------------- | ---------------- |
| id                | UUID PK          |
| relationship_id   | UUID FK          |
| uploaded_by       | UUID FK          |
| storage_path      | TEXT             |
| original_filename | TEXT             |
| mime_type         | TEXT             |
| file_size         | BIGINT           |
| media_type        | TEXT             |
| created_at        | TIMESTAMPTZ      |
| deleted_at        | TIMESTAMPTZ NULL |

Possible media types:

```text
image
video
audio
document
```

---

# 15. Memory-Media Relationship

## Table: `memory_media`

Allows one memory to contain multiple files.

| Field         | Type    |
| ------------- | ------- |
| memory_id     | UUID FK |
| media_id      | UUID FK |
| display_order | INTEGER |

Primary key:

```text
(memory_id, media_id)
```

Example:

One memory can contain:

```text
Memory
 ├── photo1.jpg
 ├── photo2.jpg
 ├── video.mp4
 └── voice.mp3
```

---

# 16. Memory Tags

## Table: `tags`

Stores reusable tags.

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| name            | TEXT        |
| created_by      | UUID FK     |
| created_at      | TIMESTAMPTZ |

Constraint:

```text
UNIQUE(relationship_id, name)
```

---

# 17. Memory-Tag Relationship

## Table: `memory_tags`

| Field     | Type    |
| --------- | ------- |
| memory_id | UUID FK |
| tag_id    | UUID FK |

Primary key:

```text
(memory_id, tag_id)
```

This allows filtering:

```text
#university
#eid
#funny
#trip
#firsts
```

---

# 18. Memory Deletion Model

The user specifically requested:

> If one partner deletes shared content, it should disappear for that partner only.

Therefore, shared content should not simply be globally deleted.

## Table: `user_deleted_content`

| Field         | Type        |
| ------------- | ----------- |
| id            | UUID PK     |
| user_id       | UUID FK     |
| resource_type | TEXT        |
| resource_id   | UUID        |
| deleted_at    | TIMESTAMPTZ |

Example:

```text
Abrar deletes Memory #123
        ↓
user_deleted_content
        ↓
Abrar no longer sees it
        ↓
Manahil still sees it
```

This approach can be used for other shared resources where per-user deletion is appropriate.

---

# 19. Soft Deletion

Major entities should support:

```text
deleted_at
```

A deleted record is normally hidden from regular application queries.

The actual database record remains recoverable until permanently purged.

---

# 20. Recycle Bin

The system should support a recycle-bin concept.

Deleted records may be recoverable for:

**30 days**

After the retention period, they may be permanently deleted.

The exact purge implementation will be defined during implementation.

---

# 21. Affection System

The affection system contains:

* Hugs
* Kisses
* Love
* Credit balances
* Transactions

---

# 22. Affection Balances

## Table: `affection_balances`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| user_id         | UUID FK     |
| affection_type  | TEXT        |
| balance         | INTEGER     |
| updated_at      | TIMESTAMPTZ |

Possible types:

```text
hug
kiss
```

Constraint:

```text
UNIQUE(relationship_id, user_id, affection_type)
```

---

# 23. Affection Transactions

## Table: `affection_transactions`

Every balance change must be recorded.

| Field            | Type        |
| ---------------- | ----------- |
| id               | UUID PK     |
| relationship_id  | UUID FK     |
| actor_user_id    | UUID FK     |
| target_user_id   | UUID FK     |
| affection_type   | TEXT        |
| amount           | INTEGER     |
| transaction_type | TEXT        |
| reason           | TEXT NULL   |
| created_at       | TIMESTAMPTZ |

Possible transaction types:

```text
credit
debit
send
adjustment
```

---

# 24. Affection Rules

Example:

```text
Manahil has 3 kisses.

Manahil sends 1 kiss to Abrar.

Balance:
3 → 2

Transaction:
Manahil
Kiss
-1
To: Abrar
```

The other partner may manually adjust another partner's affection balance according to the application's rules.

Every adjustment must generate a transaction.

---

# 25. Affection Events

A real-time event can be generated when affection is sent.

Example:

```text
{
  type: "kiss_sent",
  sender: "user_a",
  receiver: "user_b",
  amount: 1
}
```

The database transaction remains the source of truth.

Realtime is used primarily for immediate UI experience.

---

# 26. Future Plans

## Table: `future_plans`

Stores future relationship plans.

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| title           | TEXT             |
| description     | TEXT             |
| category        | TEXT             |
| estimated_cost  | NUMERIC NULL     |
| currency        | TEXT NULL        |
| priority        | INTEGER          |
| planned_date    | DATE NULL        |
| status          | TEXT             |
| created_at      | TIMESTAMPTZ      |
| updated_at      | TIMESTAMPTZ      |
| deleted_at      | TIMESTAMPTZ NULL |

Categories may include:

```text
after_marriage
dream_trip
future_home
things_to_do
custom
```

---

# 27. Future Plan Media

Future plans can reference multiple media records using a generic relationship or a dedicated join table.

Recommended:

## Table: `future_plan_media`

| Field          | Type    |
| -------------- | ------- |
| future_plan_id | UUID FK |
| media_id       | UUID FK |
| display_order  | INTEGER |

---

# 28. Treats

## Table: `treats`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| owed_by         | UUID FK          |
| owed_to         | UUID FK          |
| title           | TEXT             |
| description     | TEXT             |
| status          | TEXT             |
| due_date        | DATE NULL        |
| completed_at    | TIMESTAMPTZ NULL |
| created_at      | TIMESTAMPTZ      |

Statuses:

```text
owed
planned
completed
cancelled
```

---

# 29. Treat Wishlist

## Table: `treat_wishlist`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| title           | TEXT        |
| description     | TEXT        |
| priority        | INTEGER     |
| status          | TEXT        |
| created_at      | TIMESTAMPTZ |
| updated_at      | TIMESTAMPTZ |

---

# 30. Gifts

## Table: `gifts`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| recipient_id    | UUID FK          |
| title           | TEXT             |
| description     | TEXT             |
| estimated_cost  | NUMERIC NULL     |
| currency        | TEXT NULL        |
| gift_date       | DATE NULL        |
| status          | TEXT             |
| visibility      | TEXT             |
| unlock_at       | TIMESTAMPTZ NULL |
| created_at      | TIMESTAMPTZ      |
| updated_at      | TIMESTAMPTZ      |

This supports secret/scheduled gifts.

---

# 31. Communication Module

The communication module contains:

* Something Bothered Me
* Misunderstanding Resolver
* Check-ins
* Appreciation
* Apology Builder
* Invisible Mode

---

# 32. Bothered Issues

## Table: `relationship_issues`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| title           | TEXT             |
| what_happened   | TEXT             |
| how_it_felt     | TEXT             |
| what_i_wish     | TEXT             |
| response        | TEXT NULL        |
| status          | TEXT             |
| visibility      | TEXT             |
| unlock_at       | TIMESTAMPTZ NULL |
| created_at      | TIMESTAMPTZ      |
| updated_at      | TIMESTAMPTZ      |
| resolved_at     | TIMESTAMPTZ NULL |

Statuses:

```text
private
shared
discussing
resolved
```

---

# 33. Misunderstanding Resolver

## Table: `misunderstandings`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| title           | TEXT             |
| status          | TEXT             |
| created_at      | TIMESTAMPTZ      |
| resolved_at     | TIMESTAMPTZ NULL |

## Table: `misunderstanding_perspectives`

| Field               | Type             |
| ------------------- | ---------------- |
| id                  | UUID PK          |
| misunderstanding_id | UUID FK          |
| user_id             | UUID FK          |
| perspective         | TEXT             |
| created_at          | TIMESTAMPTZ      |
| revealed_at         | TIMESTAMPTZ NULL |

Each partner submits their perspective separately.

---

# 34. Relationship Check-ins

## Table: `checkins`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| user_id         | UUID FK     |
| checkin_date    | DATE        |
| what_went_well  | TEXT        |
| what_bothered   | TEXT        |
| what_made_happy | TEXT        |
| improvement     | TEXT        |
| additional_note | TEXT        |
| created_at      | TIMESTAMPTZ |

Constraint:

```text
UNIQUE(relationship_id, user_id, checkin_date)
```

---

# 35. Appreciation

## Table: `appreciations`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| recipient_id    | UUID FK          |
| title           | TEXT             |
| message         | TEXT             |
| created_at      | TIMESTAMPTZ      |
| unlock_at       | TIMESTAMPTZ NULL |

---

# 36. Apology Builder

## Table: `apologies`

| Field             | Type        |
| ----------------- | ----------- |
| id                | UUID PK     |
| relationship_id   | UUID FK     |
| created_by        | UUID FK     |
| recipient_id      | UUID FK     |
| what_happened     | TEXT        |
| my_role           | TEXT        |
| perceived_impact  | TEXT        |
| apology           | TEXT        |
| commitment        | TEXT        |
| need_from_partner | TEXT        |
| status            | TEXT        |
| created_at        | TIMESTAMPTZ |

---

# 37. Invisible Mode

## Table: `emotional_drafts`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| content         | TEXT             |
| available_at    | TIMESTAMPTZ      |
| status          | TEXT             |
| created_at      | TIMESTAMPTZ      |
| shared_at       | TIMESTAMPTZ NULL |

Statuses:

```text
waiting
ready
shared
deleted
```

Default waiting period:

**24 hours**

---

# 38. Know Me

The Know Me system needs custom fields, so a flexible model is preferable.

## Table: `know_me_categories`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| name            | TEXT        |
| created_at      | TIMESTAMPTZ |

Examples:

```text
Favorite Food
Things I Hate
Things That Make Me Happy
Dreams
Things I Want
Custom
```

## Table: `know_me_entries`

| Field       | Type        |
| ----------- | ----------- |
| id          | UUID PK     |
| category_id | UUID FK     |
| user_id     | UUID FK     |
| title       | TEXT        |
| value       | TEXT        |
| created_at  | TIMESTAMPTZ |
| updated_at  | TIMESTAMPTZ |

This allows users to create their own categories.

---

# 39. "You Mentioned This Once"

## Table: `mentioned_items`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| mentioned_by    | UUID FK     |
| content         | TEXT        |
| source_date     | DATE NULL   |
| status          | TEXT        |
| created_at      | TIMESTAMPTZ |

Statuses:

```text
unused
used
converted
archived
```

---

# 40. Our Dictionary

## Table: `dictionary_entries`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| term            | TEXT        |
| meaning         | TEXT        |
| origin_story    | TEXT        |
| origin_date     | DATE NULL   |
| created_at      | TIMESTAMPTZ |
| updated_at      | TIMESTAMPTZ |

---

# 41. Things I Notice About You

## Table: `observations`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| about_user      | UUID FK          |
| content         | TEXT             |
| unlock_at       | TIMESTAMPTZ NULL |
| created_at      | TIMESTAMPTZ      |
| gifted_at       | TIMESTAMPTZ NULL |

This supports:

> "50 Things I Notice About You"

---

# 42. Q&A

## Table: `qa_questions`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| question        | TEXT        |
| source          | TEXT        |
| created_at      | TIMESTAMPTZ |

## Table: `qa_answers`

| Field       | Type             |
| ----------- | ---------------- |
| id          | UUID PK          |
| question_id | UUID FK          |
| user_id     | UUID FK          |
| answer      | TEXT             |
| created_at  | TIMESTAMPTZ      |
| revealed_at | TIMESTAMPTZ NULL |

---

# 43. Conversation Starters

Conversation starters can be generated dynamically.

Optional saved prompts can use:

## Table: `conversation_prompts`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| prompt          | TEXT        |
| source          | TEXT        |
| created_at      | TIMESTAMPTZ |

---

# 44. Trivia

## Table: `trivia_questions`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| question        | TEXT        |
| correct_answer  | TEXT        |
| source_entity   | TEXT        |
| source_id       | UUID NULL   |
| created_at      | TIMESTAMPTZ |

## Table: `trivia_attempts`

| Field       | Type        |
| ----------- | ----------- |
| id          | UUID PK     |
| question_id | UUID FK     |
| user_id     | UUID FK     |
| answer      | TEXT        |
| is_correct  | BOOLEAN     |
| answered_at | TIMESTAMPTZ |

---

# 45. Relationship XP

## Table: `xp_transactions`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| user_id         | UUID FK     |
| amount          | INTEGER     |
| action_type     | TEXT        |
| reference_id    | UUID NULL   |
| created_at      | TIMESTAMPTZ |

XP should be treated as an activity record rather than an important relationship metric.

---

# 46. Weekly Challenges

## Table: `challenges`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| title           | TEXT        |
| description     | TEXT        |
| week_start      | DATE        |
| week_end        | DATE        |
| created_at      | TIMESTAMPTZ |

## Table: `challenge_completions`

| Field        | Type        |
| ------------ | ----------- |
| id           | UUID PK     |
| challenge_id | UUID FK     |
| user_id      | UUID FK     |
| completed_at | TIMESTAMPTZ |
| note         | TEXT NULL   |

---

# 47. Time Capsules

## Table: `time_capsules`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| title           | TEXT        |
| description     | TEXT        |
| unlock_at       | TIMESTAMPTZ |
| status          | TEXT        |
| created_at      | TIMESTAMPTZ |

Possible statuses:

```text
sealed
unlocked
```

---

# 48. Time Capsule Contents

## Table: `time_capsule_items`

| Field        | Type        |
| ------------ | ----------- |
| id           | UUID PK     |
| capsule_id   | UUID FK     |
| created_by   | UUID FK     |
| content_type | TEXT        |
| text_content | TEXT NULL   |
| media_id     | UUID NULL   |
| created_at   | TIMESTAMPTZ |

Before unlock, capsule content must remain inaccessible.

---

# 49. Mirror Messages

## Table: `mirror_messages`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| created_by      | UUID FK          |
| content         | TEXT             |
| unlock_at       | TIMESTAMPTZ      |
| created_at      | TIMESTAMPTZ      |
| opened_at       | TIMESTAMPTZ NULL |

---

# 50. Voice Affirmations

## Table: `voice_affirmations`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| title           | TEXT        |
| media_id        | UUID FK     |
| created_at      | TIMESTAMPTZ |

The actual audio file remains in Supabase Storage.

---

# 51. Relationship Seasons

## Table: `relationship_seasons`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| season_name     | TEXT        |
| description     | TEXT        |
| start_date      | DATE        |
| end_date        | DATE NULL   |
| created_at      | TIMESTAMPTZ |

Possible names:

```text
Spring
Summer
Autumn
Winter
Custom
```

---

# 52. Monthly Recaps

## Table: `monthly_recaps`

| Field             | Type        |
| ----------------- | ----------- |
| id                | UUID PK     |
| relationship_id   | UUID FK     |
| month             | DATE        |
| title             | TEXT        |
| generated_content | TEXT        |
| generated_by_ai   | BOOLEAN     |
| created_at        | TIMESTAMPTZ |

The `month` field should represent the first day of the month.

---

# 53. AI Journal

AI-generated monthly journal entries may be stored separately from raw activity data.

## Table: `ai_journal_entries`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| month           | DATE             |
| content         | TEXT             |
| model_provider  | TEXT NULL        |
| model_name      | TEXT NULL        |
| generated_at    | TIMESTAMPTZ      |
| edited_at       | TIMESTAMPTZ NULL |

---

# 54. AI Conversations

The system should remember AI conversations as requested.

## Table: `ai_conversations`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| user_id         | UUID FK     |
| title           | TEXT NULL   |
| created_at      | TIMESTAMPTZ |
| updated_at      | TIMESTAMPTZ |

## Table: `ai_messages`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| conversation_id | UUID FK     |
| role            | TEXT        |
| content         | TEXT        |
| created_at      | TIMESTAMPTZ |

Roles:

```text
user
assistant
system
```

AI conversation history should follow the same privacy principles as other relationship data.

---

# 55. AI Permission System

## Table: `ai_permissions`

| Field           | Type             |
| --------------- | ---------------- |
| id              | UUID PK          |
| relationship_id | UUID FK          |
| granted_by      | UUID FK          |
| data_scope      | TEXT             |
| granted_to_ai   | BOOLEAN          |
| expires_at      | TIMESTAMPTZ NULL |
| created_at      | TIMESTAMPTZ      |
| revoked_at      | TIMESTAMPTZ NULL |

This supports explicit permission for AI to access otherwise private/scheduled information.

---

# 56. AI Insights

## Table: `ai_insights`

| Field               | Type             |
| ------------------- | ---------------- |
| id                  | UUID PK          |
| relationship_id     | UUID FK          |
| insight_type        | TEXT             |
| content             | TEXT             |
| source_period_start | DATE NULL        |
| source_period_end   | DATE NULL        |
| created_at          | TIMESTAMPTZ      |
| dismissed_at        | TIMESTAMPTZ NULL |

Possible insight types:

```text
love_language
conflict_pattern
relationship_season
activity
general
```

---

# 57. "What Would Make Today Better?"

## Table: `daily_needs`

| Field               | Type        |
| ------------------- | ----------- |
| id                  | UUID PK     |
| relationship_id     | UUID FK     |
| user_id             | UUID FK     |
| content             | TEXT        |
| date                | DATE        |
| ai_nudge            | TEXT NULL   |
| shared_with_partner | BOOLEAN     |
| created_at          | TIMESTAMPTZ |

The original private answer should not automatically become visible to the other partner.

---

# 58. Relationship Timeline

Some events may need to exist as explicit historical milestones.

## Table: `relationship_milestones`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| title           | TEXT        |
| description     | TEXT        |
| milestone_date  | DATE        |
| category        | TEXT        |
| memory_id       | UUID NULL   |
| created_at      | TIMESTAMPTZ |

Examples:

```text
First Message
First Call
First Meeting
First Picture
First Date
First Gift
First Trip
Custom
```

---

# 59. Custom Collections

## Table: `collections`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| created_by      | UUID FK     |
| name            | TEXT        |
| description     | TEXT        |
| created_at      | TIMESTAMPTZ |

Collections can organize memories and other supported resources.

---

# 60. Collection Items

## Table: `collection_items`

| Field         | Type        |
| ------------- | ----------- |
| id            | UUID PK     |
| collection_id | UUID FK     |
| resource_type | TEXT        |
| resource_id   | UUID        |
| added_by      | UUID FK     |
| created_at    | TIMESTAMPTZ |

---

# 61. Generic Custom Fields

Because the system must support custom categories and fields, custom-field functionality may be implemented for selected modules.

## Table: `custom_field_definitions`

| Field           | Type        |
| --------------- | ----------- |
| id              | UUID PK     |
| relationship_id | UUID FK     |
| module          | TEXT        |
| field_name      | TEXT        |
| field_type      | TEXT        |
| created_by      | UUID FK     |
| created_at      | TIMESTAMPTZ |

Possible field types:

```text
text
number
boolean
date
select
multi_select
url
```

## Table: `custom_field_values`

| Field               | Type         |
| ------------------- | ------------ |
| id                  | UUID PK      |
| field_definition_id | UUID FK      |
| resource_type       | TEXT         |
| resource_id         | UUID         |
| value_text          | TEXT NULL    |
| value_number        | NUMERIC NULL |
| value_boolean       | BOOLEAN NULL |
| value_date          | DATE NULL    |
| created_at          | TIMESTAMPTZ  |

---

# 62. Search Architecture

Search should support:

* Memories
* Tags
* Quotes
* Dictionary
* Future plans
* Gifts
* Treats
* Know Me
* Mentioned items

Important searchable fields should have PostgreSQL indexes.

For larger text search, PostgreSQL full-text search may be used.

---

# 63. Important Indexes

Recommended indexes include:

```text
relationship_members.relationship_id

memories.relationship_id
memories.memory_date
memories.created_by
memories.deleted_at

memory_tags.tag_id

calendar_events.relationship_id
calendar_events.start_at

important_dates.relationship_id
important_dates.date

future_plans.relationship_id
future_plans.status

affection_transactions.relationship_id
affection_transactions.created_at

relationship_issues.relationship_id
relationship_issues.status

checkins.relationship_id
checkins.checkin_date

media.relationship_id
media.created_at

time_capsules.relationship_id
time_capsules.unlock_at

ai_conversations.user_id
ai_messages.conversation_id
```

---

# 64. UUID Strategy

UUIDs should be used as primary keys for application entities.

Advantages:

* Better distributed-system compatibility
* Less predictable IDs
* Easier future scaling
* Better separation between internal record order and identity

---

# 65. Timestamp Strategy

Use PostgreSQL:

```text
TIMESTAMPTZ
```

for timestamps.

All timestamps should be stored consistently.

The application should convert timestamps to the user's configured timezone for display.

---

# 66. Currency

Financial values such as:

* Gift cost
* Trip budget
* Future home cost
* Treat cost

should use:

```text
NUMERIC
```

rather than floating-point types.

Example:

```text
NUMERIC(12,2)
```

Currency should be stored separately.

Example:

```text
estimated_cost = 15000.00
currency = "PKR"
```

---

# 67. Database Constraints

Important constraints should be enforced at the database level wherever possible.

Examples:

```text
relationship_members
→ maximum two members

affection balance
→ cannot become negative

unique tags per relationship
→ no duplicates

check-in
→ one per user per day

relationship membership
→ user cannot belong to same relationship twice
```

---

# 68. Row Level Security

Because Supabase is being used, Row Level Security should be enabled for sensitive tables.

The primary security model should be:

```text
Authenticated user
        ↓
Relationship membership
        ↓
Resource ownership/access
        ↓
Privacy state
```

RLS should act as an additional security layer.

FastAPI authorization remains necessary for business logic.

---

# 69. Privacy States

Where applicable, resources may use:

```text
shared
private
scheduled
```

The access rules are:

### Shared

Both partners can access.

### Private

Only creator can access.

### Scheduled

Creator can access before unlock.

Both can access after unlock.

---

# 70. Deletion Model Summary

There are three concepts:

### Per-user deletion

A shared item can disappear from one user's view without deleting it for the other.

### Soft deletion

The underlying record can be marked deleted.

### Permanent deletion

After the recycle-bin retention period, the record may be permanently removed.

This distinction prevents accidental destruction of shared memories.

---

# 71. Data Retention

Normal application data should remain available until intentionally deleted.

Soft-deleted data should remain recoverable for approximately:

**30 days**

AI conversations should remain stored until deleted according to the same general user-data retention rules.

---

# 72. Backup Strategy

Production database backups should be handled through the database infrastructure/Supabase backup capabilities.

The application should not rely solely on client-side exports.

Important relationship data should additionally be exportable through the **Download Our Story** feature.

---

# 73. Entity Relationship Summary

The major relationships are:

```text
profiles
   │
   └── relationship_members
             │
             ▼
       relationships
             │
      ┌──────┼────────────────────────────┐
      │      │                            │
      ▼      ▼                            ▼
 memories  calendar_events          future_plans
    │
    ├── memory_media ── media
    │
    └── memory_tags ── tags


relationships
   │
   ├── affection_balances
   ├── affection_transactions
   ├── treats
   ├── gifts
   ├── important_dates
   ├── relationship_issues
   ├── misunderstandings
   ├── checkins
   ├── appreciations
   ├── apologies
   ├── know_me_categories
   ├── mentioned_items
   ├── dictionary_entries
   ├── observations
   ├── qa_questions
   ├── trivia_questions
   ├── challenges
   ├── time_capsules
   ├── mirror_messages
   ├── relationship_seasons
   ├── monthly_recaps
   ├── ai_conversations
   ├── ai_insights
   ├── daily_needs
   └── relationship_milestones
```

---

# 74. Core Database Relationship Diagram

```text
                         ┌─────────────┐
                         │  profiles   │
                         └──────┬──────┘
                                │
                                │
                     ┌──────────▼──────────┐
                     │ relationship_members│
                     └──────────┬──────────┘
                                │
                         ┌──────▼──────┐
                         │relationships│
                         └──────┬──────┘
                                │
          ┌─────────────────────┼─────────────────────┐
          │                     │                     │
          ▼                     ▼                     ▼
      memories             affection             calendar
          │               balances/txns             │
          │                                           │
          ▼                                           ▼
       media                                  important_dates
          │
          ▼
        tags

          relationships
                │
       ┌────────┼─────────┬──────────┬──────────┐
       ▼        ▼         ▼          ▼          ▼
     treats   gifts    future     issues     checkins
                         plans

          relationships
                │
       ┌────────┼────────────┬────────────┐
       ▼        ▼            ▼            ▼
     know-me  dictionary  observations  Q&A

          relationships
                │
       ┌────────┼────────────┬─────────────┐
       ▼        ▼            ▼             ▼
   timecapsules challenges  seasons      AI
```

---

# 75. Database Naming Conventions

Tables:

```text
snake_case
plural nouns
```

Examples:

```text
memories
calendar_events
affection_transactions
```

Columns:

```text
snake_case
```

Examples:

```text
created_at
relationship_id
unlock_at
```

Foreign keys:

```text
<entity>_id
```

Examples:

```text
user_id
memory_id
relationship_id
```

---

# 76. Database Migration Strategy

Database schema changes should be managed through migrations.

Each migration should:

1. Create/update tables.
2. Add/remove indexes.
3. Add/update constraints.
4. Update RLS policies.
5. Be version controlled.
6. Be reversible where practical.

Migration files should be stored under:

```text
database/migrations/
```

---

# 77. Seed Data

Development seed data may include:

* Demo relationship
* Demo memories
* Demo tags
* Demo future plans
* Demo affection credits
* Demo calendar events
* Demo AI prompts

Seed data must never contain real personal relationship information.

Seed files should be stored under:

```text
database/seeds/
```

---

# 78. Production Data Rules

Production must never use:

* Demo accounts
* Example passwords
* Hard-coded API keys
* Development AI credentials
* Test relationship data

Production data must be isolated from development data.

---

# 79. Database Security Summary

The database must enforce:

* Authenticated access
* Relationship membership
* Resource authorization
* Privacy state
* Soft deletion
* Appropriate RLS policies
* Secure media access

The frontend must never be considered a security boundary.

---

# 80. DDD Completion Criteria

The Database Design Document is considered complete when:

* Core entities are defined.
* Relationships are defined.
* Primary/foreign keys are defined.
* Privacy model is defined.
* Affection transaction model is defined.
* Media model is defined.
* Soft deletion is defined.
* Per-user deletion is defined.
* Calendar data is defined.
* AI data is defined.
* Custom-field architecture is defined.
* Search/indexing strategy is defined.
* RLS/security strategy is defined.
* Migration strategy is defined.

