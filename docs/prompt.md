# Science Diagram Labelling App — Full Build Prompt

## Project Overview

Build a full-stack interactive science diagram labelling web application for classroom use in rural schools. The app has two sides — a **Teacher side** (to create activities) and a **Student side** (to solve activities). The app will be displayed on a smartboard in classrooms.

---

## Tech Stack

- **Frontend:** React + Tailwind CSS
- **Backend / Database:** Supabase (PostgreSQL)
- **Storage:** Supabase Storage (for image uploads)
- **Hosting:** Vercel
- **Drag & Drop:** @dnd-kit/core
- **Animations:** Framer Motion
- **Routing:** React Router v6
- **Font:** Google Fonts — `Noto Sans` (English now, Kannada later)

---

## App Structure

### Two Roles:
1. **Teacher** — Creates and manages labelling activities
2. **Student** — Opens activity on smartboard and solves it

No complex auth needed for now. Teacher has a simple password-protected dashboard. Students access activities via a shareable link or activity code.

---

## Pages / Routes

| Route | Page | Who uses it |
|---|---|---|
| `/` | Home — choose Teacher or Student | Both |
| `/teacher/login` | Teacher simple password login | Teacher |
| `/teacher/dashboard` | List of all created activities | Teacher |
| `/teacher/create` | Create new activity | Teacher |
| `/teacher/edit/:id` | Edit existing activity | Teacher |
| `/student/:activityCode` | Student solves the activity | Student |
| `/student/join` | Student enters activity code to join | Student |

---

## Core Feature — How the App Works

### Teacher Creates an Activity:

**Step 1 — Activity Setup**
- Teacher enters:
  - Activity Title (e.g. "Animal Cell Parts")
  - Subject (e.g. Biology)
  - Grade (e.g. Class 6)
  - Description (optional)

**Step 2 — Upload Image**
- Teacher uploads an image (JPG, PNG, GIF, or animated GIF)
- Image is stored in Supabase Storage
- Image is displayed in a large interactive canvas editor

**Step 3 — Label the Image (The Core Editor)**
This is the most important part. Build a custom image annotation editor:

- The uploaded image is shown in the center of the screen in a large canvas area
- Teacher clicks on any part of the image (e.g. clicks on the nucleus of a cell)
- A **line is drawn** from that click point outward to a nearby empty area
- At the end of the line, a **blank label box** is created automatically
- Teacher types the correct name into that box (e.g. "Nucleus")
- Each label box gets an **auto-assigned number** (1, 2, 3...) shown as a small circle at the point on the image where the line starts
- Teacher can:
  - Drag the label box to reposition it anywhere on the canvas
  - Drag the line endpoint to adjust where the label box sits
  - Delete a label by clicking X on it
  - Edit the label name anytime
- Teacher repeats this for all parts they want labelled
- Minimum 3 labels, maximum 20 labels per activity

**Step 4 — Save Activity**
- Teacher clicks "Save Activity"
- A unique 6-character **activity code** is generated (e.g. `BIO001`)
- Activity is saved to Supabase with:
  - Image URL
  - All label data (position of dot on image, position of label box, line coordinates, correct name, label number)
- Teacher sees a shareable link and the activity code to give to students

---

### Student Solves an Activity:

**Step 1 — Join**
- Student (or teacher on smartboard) goes to `/student/join`
- Enters the 6-character activity code
- OR teacher shares direct link `/student/BIO001`

**Step 2 — Activity Screen**
- The uploaded image is shown large on screen (optimised for smartboard — full width)
- The same lines and dot markers are visible on the image (exactly as teacher placed them)
- BUT the label boxes are **empty / blank**
- On the side panel (or bottom panel), **shuffled name cards** are shown — one card per label
- Each name card shows the label name (e.g. "Nucleus", "Mitochondria", etc.)

**Step 3 — Student Interaction**
- Student (or a student walking up to the smartboard) **drags a name card** from the side panel
- Drops it into the correct blank label box on the image
- If correct → box turns **green** with a ✅
- If wrong → box turns **red** with a ❌ and the card bounces back to the side panel
- Student continues until all boxes are filled correctly

**Step 4 — Score Screen**
- Once all labels are correctly placed, a **score screen** appears
- Shows: "You got X out of Y correct!"
- Confetti animation on perfect score
- Button to "Try Again" or "Back to Home"

---

## Database Schema (Supabase)

### Table: `activities`
```sql
id uuid primary key default gen_random_uuid()
title text not null
subject text
grade text
description text
image_url text not null
activity_code text unique not null
created_at timestamp default now()
```

### Table: `labels`
```sql
id uuid primary key default gen_random_uuid()
activity_id uuid references activities(id) on delete cascade
label_number integer not null
correct_name text not null
dot_x float not null          -- x position of dot on image (percentage)
dot_y float not null          -- y position of dot on image (percentage)
box_x float not null          -- x position of label box (percentage)
box_y float not null          -- y position of label box (percentage)
created_at timestamp default now()
```

> Use percentage-based positions (0-100) not pixels, so layout works on any screen size.

---

## UI / UX Requirements

### General:
- Clean, bright, child-friendly UI
- Large fonts — minimum 16px body, 20px+ for labels
- Big touch targets — minimum 48x48px buttons (smartboard touch)
- Responsive but optimised for **landscape large screen** (smartboard = 1080p or 4K)
- Colour scheme: white background, blue primary, green for correct, red for wrong

### Teacher Editor Canvas:
- Image fills a large area (at least 70% of screen width)
- Zoom in/out on image supported
- Label boxes styled as rounded rectangles with a visible border
- Lines from dot to box styled as clean arrows
- Drag handles visible and large enough for mouse and touch

### Student Activity Screen:
- Image takes up left 70% of screen
- Name cards panel on right 30% of screen
- Name cards are large, colourful, easy to drag
- On mobile / small screen: name cards move to bottom panel
- Smooth drag animation using Framer Motion

---

## Key Components to Build

1. `ImageAnnotationEditor` — the teacher's canvas editor (core component)
2. `LabelBox` — draggable label box with line connector
3. `DotMarker` — the numbered circle on the image
4. `LineConnector` — SVG line between dot and label box
5. `ActivityCard` — card shown on teacher dashboard
6. `NameCard` — draggable name card for student side
7. `DropZone` — blank box on image where student drops the name
8. `ScoreScreen` — end screen with score and confetti
9. `ActivityCodeInput` — student join screen

---

## Supabase Setup Instructions

1. Create a Supabase project
2. Create tables `activities` and `labels` using the schema above
3. Create a Supabase Storage bucket called `diagram-images` — set to public
4. Add Supabase URL and anon key to `.env`:
```
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```
5. Enable RLS on both tables but allow public read for now (teacher login handles write protection)

---

## Teacher Login (Simple)

- No full auth system needed for now
- Single hardcoded password stored in `.env` as `VITE_TEACHER_PASSWORD`
- Teacher enters password on `/teacher/login`
- Store session in `localStorage`
- If session exists, skip login

---

## Activity Code Generation Logic

```javascript
function generateActivityCode(subject, index) {
  const prefix = subject.substring(0, 3).toUpperCase() // e.g. "BIO"
  const number = String(index).padStart(3, '0')         // e.g. "001"
  return prefix + number                                 // e.g. "BIO001"
}
```

---

## Error Handling

- Image upload fails → show error toast, allow retry
- Activity code not found → show "Activity not found" message
- No labels added → prevent saving, show warning
- Drag & drop on touch screen → ensure touch events work (test on smartboard)

---

## Future Features (Do NOT build now, just keep in mind for clean architecture)

- Kannada language support (just add a language toggle later)
- Multiple languages per activity
- Timer for student activity
- Leaderboard / class scores
- Teacher can add chemical reaction animation videos per activity
- Student login with class/roll number
- Admin panel to manage multiple teachers

---

## Important Notes for Development

1. **All positions must be percentage-based**, not pixel-based — so it works on any screen size
2. **Test drag & drop with mouse AND touch** — smartboard uses touch
3. **Image annotation editor is the hardest part** — build and test this first before anything else
4. **Keep the student UI dead simple** — these are rural school students, UI must be obvious
5. **PWA support** — add Vite PWA plugin so it works offline after first load (rural schools have weak internet)
6. Use `@dnd-kit/core` for all drag & drop — do NOT use react-beautiful-dnd (deprecated)
7. Store image positions as percentages using: `(pixelX / imageWidth) * 100`

---

## Build Order (Do in this sequence)

1. Supabase setup — tables + storage
2. Basic routing — all pages stubbed out
3. Teacher login (simple password)
4. Image upload to Supabase Storage
5. Image Annotation Editor (dot + line + label box)
6. Save activity to Supabase
7. Teacher dashboard — list activities
8. Student join screen
9. Student activity screen — image + empty boxes + name cards
10. Drag & drop logic — match name to box
11. Score screen
12. PWA setup
13. Deploy to Vercel

---

## Summary in One Line

> A web app where teachers upload any science diagram image, annotate it by drawing lines and naming parts, and students solve it on a smartboard by dragging the correct name cards into the blank label boxes.
