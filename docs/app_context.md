# Application Context — Science Diagram Labeling App

This document provides a comprehensive guide to the architecture, design choices, file structure, and technical components of the Science Diagram Labeling App.

---

## 1. Project Overview

The **Science Diagram Labeling App** is an interactive, full-stack web application designed for smartboards in rural school classrooms. It consists of two interfaces:
*   **Teacher Interface**: For logging in, uploading diagram images, annotating parts with draggable dots and label boxes, and saving activities.
*   **Student Interface**: For entering a 6-character code (or accessing via direct URL), dragging shuffled name cards into blank label targets on the diagram, and receiving instant gamified feedback.

---

## 2. Tech Stack Decisions

*   **Frontend**: React (v19) + Vite.
*   **Styling**: Tailwind CSS (v4) for CSS-first layout rules, combined with a curated Google Font (`Noto Sans`) to support clean English and future Kannada localization.
*   **Drag & Drop**: `@dnd-kit/core` utilizing the modern `PointerSensor` constraint. This replaces older, deprecated libraries like `react-beautiful-dnd` and supports touch overlays natively (important for touch-screen smartboards).
*   **Animations**: Styled CSS transitions and custom `@keyframes shake` for wrong drop alerts.
*   **Routing**: React Router v6.
*   **Database & Storage**: Supabase (PostgreSQL + Storage buckets) for cloud synchronization, paired with a seamless `localStorage` adapter.
*   **Celebration Effects**: `canvas-confetti` for completion fireworks.
*   **Offline/PWA Capable**: `vite-plugin-pwa` for service-worker based caching.

---

## 3. Database Schema

### Table: `activities`
```sql
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  grade TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  activity_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

### Table: `labels`
```sql
CREATE TABLE labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
  label_number INTEGER NOT NULL,
  correct_name TEXT NOT NULL,
  dot_x FLOAT NOT NULL,  -- Point on image (0-100%)
  dot_y FLOAT NOT NULL,  -- Point on image (0-100%)
  box_x FLOAT NOT NULL,  -- Target box center (0-100%)
  box_y FLOAT NOT NULL,  -- Target box center (0-100%)
  created_at TIMESTAMP DEFAULT now()
);
```

---

## 4. Dual-Mode DB Adapter Strategy

To support offline capability in rural classrooms (where internet can be weak) and allow instant developers preview without setting up Supabase, the app uses a dual-mode database service inside [db.js](file:///e:/science-diagram-labeling-app/src/db.js):

1.  **Supabase Connection Validation**: Checks if `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are defined and are not placeholder strings.
2.  **Cloud Sync**: If keys are valid, operations are run via the Supabase client, uploading files directly to the public bucket `diagram-images`.
3.  **Local Fallback**: If keys are empty or missing, it triggers **Demo Mode (Offline)**:
    *   Reads and stores activities and labels inside `localStorage`.
    *   Converts uploaded diagram image files to base64 Data URLs using `FileReader` and persists them locally.

---

## 5. Pointer Canvas Engine (How Annotations Work)

Annotating diagrams responsively across different screen sizes (smartboard 4K down to teacher laptop screens) requires percentage-based calculations:

### Percentage Coordinates
Instead of storing pixels, every point is saved as a percentage from `0.00` to `100.00` of the parent element's dimensions:
$$\text{coordinate}\% = \left( \frac{\text{clientCoordinate} - \text{parentLeft}}{\text{parentDimension}} \right) \times 100$$

### Responsive Connection Lines
We draw lines between the dot marker and label box using an SVG overlay positioned absolutely with `width: 100%; height: 100%`:
*   By setting `viewBox="0 0 100 100"` and `preserveAspectRatio="none"`, the SVG grid maps exactly to the percentage coordinates.
*   A line from `x1={dot_x} y1={dot_y}` to `x2={box_x} y2={box_y}` scales perfectly on any screen size.

### Pointer Capture API
Dragging markers on mouse/touch interfaces uses the native HTML5 Pointer Capture API:
*   On pointer down, we call `e.currentTarget.setPointerCapture(e.pointerId)` to lock coordinate movements to that pointer.
*   This makes drags smooth, handles scaling zooms, and handles pointer release even when the drag moves outside the browser window.

---

## 6. Page Structure

*   `/` — [Home.jsx](file:///e:/science-diagram-labeling-app/src/pages/Home.jsx): Portal route. Choice card selection for Teachers or Students.
*   `/teacher/login` — [TeacherLogin.jsx](file:///e:/science-diagram-labeling-app/src/pages/TeacherLogin.jsx): Secure dashboard access checking `VITE_TEACHER_PASSWORD` (local fallback: `ruralclass123`) and storing session tokens.
*   `/teacher/dashboard` — [TeacherDashboard.jsx](file:///e:/science-diagram-labeling-app/src/pages/TeacherDashboard.jsx): Catalog page listing activities, showing student codes, copying links, or deleting records.
*   `/teacher/create` & `/teacher/edit/:id` — [TeacherEditorPage.jsx](file:///e:/science-diagram-labeling-app/src/pages/TeacherEditorPage.jsx): Activity constructor. Form inputs for metadata alongside the [ImageAnnotationEditor](file:///e:/science-diagram-labeling-app/src/components/ImageAnnotationEditor.jsx) canvas.
*   `/student/join` — [StudentJoin.jsx](file:///e:/science-diagram-labeling-app/src/pages/StudentJoin.jsx): Joining panel with large touch keys for easy smartboard input.
*   `/student/:activityCode` — [StudentPlay.jsx](file:///e:/science-diagram-labeling-app/src/pages/StudentPlay.jsx): The classroom smartboard solving interface.

---

## 7. Component Map

*   [Navbar.jsx](file:///e:/science-diagram-labeling-app/src/components/Navbar.jsx) — Application header detailing Mode (Teacher/Student) and connection adapters (Cloud/Offline).
*   [ActivityCard.jsx](file:///e:/science-diagram-labeling-app/src/components/ActivityCard.jsx) — Dashboard listing component with metadata summaries and action buttons.
*   [ImageAnnotationEditor.jsx](file:///e:/science-diagram-labeling-app/src/components/ImageAnnotationEditor.jsx) — Canvas manager. Configures zoom scalers ($60\%$ to $250\%$), and coordinates pointer drags.
*   [DotMarker.jsx](file:///e:/science-diagram-labeling-app/src/components/DotMarker.jsx) — Circular indicator showing current label numbering.
*   [LineConnector.jsx](file:///e:/science-diagram-labeling-app/src/components/LineConnector.jsx) — Draw vector connecting lines, coloring green on correct drops and red on wrong attempts.
*   [LabelBox.jsx](file:///e:/science-diagram-labeling-app/src/components/LabelBox.jsx) — Draggable box with inputs in teacher mode. Serves as a Droppable target in student mode.
*   [NameCard.jsx](file:///e:/science-diagram-labeling-app/src/components/NameCard.jsx) — Draggable name tiles placed on the right-hand panel.
*   [ScoreScreen.jsx](file:///e:/science-diagram-labeling-app/src/components/ScoreScreen.jsx) — Success dashboard showing rating stars, mistake counters, confetti loops, and navigation controls.
