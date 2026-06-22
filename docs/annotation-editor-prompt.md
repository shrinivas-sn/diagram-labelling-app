# Rebuild Prompt — ImageAnnotationEditor Component

## What to Rebuild
Only the `ImageAnnotationEditor.jsx` component. Do not touch any other component, page, or logic. Just replace the existing annotation editor with this new clean version.

---

## Current Problem
The current editor has three separately draggable elements — dot, line, and label box — all independently movable. This is too complex and confusing for a teacher to use. It needs to be simplified into a single-click flow.

---

## New Annotation Flow (Exact Behaviour)

### Step 1 — Teacher clicks on image
- Teacher clicks anywhere on the uploaded diagram image
- A **numbered dot** (circle with number inside, e.g. ①) appears exactly at the click point
- This dot marks the part being labelled (e.g. the nucleus)

### Step 2 — Line auto-draws
- Immediately after the dot appears, a **clean straight arrow line** auto-draws from the dot outward
- The line direction is **auto-calculated** — it should point away from the nearest edge so it never goes off-screen:
  - Click on left half of image → line goes right
  - Click on right half of image → line goes left
  - Click on top half → line goes down-right or down-left
  - Click on bottom half → line goes up-right or up-left
- Line length is fixed at a comfortable distance (about 15% of image width)
- Line style: thin (2px), dark color (#334155), with a small arrowhead at the end

### Step 3 — Input box appears at end of line
- At the tip of the arrowhead, a **clean input box appears automatically**
- Input box is auto-focused so teacher can immediately start typing
- Input box style:
  - White background
  - Rounded pill shape (border-radius: 999px)
  - Thin border (#94a3b8)
  - Padding: 6px 14px
  - Font size: 14px
  - Min width: 120px, max width: 180px
  - Placeholder text: "Type name..."
  - No label, no extra UI — just the input

### Step 4 — Teacher types the name
- Teacher types the correct part name (e.g. "Nucleus")
- Pressing **Enter** or clicking anywhere else on the image confirms the label
- The input box becomes a **static text pill** (no longer editable, just shows the name)
- The label is now locked in

### Step 5 — Teacher repeats
- Teacher clicks the next part on the image
- Same flow repeats — new dot, new auto-line, new input box
- Each new label gets the next number (①, ②, ③...)

---

## Adjusting a Label After Placing

Teacher can adjust only the **dot position**:
- Hovering over a dot shows a **move cursor**
- Teacher drags the dot to a new position on the image
- The line and input box **move together automatically** — they always stay connected to the dot
- Teacher cannot drag the line or box separately — they are not independently draggable

To **edit the label name**:
- Teacher double-clicks the text pill → it becomes an input again → teacher edits → Enter to confirm

To **delete a label**:
- Teacher hovers over a label → a small **✕ button** appears top-right of the pill → click to delete
- All remaining labels renumber automatically (no gaps in numbering)

---

## Visual Style Reference

Think of how biology textbook diagrams look:
- Clean dot on the part
- Thin straight line extending outward
- Clean text label at the end
- No boxes with borders that look like form fields
- No clutter

```
        ①————————————— Nucleus
        
        ②————————————— Mitochondria
        
        ③————————————— Cell Membrane
```

---

## Technical Implementation Notes

### Coordinate System
- All positions stored as percentages (0-100) of image container dimensions
- Never store pixels — use: `(clientX - rect.left) / rect.width * 100`

### SVG Overlay for Lines
- Draw all lines using a single SVG overlay positioned absolutely over the image
- SVG has `width: 100%`, `height: 100%`, `viewBox="0 0 100 100"`, `preserveAspectRatio="none"`
- Each line: `<line x1={dot_x} y1={dot_y} x2={box_x} y2={box_y} stroke="#334155" strokeWidth="0.4"/>`
- Arrowhead: use SVG `<marker>` with `markerEnd` on each line

### Auto-direction Logic
```javascript
function getLineEndPoint(dotX, dotY, imageWidth, imageHeight) {
  const LINE_LENGTH = 15 // percentage of image

  const goRight = dotX < 50
  const goDown = dotY < 50

  return {
    endX: dotX + (goRight ? LINE_LENGTH : -LINE_LENGTH),
    endY: dotY + (goDown ? LINE_LENGTH * 0.3 : -LINE_LENGTH * 0.3)
  }
}
```

### Input Box Positioning
- Position the input box div absolutely using `left: ${endX}%` and `top: ${endY}%`
- Use `transform: translateY(-50%)` to vertically center it on the line end
- If `endX > 50` (line going left), also add `transform: translateX(-100%) translateY(-50%)` so box appears to the left of the endpoint

### Label Data Structure
```javascript
{
  id: uuid,
  label_number: 1,
  correct_name: "Nucleus",
  dot_x: 45.2,      // percentage
  dot_y: 38.7,      // percentage  
  box_x: 62.5,      // percentage (auto-calculated end of line)
  box_y: 41.2,      // percentage (auto-calculated end of line)
  isEditing: false  // local UI state only, not saved to DB
}
```

---

## Component Props

```javascript
// ImageAnnotationEditor receives:
{
  imageUrl: string,         // uploaded image URL or base64
  labels: Label[],          // array of label objects
  onLabelsChange: (labels) => void,  // callback when labels change
  mode: "teacher" | "student"        // student mode = no editing
}
```

---

## States Inside Component

```javascript
const [labels, setLabels] = useState([])
const [editingId, setEditingId] = useState(null)   // which label is being typed
const [draggingId, setDraggingId] = useState(null) // which dot is being dragged
```

---

## What NOT to Change
- Do not change any other component
- Do not change routing
- Do not change Supabase logic or db.js
- Do not change StudentPlay.jsx
- Only replace ImageAnnotationEditor.jsx with this new clean version
- The label data structure (dot_x, dot_y, box_x, box_y, correct_name, label_number) must remain the same so Supabase schema does not change

---

## Summary in One Line
Click on image → dot appears → line auto-draws in smart direction → input appears at line end → teacher types name → Enter to confirm. Drag dot to reposition everything together. Double-click text to edit. Hover to delete.
