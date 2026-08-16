# OUR WORLD

# UI/UX DESIGN DOCUMENT

**Version:** 1.0
**Project:** Our World
**Platform:** Web Application
**Frontend:** React + JavaScript + Tailwind CSS
**Design Approach:** Desktop-first, responsive
**Language:** English
**Primary Users:** Two partners in one relationship

---

# 1. Document Purpose

This document defines the user interface, user experience, visual language, navigation, page structure, interaction patterns, responsive behavior, animations, and component system for **Our World**.

Our World is designed as a private digital space belonging to two people.

The interface should feel:

* Personal
* Romantic
* Premium
* Calm
* Modern
* Emotional
* Playful when appropriate
* Never childish
* Never overly decorative
* Easy to navigate

The application should feel more like **"our own little world"** than a conventional productivity application.

---

# 2. Core UX Philosophy

The design follows five principles.

## 2.1 Personal

The application should constantly reinforce that this is a space shared by two people.

Example:

```text
Abrar ❤️ Manahil

Our World
```

---

## 2.2 Memory-first

Memories and shared history are the emotional center of the application.

The application should make it easy to:

* Capture moments
* Revisit moments
* Organize moments
* Discover old moments
* Turn moments into stories

---

## 2.3 Future-oriented

The application is not only about remembering the past.

It should also help the couple imagine and plan their future:

```text
Our Past
     ↓
Our Present
     ↓
Our Future
```

---

## 2.4 Emotionally safe

Conflict-related modules should feel calm and private rather than confrontational.

Examples:

```text
Something Bothered Me
```

rather than:

```text
Report Your Partner
```

---

## 2.5 Delightful

Small interactions should feel rewarding.

Examples:

* Sending a hug
* Sending a kiss
* Completing a challenge
* Unlocking a time capsule
* Discovering an old memory
* Reaching an anniversary
* Opening a gifted note

---

# 3. Visual Direction

## 3.1 Design Style

The primary visual style is:

**Romantic Premium + Modern Minimal**

The application should avoid:

* Excessive hearts
* Cartoon-like interfaces
* Overuse of gradients
* Excessive pink
* Childish illustrations
* Cluttered dashboards

Romance should come through:

* Typography
* Spacing
* Photography
* Subtle gradients
* Micro-interactions
* Soft shapes
* Carefully chosen colors
* Meaningful animations

---

# 4. Color System

The exact colors can be finalized during implementation, but the design system should use a premium romantic palette.

### Primary

Rose / Burgundy family

### Secondary

Warm cream / soft neutral

### Accent

Soft pink / muted lavender

### Dark Theme

Deep charcoal / wine / muted rose tones.

The system should support:

```text
Light Theme
Dark Theme
```

---

# 5. Typography

Typography should combine:

### Primary UI font

Modern sans-serif.

Used for:

* Navigation
* Buttons
* Forms
* Statistics
* Body text

### Display / emotional font

Elegant serif or sophisticated display font.

Used selectively for:

* Anniversary headings
* Love letters
* Special memories
* Welcome experience
* Timeline milestones

The display font should never dominate normal application UI.

---

# 6. Application Layout

Desktop layout:

```text
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌──────────────┐  ┌──────────────────────────────────────┐ │
│  │              │  │                                      │ │
│  │  OUR WORLD   │  │              MAIN CONTENT             │ │
│  │              │  │                                      │ │
│  │  🏠 Home     │  │                                      │ │
│  │  ❤️ Us       │  │                                      │ │
│  │  💌 Together │  │                                      │ │
│  │  🌙 Future   │  │                                      │ │
│  │  📅 Calendar │  │                                      │ │
│  │  🎁 Treats   │  │                                      │ │
│  │  🧠 Know Me  │  │                                      │ │
│  │  🤖 AI       │  │                                      │ │
│  │              │  │                                      │ │
│  │  ⚙ Settings  │  │                                      │ │
│  │              │  │                                      │ │
│  └──────────────┘  └──────────────────────────────────────┘ │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

The primary navigation is positioned on the **left side**.

---

# 7. Sidebar

The sidebar contains:

```text
Our World
Abrar ❤️ Manahil

────────────

🏠 Home

❤️ Us
   Our Story
   Timeline
   Memories
   Firsts
   Our Dictionary

💌 Together
   Affection
   Check-ins
   Appreciation
   Q&A
   Challenges

🌙 Future
   After Marriage
   Dream Trips
   Future Home
   Things We'll Do
   Time Capsules

📅 Calendar

🎁 Treats & Gifts

🧠 Know Me

🤖 AI

────────────

⚙ Settings
```

The sidebar supports collapsed mode.

### Expanded

```text
❤️ Us
   Timeline
   Memories
   Firsts
```

### Collapsed

```text
❤️
📸
⭐
```

Tooltips appear on hover.

---

# 8. Mobile Navigation

Mobile uses:

```text
Bottom Navigation
```

with a **More** menu.

Example:

```text
┌─────────────────────────────┐
│                             │
│        Main Content         │
│                             │
│                             │
├─────────────────────────────┤
│ Home │ Us │ ❤️ │ Future │ More │
└─────────────────────────────┘
```

The exact icons can be refined during implementation.

---

# 9. Welcome Experience

When the system is opened for the first time, users see a dedicated welcome experience.

Example:

```text
        OUR WORLD

      Abrar ❤️ Manahil

 "A little place that belongs
        to just us."

        [ Enter ]
```

This is **not the anniversary animation**.

The welcome experience should have its own identity.

Animation characteristics:

* Smooth
* Elegant
* Short
* Emotional
* Minimal
* Skippable after first use

---

# 10. Home Dashboard

The Home Dashboard is the main emotional center of the application.

It should prioritize:

1. Memories
2. Relationship duration
3. Next important date
4. Recent activity
5. AI insights
6. Couple statistics

---

# 11. Dashboard Hero

Example:

```text
Good evening, Abrar

Abrar ❤️ Manahil

Together for

1,247
DAYS
```

A live counter updates automatically.

Additional information:

```text
Since 15 March 2023
```

---

# 12. Next Important Day

A prominent countdown card:

```text
NEXT SPECIAL DAY

Manahil's Birthday

23
Days

14
Hours

32
Minutes
```

Other possible events:

* Anniversary
* Birthday
* First meeting
* First conversation
* Special dates
* Custom events

---

# 13. Recent Memories

Dashboard section:

```text
OUR RECENT MEMORIES

┌──────────┐ ┌──────────┐ ┌──────────┐
│  Photo   │ │  Photo   │ │  Photo   │
│          │ │          │ │          │
│ Dinner   │ │ Uni Day  │ │ Random   │
└──────────┘ └──────────┘ └──────────┘

                 View All →
```

---

# 14. AI Dashboard Card

A dedicated AI section:

```text
🤖 Something Our World Noticed

"You've added more memories together
this month than any previous month."

                 Explore →
```

AI insights must remain optional and permission-controlled.

---

# 15. Our Little Stats

A dedicated statistics section.

Example:

```text
OUR LITTLE STATS

💗 Days Together
1,247

🫂 Hugs Sent
386

💋 Kisses Sent
214

📸 Memories
127
```

Additional:

```text
🎁 Treats
42

💌 Appreciations
89

⭐ Relationship XP
4,280
```

---

# 16. Opening Counter

Our World tracks how many times each partner opens the application.

Example:

```text
OUR WORLD

Abrar
Opened 421 times

Manahil
Opened 398 times
```

This should **not** be presented as a competition.

Avoid:

```text
🏆 Winner: Abrar
```

Instead use:

```text
We've opened Our World
819 times together.
```

The individual counts can still be shown underneath.

---

# 17. Opening Event Tracking

Every valid application session creates an opening event.

Conceptually:

```text
User Login / App Open
       ↓
Opening Event
       ↓
Database
       ↓
Increment User Counter
       ↓
Update Relationship Statistics
```

The system should avoid accidental double counting caused by refreshes or repeated API requests.

A session-based strategy should therefore be used.

---

# 18. Our Story

A dedicated page presenting the relationship story.

Structure:

```text
OUR STORY

How it started
      ↓
First conversation
      ↓
First meeting
      ↓
Important moments
      ↓
Where we are now
      ↓
Where we're going
```

This page can eventually become the foundation of the downloadable relationship book.

---

# 19. Timeline

The timeline displays important events chronologically.

Example:

```text
2023
│
├── March
│   First Conversation
│
├── April
│   First Meeting
│
2024
│
├── January
│   First Trip
│
2025
│
└── ...
```

Timeline filters:

* Date
* Category
* Person
* Search

---

# 20. Memories

Memories use a visual gallery/card layout.

Supported content:

* Photos
* Videos
* Text
* Voice
* Dates
* Tags
* Locations
* People
* Custom categories

Memory cards should support:

```text
View
Edit
Tag
Favorite
Add to Collection
Delete
```

---

# 21. Firsts

A dedicated page for relationship firsts.

Examples:

```text
❤️ First Message
📞 First Call
👀 First Meeting
📸 First Picture
🍽️ First Dinner
🎁 First Gift
✈️ First Trip
😂 First Inside Joke
```

Each first can contain:

* Date
* Description
* Media
* Story

---

# 22. Our Dictionary

A relationship-specific dictionary.

Example:

```text
KHICHRI MODE

Meaning:
When we're both tired and just want
to exist together.

Origin:
November 2024
```

Each entry contains:

* Term
* Meaning
* Origin
* Date
* Related memory
* Media

---

# 23. Affection Center

The Affection page manages:

* Hugs
* Kisses
* Love
* Custom affection types

Example:

```text
YOUR AFFECTION

🫂 Hugs
7

💋 Kisses
3

❤️ Love
∞
```

Actions:

```text
[ Send Hug ]
[ Send Kiss ]
[ Send Love ]
```

---

# 24. Affection Credits

Kisses and hugs operate as credits.

Example:

```text
Manahil's Kisses

💋 3

[ + Add ]
[ - Use ]

History
+1 Added
-1 Sent
+2 Added
```

This represents the couple's own playful accounting system.

---

# 25. Treat Manager

Main sections:

```text
Treats I Owe
Treats They Owe Me
Completed Treats
Treat Wishlist
Random Treat
```

Example:

```text
🍫 YOU OWE MANAHIL

Chocolate
Added by Manahil

[ Mark Completed ]
```

---

# 26. Random Treat Generator

A playful interaction:

```text
WHAT DO YOU OWE THEM TODAY?

        🎁

      Chocolate

       [ Again ]
```

---

# 27. Conflict Center

The conflict area should use especially calm visual design.

Main options:

```text
Something Bothered Me
Misunderstanding Resolver
Apology Builder
Conflict Patterns
```

The UI should never feel accusatory.

---

# 28. Something Bothered Me

Form:

```text
What happened?

[________________________]

How did it make me feel?

[________________________]

What I wish had happened?

[________________________]

            [ Submit ]
```

Partner response:

```text
PARTNER'S RESPONSE

[________________________]

[ Respond ]
```

Status:

```text
Open
In Discussion
Resolved
```

---

# 29. Misunderstanding Resolver

Both partners independently submit perspectives.

```text
YOUR SIDE
      ↓
WAIT
      ↓
PARTNER'S SIDE
      ↓
REVEAL
      ↓
DISCUSS
      ↓
RESOLVE
```

Unrevealed responses remain inaccessible to the other partner.

---

# 30. Apology Builder

Structured interface:

```text
I want to make this right.

1. What happened?

2. My role in it

3. How I think it affected you

4. What I'll do differently

5. What I need from you
```

Output becomes a beautiful apology card.

---

# 31. Weekly Check-in

The check-in page presents four questions:

```text
❤️ What went well?

💭 What bothered you?

🌱 What should we improve?

✨ What made you happy?
```

Results are presented side-by-side once both partners submit.

---

# 32. Appreciation Box

A lightweight positive interaction.

Example:

```text
THINGS I APPRECIATE ABOUT YOU

"Thank you for always checking
if I've eaten."

— Abrar
```

Supports:

* Text
* Photos
* Voice
* Scheduled reveal

---

# 33. Things I Notice About You

Private observation system.

Example:

```text
Things I Notice About You

"The way you always..."

[ Save Observation ]
```

Observations can later be gifted.

Example:

```text
A collection of
50 Things I Notice About You
```

---

# 34. Future Hub

Future planning is divided into:

```text
🌙 After Marriage
✈️ Dream Trips
🏠 Future Home
✨ Things We'll Do Together
⏳ Time Capsules
🪞 Mirror Messages
```

---

# 35. After Marriage Planner

Cards contain:

```text
Activity
Description
Priority
Estimated Cost
Location
Notes
```

Example:

```text
🌊 Go to the beach together

Priority: High
Status: Someday

[ Add to Calendar ]
```

---

# 36. Dream Trips

Trip card:

```text
SKARDU

📍 Pakistan

Priority: ⭐⭐⭐⭐⭐

Estimated Budget:
PKR XXXXX

Photos

Dream Date:
Not decided
```

---

# 37. Future Home

A visual inspiration board.

Categories:

```text
Bedroom
Living Room
Kitchen
Study
Decor
Furniture
Other
```

Users can save:

* Images
* Notes
* Links
* Ideas
* Estimated prices

---

# 38. Things We'll Do Together

A bucket-list style system.

Example:

```text
☐ First road trip
☐ First dinner after marriage
☐ Watch sunrise together
☐ Visit a new city
☐ Build our home
```

Completed items become memories.

---

# 39. Time Capsules

Time capsules have a sealed visual appearance.

Example:

```text
🔒 SEALED

Our 5th Anniversary

Opens:
14 February 2030
```

Before opening:

```text
This capsule is still sealed.
```

After opening:

```text
✨ THE PAST JUST SPOKE

Open Capsule
```

---

# 40. Mirror Messages

Each partner writes to their future self.

Example:

```text
Dear Future Me,

I hope we're still...
```

The message remains inaccessible until its unlock date.

---

# 41. Calendar

The Calendar provides a unified date-management system.

Supports:

* Anniversaries
* Birthdays
* Important events
* Memories
* Future plans
* Treat deadlines
* Gift dates
* Time capsule dates
* Custom events

Views:

```text
Month
Week
Day
Agenda
```

---

# 42. Calendar Event Creation

Form:

```text
Event Title
Date
Time
Repeat
Category
Description
Reminder
```

Since the application does not use push/browser notifications, reminders appear inside the application.

---

# 43. Know Me

Know Me contains personal information each partner wants the other to remember.

Categories:

```text
Favorite Food
Favorite Flower
Things I Dislike
Things That Make Me Happy
Things I Want
Custom
```

---

# 44. "She Mentioned This Once"

Both partners can save random things their partner says.

Example:

```text
💭 Manahil once mentioned:

"I'd love to visit Skardu someday."

[ Save ]
```

Later:

```text
Things Manahil Mentioned
```

This is intended to help remember small details.

---

# 45. Relationship Q&A

Question screen:

```text
QUESTION OF THE WEEK

What's something small I do
that makes you feel loved?

        [ Answer ]
```

Both answer independently.

Then:

```text
        REVEAL

Abrar's Answer
──────────────

Manahil's Answer
──────────────
```

---

# 46. Relationship Trivia

Trivia uses information already stored inside the application.

Example:

```text
HOW WELL DO YOU KNOW HER?

What is Manahil's favorite dessert?

○ A
○ B
○ C
○ D

[ Submit ]
```

Score is tracked for fun.

---

# 47. Relationship Challenges

Weekly challenge page:

```text
THIS WEEK'S CHALLENGE

Tell your partner one thing
you've never said out loud.

        [ Accept ]

        [ Complete ]
```

Completed challenges become part of the relationship history.

---

# 48. Relationship XP

XP is deliberately subtle.

Example:

```text
+50 XP

You made space for each other
this week.
```

XP should never create unhealthy competition.

---

# 49. Relationship Seasons

A visual timeline representing relationship seasons.

Possible states:

```text
🌱 Spring
Growing

☀️ Summer
Thriving

🍂 Autumn
Navigating

❄️ Winter
Rebuilding
```

The system uses user-entered data rather than claiming to diagnose the relationship.

---

# 50. AI Center

AI receives its own dedicated area.

Sections:

```text
🤖 AI Journal
🧠 Relationship Insights
💬 Conversation Starters
🔎 Conflict Patterns
❤️ Love Language
✨ Daily Suggestions
```

AI access is governed by permission settings.

---

# 51. AI Journal

Monthly AI-generated story:

```text
MARCH 2026

This month...

You were both busy with university,
but somehow still found time for...
```

The UI should emphasize that this is a **story**, not merely analytics.

---

# 52. Conversation Starter Engine

Example:

```text
WHAT SHOULD WE TALK ABOUT?

"You haven't talked about your
future home ideas recently."

[ Start Conversation ]
```

---

# 53. Conflict Pattern Detector

Example:

```text
Something Our World Noticed

You've mentioned communication
during busy weeks several times.

Maybe this is worth talking about.
```

The language must remain:

* Gentle
* Non-judgmental
* Non-diagnostic

---

# 54. Love Language Insights

The system may show behavior-based patterns.

Example:

```text
HOW YOU BOTH EXPRESS LOVE

Abrar
Acts of Service

Manahil
Words of Affirmation
```

The system should clearly communicate that this is an observation based on logged activity, not a psychological diagnosis.

---

# 55. Daily "What Would Make Today Better?"

Daily card:

```text
WHAT WOULD MAKE TODAY BETTER?

[ Write something... ]

              [ Save ]
```

AI may generate an appropriate gentle nudge if permissions allow.

No notification is sent outside the application.

---

# 56. Secret / Private Vault

Each partner has a personal vault.

The vault is:

* Private by default
* Accessible only to its owner
* Capable of scheduled unlocking

Example:

```text
MY PRIVATE VAULT

📝 Personal Note
🎙 Voice Note
📸 Photo
💭 Reflection
```

The application does not display privacy indicators to the other partner.

---

# 57. Scheduled Unlock

A private item can have:

```text
Unlock Date
```

Example:

```text
Written today

Unlock:
14 February 2030
```

Once the date arrives, the other partner can access it according to the application's visibility rules.

---

# 58. Invisible Mode

Invisible Mode provides a cooling-off period.

Flow:

```text
Write Something
      ↓
Save
      ↓
24 Hour Waiting Period
      ↓
Review
      ↓
Share / Edit / Delete
```

The interface should clearly show:

```text
Take some time before sending this.
```

but should not feel judgmental.

---

# 59. Anniversary Mode

Anniversary Mode transforms the experience into a curated journey.

Example:

```text
❤️ OUR ANNIVERSARY

Our Story
     ↓
Our Timeline
     ↓
Our Favorite Memories
     ↓
Our Firsts
     ↓
Our Letters
     ↓
What We've Built
     ↓
What We're Dreaming About
```

The anniversary experience has its own visual identity and animation system.

---

# 60. Download Our Story

A dedicated export interface:

```text
DOWNLOAD OUR STORY

Choose:

☑ Timeline
☑ Memories
☑ Firsts
☑ Quotes
☑ Check-ins
☑ Completed Plans
☑ Letters

Cover Title:
"Our World"

[ Generate PDF ]
```

Future support may include printable book layouts.

---

# 61. Search

Global search should be available from the main application.

Search can cover:

```text
Memories
Timeline
Future Plans
Treats
Gifts
Dictionary
Know Me
Q&A
Notes
Collections
```

Search results should show:

```text
Result
Category
Date
Preview
```

---

# 62. Collections

Users can create custom collections.

Example:

```text
Our Trips
Funny Memories
Best Pictures
Letters
University Days
After Marriage
```

A collection can contain different content types.

---

# 63. Interaction Design

Buttons should provide immediate visual feedback.

Examples:

```text
Hover
↓
Small movement

Click
↓
Subtle scale

Success
↓
Micro-animation
```

Animations should never interfere with usability.

---

# 64. Affection Animation

When sending a hug:

```text
[ Send Hug ]

      🤗
   Floating
   animation

   HUG SENT
```

Kiss:

```text
[ Send Kiss ]

     💋
   Floating
   animation
```

Love:

```text
[ Send Love ]

     ❤️
  Soft burst
```

Animations should remain elegant rather than cartoonish.

---

# 65. Cinematic Animations

Cinematic animations are reserved for special moments:

* Anniversary Mode
* Opening a time capsule
* Unlocking a major letter
* Major relationship milestone
* Completing a long-term goal

Normal navigation remains fast.

---

# 66. Loading States

Every major module needs a skeleton/loading state.

Example:

```text
┌───────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░             │
│ ░░░░░░░░░░░░░░       │
└───────────────────────┘
```

Avoid blank screens during loading.

---

# 67. Empty States

Empty states should feel encouraging.

Example:

```text
NO MEMORIES YET

Every story starts somewhere.

[ Add Your First Memory ]
```

Future planner:

```text
NOTHING PLANNED YET

What should we do someday?

[ Add Future Plan ]
```

---

# 68. Error States

Errors should be human-friendly.

Avoid:

```text
500 Internal Server Error
```

as the only message.

Instead:

```text
Something went wrong.

We couldn't load your memories.

[ Try Again ]
```

Technical details can be available in development logs.

---

# 69. Confirmation Dialogs

Destructive actions require confirmation.

Example:

```text
Delete this memory?

It will disappear from your view.

[ Cancel ]     [ Delete ]
```

Because deletion is user-specific, the interface should explain the effect clearly.

---

# 70. Toast Messages

Short feedback messages:

```text
Memory saved ❤️
```

```text
Hug sent 🤗
```

```text
Treat completed!
```

```text
Added to your future plans.
```

Toasts should disappear automatically.

---

# 71. Accessibility

The UI should support:

* Keyboard navigation
* Visible focus states
* Semantic HTML
* Proper labels
* Screen-reader-friendly controls
* Sufficient contrast
* Reduced-motion preference
* Accessible form validation

Animations must respect:

```text
prefers-reduced-motion
```

---

# 72. Responsive Design

Desktop-first does not mean desktop-only.

Breakpoints should support:

```text
Desktop
Tablet
Mobile
```

The content hierarchy remains consistent while layouts adapt.

---

# 73. Mobile Transformation

Desktop:

```text
Sidebar
+
Multi-column dashboard
```

Mobile:

```text
Top header
+
Single-column content
+
Bottom navigation
```

Cards become full-width.

Tables become stacked cards where necessary.

---

# 74. Dark Mode

Dark mode should not simply invert colors.

It should use a separate carefully designed palette.

Example visual direction:

```text
Deep charcoal
Muted burgundy
Soft rose
Warm neutral text
```

Images should remain visually comfortable.

---

# 75. Component Design System

Reusable components include:

```text
Button
IconButton
Card
Modal
Drawer
Dialog
Input
Textarea
Select
DatePicker
Calendar
Tabs
Badge
Avatar
Tooltip
Toast
Dropdown
Skeleton
EmptyState
TimelineItem
MemoryCard
StatCard
CountdownCard
RelationshipCard
MediaViewer
```

---

# 76. Relationship-Specific Components

Custom components:

```text
AffectionButton
AffectionBalance
MemoryCard
MemoryTimeline
CountdownCard
FuturePlanCard
TreatCard
GiftCard
LoveNote
TimeCapsule
RelationshipStat
PartnerAvatar
CoupleHeader
AnniversaryJourney
AIInsightCard
ConflictCard
QuestionCard
ChallengeCard
```

---

# 77. Design Tokens

Tailwind should use centralized design tokens for:

* Colors
* Typography
* Spacing
* Border radius
* Shadows
* Transitions
* Animation duration

Avoid hardcoding random visual values throughout components.

---

# 78. UX Consistency Rules

All modules should follow the same patterns.

For example:

```text
List
 ↓
Create
 ↓
View
 ↓
Edit
 ↓
Delete
```

Where applicable.

Dates should use consistent formatting.

User avatars should use consistent sizes.

Buttons should use consistent hierarchy.

---

# 79. Privacy UX

Because the application contains deeply personal information:

* Do not unnecessarily expose content previews.
* Do not display sensitive information in URLs.
* Do not reveal another user's private content.
* Do not expose scheduled content before its unlock time.
* Do not show unnecessary privacy labels to the other partner.
* Keep private areas visually distinct to their owner.

---

# 80. Notification Policy

Our World does **not** use:

* Browser push notifications
* Mobile push notifications
* Email notifications
* External notification systems

Instead:

```text
In-App Reminders
```

are used.

Example:

```text
🔔 Upcoming

Manahil's birthday is in 7 days.
```

---

# 81. Performance UX

The interface should:

* Load dashboard content progressively
* Lazy-load media
* Optimize images
* Paginate large collections
* Avoid unnecessary API requests
* Cache suitable read-only data
* Lazy-load heavy modules
* Avoid blocking the initial page load

---

# 82. Authentication UX

Login screen:

```text
OUR WORLD

Abrar ❤️ Manahil

Your little world,
just for the two of you.

[ Continue with Google ]
```

After authentication:

```text
First-time user
     ↓
Profile Setup
     ↓
Relationship Setup
```

Existing user:

```text
Login
 ↓
Home
```

---

# 83. Settings

Settings are grouped into:

```text
Profile
Relationship
Appearance
AI & Privacy
Calendar
Data
Account
```

Appearance:

```text
Light
Dark
System
```

AI:

```text
Global AI Access
Feature Permissions
```

Data:

```text
Export Our Story
Download Data
```

---

# 84. Overall Navigation Map

```text
OUR WORLD
│
├── Home
│
├── Us
│   ├── Our Story
│   ├── Timeline
│   ├── Memories
│   ├── Firsts
│   └── Dictionary
│
├── Together
│   ├── Affection
│   ├── Check-ins
│   ├── Appreciation
│   ├── Q&A
│   ├── Challenges
│   └── Trivia
│
├── Future
│   ├── After Marriage
│   ├── Dream Trips
│   ├── Future Home
│   ├── Things We'll Do
│   ├── Time Capsules
│   └── Mirror Messages
│
├── Calendar
│
├── Treats & Gifts
│   ├── Treats
│   ├── Treat Wishlist
│   └── Gifts
│
├── Know Me
│   ├── Know Me
│   ├── Mentioned This Once
│   └── Things I Notice
│
├── Relationship Care
│   ├── Something Bothered Me
│   ├── Misunderstanding Resolver
│   ├── Apology Builder
│   └── Invisible Mode
│
├── AI
│   ├── AI Journal
│   ├── Insights
│   ├── Conversation Starters
│   ├── Conflict Patterns
│   ├── Love Language
│   └── Daily Needs
│
├── Anniversary Mode
│
└── Settings
```

---

# 85. Home Dashboard Final Composition

The final dashboard priority is:

```text
┌──────────────────────────────────────────────┐
│              Abrar ❤️ Manahil                │
│                                              │
│              1,247 DAYS TOGETHER             │
│                                              │
├──────────────────────────────────────────────┤
│ NEXT IMPORTANT DAY                           │
│ Manahil's Birthday              23 DAYS      │
├──────────────────────────────────────────────┤
│                                              │
│ OUR RECENT MEMORIES                          │
│ [Photo] [Photo] [Photo] [Photo]              │
│                                              │
├──────────────────────────────────────────────┤
│ 🤖 SOMETHING OUR WORLD NOTICED               │
│ AI relationship insight                      │
├──────────────────────────────────────────────┤
│                                              │
│ OUR LITTLE STATS                             │
│                                              │
│ Days Together     Hugs        Kisses         │
│ 1,247             386         214            │
│                                              │
│ Memories          XP          Openings       │
│ 127               4,280       819            │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│ RECENT ACTIVITY                              │
│                                              │
└──────────────────────────────────────────────┘
```

---

# 86. Emotional Design Goal

Every major interaction should answer one question:

> **Does this make the couple feel more connected to their shared story?**

If not, the feature should be reconsidered or simplified.

The application should not become a productivity dashboard disguised with hearts.

It should feel like:

```text
A shared memory
+
A private space
+
A future planner
+
A relationship scrapbook
+
A tiny game
+
A digital time capsule
```

all inside one coherent experience.

---

# 87. UI/UX Completion Criteria

The UI/UX design is considered complete when:

* Navigation structure is defined.
* Desktop layout is defined.
* Mobile layout is defined.
* Light and dark themes are defined.
* Design language is defined.
* Dashboard is defined.
* All major modules have UI direction.
* Anniversary Mode is defined.
* Welcome experience is defined.
* Affection interactions are defined.
* Privacy behavior is defined.
* Scheduled content UX is defined.
* Empty/loading/error states are defined.
* Animation strategy is defined.
* Accessibility requirements are defined.
* Search UX is defined.
* Calendar UX is defined.
* AI UX is defined.
* Relationship statistics are defined.
* Opening counter is defined.
* Responsive behavior is defined.
* Component system is defined.

---

# 88. Final UX Vision

**Our World should feel like opening a place that was built specifically for two people.**

Not a social network.

Not a productivity application.

Not a generic couples app.

A place where:

**the past can be remembered,
the present can be lived,
the difficult things can be talked about,
and the future can be imagined together.**

**Status: UI/UX Design Document v1.0 — Complete**
