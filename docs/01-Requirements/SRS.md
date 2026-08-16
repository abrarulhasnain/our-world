# OUR WORLD

## Software Requirements Specification (SRS)

**Version:** 1.0
**Project Type:** Personal Web Application
**Platform:** Web Application
**Language:** English
**Users:** Two partners only
**Status:** Initial Product Specification

---

# 1. Introduction

## 1.1 Purpose

**Our World** is a private relationship management and memory platform designed exclusively for two partners.

The system combines:

* Relationship memories
* Affection and playful interactions
* Communication
* Emotional reflection
* Future planning
* Gifts and treats
* Important dates
* Personal preferences
* Shared activities
* Relationship history
* Gamification
* AI-assisted features
* Time capsules and scheduled memories

The goal is to create a **private digital world belonging to the two partners**, rather than a simple romantic website.

---

# 2. Product Vision

Our World should feel like:

> **A private digital home for two people — where they can remember their past, enjoy their present, communicate better, and plan their future together.**

The system should balance three major purposes:

### ❤️ Romance

Affection, memories, appreciation, surprises and emotional experiences.

### 🧠 Relationship Management

Communication, planning, personal preferences, important dates and conflict resolution.

### 🌙 Shared Future

Marriage plans, trips, future home ideas, bucket lists and long-term dreams.

---

# 3. Target Users

The system has exactly **two users** within a relationship.

### Partner A

Example: Abrar

### Partner B

Example: Manahil

The system is not intended to support public users, communities, multiple couples, or social networking.

Each account belongs to **one relationship only**.

---

# 4. User Roles

There are two primary roles:

### Partner

Both partners have equal permissions.

Both can:

* Create shared memories
* Add photos/videos
* Create calendar events
* Add future plans
* Add gifts
* Add treats
* Send affection
* Complete challenges
* Add personal preferences
* Create collections
* Participate in check-ins
* Create time capsules
* Use AI features where permitted
* Manage their own scheduled/private content

There is no permanent relationship administrator.

---

# 5. Platform Requirements

## 5.1 Primary Platform

The primary product will be a:

**Desktop-first responsive web application.**

The interface must also work on smaller screens.

## 5.2 Future Mobile Application

After the web application is stable, a mobile-installable version may be created.

The mobile version will initially act as a packaged/wrapped experience that redirects or loads the main web application.

The mobile application is **not part of the initial development scope**.

---

# 6. Authentication

The system shall support:

* Email/password authentication
* Google authentication

Each user must have an account.

A user can belong to only one relationship.

A relationship becomes active when the two intended partners are connected.

---

# 7. Relationship Connection

The system shall allow the two users to establish their relationship securely.

A relationship shall contain exactly two partners.

Both partners should be able to see the relationship's shared content once connected.

---

# 8. Shared and Scheduled-Private Content

## 8.1 Shared Content

Shared content is immediately visible to both partners.

Examples:

* Shared memories
* Calendar events
* Future plans
* Bucket-list items
* Shared photos
* Shared collections

## 8.2 Scheduled Private Content

The system shall support content that is initially visible only to its creator.

The creator may optionally specify an unlock date.

Example:

> "I wrote this on August 10, 2026."

> **Unlock:** August 10, 2027

Before the unlock date:

**Only creator can access it.**

After the unlock date:

**Both partners can access it.**

This mechanism may be used for:

* Private notes
* Future letters
* Secret thoughts
* Secret gifts
* Anniversary messages
* Time capsules
* Future-self messages
* Personal reflections

The system shall clearly display the unlock date to the creator.

---

# 9. Love & Affection Module

## 9.1 Hug System

Partners can send virtual hugs.

A hug should produce an interactive visual experience.

The system shall record:

* Sender
* Receiver
* Timestamp
* Hug quantity

## 9.2 Kiss System

Partners can send virtual kisses.

The system shall record:

* Sender
* Receiver
* Timestamp
* Kiss quantity

## 9.3 Love Interaction

Partners can send a general love interaction.

Example:

❤️ Love

## 9.4 Affection Credits

Hugs and kisses shall use a **credit/debit-style system**.

Example:

```text
Manahil's Hug Credits: 5
Manahil's Kiss Credits: 3
```

A partner can:

* Add credits
* Remove credits
* Send/use credits
* View transaction history

Example:

Manahil has:

**3 kisses**

She uses one:

**3 → 2**

The system records:

> Manahil used 1 kiss for Abrar.

This system represents playful future affection and does **not** represent physical contact.

The system shall allow users to manually adjust their credits.

## 9.5 Affection Statistics

The system shall display:

* Total hugs
* Total kisses
* Total loves
* Sent
* Received
* Current credits
* Historical activity

Statistics may be displayed as:

* Daily
* Monthly
* Yearly
* All-time

## 9.6 Real-Time Affection

When one partner sends an affection interaction while the other is online, the receiving partner should see the interaction in real time.

The system will **not use push/email notifications in the initial version**.

---

# 10. Our Future Module

## 10.1 After Marriage Planner

Users can save activities and places they want to experience after marriage.

Each item may contain:

* Title
* Description
* Category
* Location
* Photos
* Estimated cost
* Priority
* Notes
* Status
* Planned date

Possible statuses:

```text
Idea
Saved
Planned
Completed
```

## 10.2 Dream Trips

Users can create future trip plans.

Fields include:

* Destination
* Photos
* Estimated budget
* Priority
* Best travel period
* Activities
* Notes
* Status

## 10.3 Future Home Ideas

Users can store ideas for their future home.

Possible categories:

* Bedroom
* Living room
* Kitchen
* Furniture
* Decoration
* Appliances
* Outdoor
* Other

Each idea may contain:

* Image
* Description
* Estimated cost
* Priority
* Notes

## 10.4 Things We'll Do Together

A shared future bucket list.

Examples:

* First road trip
* First dinner
* First international trip
* Watch sunrise
* Picnic
* Stargazing
* Cook together

Users can create unlimited custom activities.

---

# 11. Treat Module

## 11.1 Treat Manager

Users can create playful treat obligations.

Example:

> Abrar owes Manahil — Ice Cream

Fields:

* Payer
* Receiver
* Treat
* Reason
* Date
* Status

## 11.2 Treat Wishlist

Each partner can maintain a personal/shared wishlist of treats they would like.

## 11.3 Random Treat Generator

The system shall provide a random treat suggestion.

Example:

> 🎲 Today's treat:
>
> "You owe her ice cream."

The generator may use:

* Treat wishlist
* Previous treats
* Preferences
* Custom suggestions

---

# 12. Communication Module

## 12.1 Something Bothered Me

Either partner can record something that bothered them.

Fields:

* What happened?
* How did it make me feel?
* What I wish had happened
* What could make it better?
* Response
* Status

Statuses:

```text
Private
Shared
Discussing
Resolved
```

## 12.2 Misunderstanding Resolver

Both partners can independently submit their perspective.

One partner must not see the other's response before the reveal stage.

The system shall support:

1. Partner A submits perspective.
2. Partner B submits perspective.
3. Both perspectives become available.
4. Partners discuss.
5. They may record what they learned.
6. Issue can be marked resolved.

## 12.3 Weekly Relationship Check-in

Each partner independently answers:

* What went well?
* What bothered you?
* What made you happy?
* What should we improve?
* Is there anything you want to tell me?

Responses can later be compared.

## 12.4 Appreciation Box

Partners can send appreciation messages.

Examples:

* Something I appreciated
* Something that made me happy
* Something I'm proud of you for
* Something I love about you

---

# 13. Apology Builder

The system shall provide a structured apology creation process.

Sections:

1. What happened?
2. My role in it.
3. How I think it affected you.
4. What I am sorry for.
5. What I will change.
6. What I need from you.

The result should be presented as an apology card.

---

# 14. Invisible Mode

A partner can write an emotional message that is temporarily held by the system.

Default waiting period:

**24 hours**

After the waiting period, the creator is asked:

> "Do you still want to share this?"

The creator can:

* Share
* Edit
* Delete
* Continue waiting

The purpose is to reduce impulsive communication during anger or frustration.

---

# 15. Memories Module

## 15.1 Our Timeline

Chronological relationship history.

Each timeline entry may contain:

* Date
* Title
* Description
* Photos
* Videos
* Audio
* Location
* Related people/events
* Tags

## 15.2 Memory Vault

Supports:

* Images
* Videos
* Audio
* Text
* Documents

## 15.3 On This Day

The system shall display memories created on the same calendar date in previous years.

## 15.4 Our Firsts

Examples:

* First message
* First call
* First meeting
* First picture
* First date
* First gift
* First trip
* First "I love you"

Users can create custom firsts.

## 15.5 Funny Moments

Dedicated memory collection.

## 15.6 Favorite Pictures

Partners can mark media as favorites.

## 15.7 Voice Memories

Users can upload or record voice memories.

## 15.8 Our Quotes

Users can preserve memorable quotes and conversations.

## 15.9 Custom Collections

Users can create custom memory categories.

Example:

> University Memories

> Best Calls

> Random Screenshots

> Eid Memories

> Funniest Moments

---

# 16. Things I Notice About You

Each partner can privately record small observations about the other.

Examples:

> "She always asks whether I've eaten."

> "He gets excited when explaining something he's learning."

These observations can remain private until a selected date.

On the unlock date, the partner gains access.

The system should allow multiple observations to be collected into a gift.

Example:

**"50 Things I Notice About You"**

---

# 17. Know Me Module

Each partner maintains their own profile of personal information.

Categories include:

### Likes

* Favorite food
* Favorite flower
* Favorite color
* Favorite movie
* Favorite song
* Favorite place
* Favorite dessert

### Dislikes

### Things That Make Me Happy

### Things That Make Me Sad

### Things I Want

### Things I Dream About

The system shall support custom categories.

---

# 18. "You Mentioned This Once"

Each partner can save something the other casually mentioned.

Example:

> "Manahil mentioned wanting to visit Hunza."

These entries may be connected to:

* Gifts
* Treats
* Dream trips
* Future plans
* Preferences

The system should allow users to mark an item as:

* Unused
* Used
* Converted into gift/plan
* Archived

---

# 19. Our Dictionary

A private relationship dictionary containing:

* Nicknames
* Inside jokes
* Special phrases
* Invented words
* References

Each entry may include:

* Word
* Meaning
* Origin
* Date
* Related memory
* Example

---

# 20. Calendar Module

The application shall contain a complete internal calendar.

Users can create:

* Dates
* Anniversaries
* Birthdays
* Trips
* Gifts
* Treats
* University events
* Personal events
* Custom events

Each event may contain:

* Title
* Date
* Time
* Location
* Description
* Repeat settings
* Related memory
* Creator

## 20.1 External Calendar Integration

The system should support integration with external calendars such as Google Calendar.

This may initially be implemented as a future feature if API integration is not included in the first release.

## 20.2 Important Dates

Dedicated list of important relationship milestones.

## 20.3 Countdowns

Users can create multiple countdowns.

Examples:

* Anniversary
* Birthday
* Trip
* Special event
* Custom date

---

# 21. Anniversary Experience

The application shall contain a cinematic anniversary experience.

The experience may include:

* Introductory message
* Relationship title
* Timeline
* Photos
* Memories
* Important milestones
* Music
* Final anniversary message

After the experience, the user enters the main application.

The anniversary experience should be customizable and date-aware.

---

# 22. Relationship Seasons

The system may represent periods of the relationship using user-defined emotional seasons.

Examples:

* Spring — Growing
* Summer — Thriving
* Autumn — Navigating
* Winter — Rebuilding

The season should be based on information voluntarily entered by the partners, such as check-ins and reflections.

It should **not claim to scientifically measure relationship health**.

---

# 23. Relationship Insights

The system may generate gentle relationship insights.

Examples:

> "You have been adding more memories together this month."

> "Acts of service appear frequently in your shared activities."

Insights must be presented as observations rather than psychological diagnoses.

---

# 24. Love Language Tracker

The system may identify patterns in how partners express affection based on activities within the platform.

Possible categories:

* Words of affirmation
* Acts of service
* Quality time
* Gifts
* Physical-affection representation
* Emotional support

The feature should clearly state that these are **informal behavioral observations**, not scientific assessments.

---

# 25. Relationship Q&A

Partners can answer questions independently.

Examples:

* What makes you feel loved?
* What is something you've never told me?
* What is your favorite memory?
* What do you want us to improve?
* What is something small I do that makes you happy?

Answers can be revealed together.

---

# 26. Conversation Starters

The system shall provide conversation prompts.

Prompts may be based on:

* Relationship history
* Future plans
* Personal preferences
* Recent memories
* Q&A
* Current context

---

# 27. Relationship Trivia

A quiz system using information voluntarily entered by both partners.

Possible sources:

* Know Me
* Memories
* Q&A
* Preferences
* Mentioned Once

The system generates questions such as:

> "What is Manahil's favorite dessert?"

Scores may be tracked for fun.

---

# 28. Relationship XP

The system may provide a lightweight gamification system.

XP may be awarded for:

* Completing check-ins
* Adding memories
* Sending appreciation
* Completing challenges
* Resolving disagreements
* Completing future plans

XP must remain **positive and non-competitive**.

The system must not imply that one partner is a "better" partner based on XP.

---

# 29. Weekly Relationship Challenges

The system shall provide optional weekly activities.

Examples:

* Write three things you appreciate about each other.
* Ask a question you've never asked before.
* Plan a small activity.
* Share a favorite memory.

Completed challenges may become memories.

---

# 30. Time Capsules

## 30.1 Relationship Time Capsule

Both partners can contribute:

* Letters
* Photos
* Predictions
* Wishes
* Current favorites
* Messages

The capsule is locked until a specified date.

Neither partner can access its contents before the unlock date.

## 30.2 Mirror Messages

Each partner writes a message to their future self.

Example:

> "Where do I hope we are two years from now?"

The message can be locked until a selected date.

---

# 31. Scheduled Private Messages

A user can create content visible only to themselves until a selected date.

At the selected date, the content becomes visible to the other partner.

The system shall support:

* Text
* Photos
* Videos
* Audio
* Documents

---

# 32. Voice Affirmations

Users can record real voice messages.

Examples:

> "I'm proud of you."

> "You've got this."

> "I'm here for you."

These recordings can be stored and played later.

The initial version will use **actual recordings**, not AI-generated voice cloning.

---

# 33. Monthly Relationship Recap

At the end of each month, the system can compile:

* Affection statistics
* Memories
* Photos
* Dates
* Treats
* Gifts
* Challenges
* Check-ins
* Favorite quotes
* Important events

The recap may include a narrative summary generated by AI.

---

# 34. AI Relationship Journal

AI may generate a narrative monthly journal based on authorized relationship data.

The output should feel like a story rather than a statistical report.

Example structure:

```text
August 2026

This month...

You created...
You remembered...
You experienced...
You planned...
You overcame...
```

AI-generated content must be clearly identifiable as AI-generated.

---

# 35. Conflict Pattern Detector

AI may analyze authorized conflict/check-in information and identify recurring themes.

Example:

> "Three conflict entries mentioned communication during university exam periods."

The system must:

* Avoid diagnosis
* Avoid assigning blame
* Avoid claiming certainty
* Present patterns gently
* Allow users to dismiss insights

---

# 36. "What Would Make Today Better?"

Each partner can privately answer:

> "What would make today better?"

The answer is private by default.

AI may generate a **limited, privacy-preserving suggestion** for the other partner if appropriate.

Example:

> "Abrar might appreciate a little extra encouragement today."

The system should not reveal the original private response unless permission has been granted.

---

# 37. AI Relationship Assistant

The platform shall provide an AI assistant capable of answering questions about authorized relationship information.

Examples:

* "What does Manahil like?"
* "What places do we want to visit?"
* "What gifts has she mentioned?"
* "Find our memories from August."
* "Suggest an anniversary gift."
* "Suggest a treat."
* "Suggest a future activity."
* "Create our monthly recap."

AI access shall follow the application's privacy rules.

Private content requires explicit permission before AI can access it.

---

# 38. AI Date Planner

The AI may recommend activities based on:

* Budget
* Available time
* Preferences
* Previous activities
* Wishlist
* Future plans

---

# 39. AI Gift Planner

The AI may recommend gifts using:

* Personal preferences
* Mentioned items
* Wishlist
* Previous gifts
* Important dates
* Budget

---

# 40. AI Memory Search

Users should be able to ask natural-language questions such as:

> "Show me memories where we went somewhere together."

> "When did we first talk about Hunza?"

> "Find funny memories from university."

The AI must only retrieve content the requesting user is authorized to access.

---

# 41. Download Our Story

The system shall allow the couple to generate a downloadable relationship archive/book.

Possible contents:

* Relationship timeline
* Firsts
* Photos
* Quotes
* Memories
* Monthly recaps
* Completed bucket list
* Letters
* Milestones

The user should be able to customize:

* Title
* Cover
* Date range
* Sections included

Initial export format:

**PDF**

---

# 42. Notifications

The initial version will **not implement external notifications**.

No:

* Email notifications
* Push notifications
* SMS notifications

Real-time in-app interactions are still required for relevant features such as affection.

A notification system may be introduced in a future version.

---

# 43. Media Requirements

The system shall support uploading:

* Images
* Videos
* Audio
* Documents/PDFs

Media must have appropriate access controls.

Private/scheduled media must not become accessible to the other partner before its unlock date.

---

# 44. Security & Privacy Requirements

Because the system contains highly personal information:

* Authentication must be secure.
* Each user must only access authorized data.
* Shared content must be accessible to both partners.
* Private/scheduled content must remain inaccessible until its unlock date.
* AI must respect the same permission system.
* Media access must respect permissions.
* Users must be able to delete their own content where permitted.
* API endpoints must validate ownership and relationship membership.
* Client-side restrictions alone must never be relied upon for security.

---

# 45. Performance Requirements

The application should:

* Load the main interface quickly.
* Provide smooth navigation.
* Handle large photo collections efficiently.
* Lazy-load large media.
* Avoid unnecessary API requests.
* Provide responsive interactions.
* Support real-time updates without refreshing the page.

---

# 46. Responsive Requirements

The application shall be designed **desktop-first** while remaining responsive.

Supported layouts should include:

* Desktop
* Laptop
* Tablet
* Mobile browser

The initial priority is desktop web.

---

# 47. Accessibility Requirements

The system should provide:

* Keyboard navigation
* Readable typography
* Appropriate contrast
* Accessible interactive controls
* Alternative text for important images
* Clear form validation
* Meaningful error messages

---

# 48. Data Ownership

The relationship data belongs to the two participating users.

The system must not expose relationship data publicly.

There will be:

* No public profiles
* No public relationship pages
* No public comments
* No social feed
* No third-party relationship discovery

---

# 49. Core Product Principles

The system should follow these principles:

### Privacy First

Personal information must remain protected.

### Mutuality

Both partners should have equal importance and control.

### Emotional Safety

Communication features should encourage healthy communication rather than blame.

### Meaning Over Metrics

Statistics and gamification should enhance the experience rather than judge the relationship.

### Personalization

The system should feel like **their relationship**, not a generic couples application.

### Memory Preservation

Important moments should be easy to save and rediscover.

### Future-Oriented

The system should preserve dreams and plans for the future.

### Extendability

Users should be able to create custom memories, events, collections, plans, and categories.

---

# 50. Out of Scope for Initial Version

The following are not part of the initial release:

* Public social networking
* Multiple relationships per account
* Community features
* Public profiles
* Dating/matching
* Location tracking
* Surveillance features
* Hidden monitoring
* AI voice cloning
* Native mobile application
* External push notifications
* SMS notifications

These may be reconsidered later where appropriate.

---

# 51. Future Scope

Potential future features include:

* Dedicated mobile application
* Push notifications
* Advanced calendar synchronization
* More AI capabilities
* Advanced relationship analytics
* Offline support
* PWA installation
* Additional media processing
* Advanced PDF/print book generation
* More interactive anniversary experiences

---

# 52. Success Criteria

The initial release will be considered successful when:

1. Both partners can securely log in.
2. Both partners can access their shared relationship space.
3. Shared and scheduled-private content work correctly.
4. Affection interactions work in real time.
5. Memories can be created and preserved.
6. Important dates and countdowns work.
7. Future plans and bucket lists work.
8. Communication/conflict features work.
9. Personal preferences can be maintained by both partners.
10. Media can be uploaded securely.
11. AI features respect permissions.
12. The anniversary experience works reliably.
13. The application is responsive.
14. Critical privacy/security tests pass.
15. The system can be deployed as a production web application.

---

# 53. Initial Product Structure

The major product areas are:

```text
OUR WORLD

├── Home
│
├── Love
│   ├── Hugs
│   ├── Kisses
│   ├── Love
│   ├── Affection Credits
│   └── Appreciation
│
├── Memories
│   ├── Timeline
│   ├── Memory Vault
│   ├── On This Day
│   ├── Firsts
│   ├── Funny Moments
│   ├── Favorite Pictures
│   ├── Voice Memories
│   ├── Quotes
│   └── Custom Collections
│
├── Us
│   ├── Something Bothered Me
│   ├── Misunderstanding Resolver
│   ├── Check-ins
│   ├── Apology Builder
│   ├── Conversation Starters
│   └── Relationship Q&A
│
├── Future
│   ├── After Marriage
│   ├── Dream Trips
│   ├── Future Home
│   └── Things We'll Do
│
├── Treats & Gifts
│   ├── Treat Manager
│   ├── Treat Wishlist
│   ├── Random Treat
│   ├── Gifts
│   └── Secret Gifts
│
├── Calendar
│   ├── Calendar
│   ├── Important Dates
│   └── Countdowns
│
├── Know Me
│   ├── Likes
│   ├── Dislikes
│   ├── Happiness
│   ├── Dreams
│   └── Mentioned Once
│
├── Our Language
│   ├── Dictionary
│   ├── Nicknames
│   └── Inside Jokes
│
├── Fun
│   ├── Trivia
│   ├── XP
│   └── Challenges
│
├── Our Story
│   ├── Relationship Seasons
│   ├── Monthly Recaps
│   └── Download Our Story
│
├── Time Capsules
│   ├── Relationship Capsules
│   └── Mirror Messages
│
├── AI
│   ├── AI Assistant
│   ├── AI Journal
│   ├── AI Date Planner
│   ├── AI Gift Planner
│   ├── AI Memory Search
│   └── AI Insights
│
└── My Space
    ├── Scheduled Private Content
    ├── Invisible Mode
    ├── Voice Affirmations
    └── Personal Notes
```

---

# 54. SRS Status

**SRS Version:** 1.0
**Status:** Draft / Baseline Approved for Technical Design

The next document shall translate these requirements into the technical architecture:

**Software Design Document (SDD)**

The SDD will define the technology stack, frontend/backend architecture, authentication architecture, storage architecture, real-time system, AI architecture, application layers, folder structure, and data flow.
