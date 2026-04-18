# SPEC.md - Mobile-First Sprint Scheduler (PWA)

## 1. Project Overview

**Project Name:** SprintFlow - Mobile Sprint Scheduler

**Type:** Progressive Web App (PWA)

**Core Functionality:** A personal task management app with sprint dependency logic that auto-adjusts schedules based on completion time, ensuring realistic workflows with consistent gaps between tasks.

**Target Users:** Individuals who want to manage daily tasks in a structured sprint format on mobile devices.

## 2. UI/UX Specification

### Layout Structure

- **Single Page Focus:** Mobile-first (9:16 or 19.5:9 aspect ratio)
- **No Desktop Layout:** Optimized exclusively for smartphone screens
- **Viewport:** 100vh max, horizontal scroll for timeline, vertical scroll for categories

### Page Sections

1. **Timeline Page (Home)**
   - Sticky Header: App title, date, history nav button
   - Horizontal Timeline Chart: Blocks representing task duration
   - Current Time Marker: Vertical line indicator
   - Floating Action Button (FAB): Add new task

2. **Add/Edit Task Modal**
   - Overlay dialog for task input
   - Form fields: Title, Category dropdown, Checklist description, Start/End datetime

3. **Task Detail View**
   - Expandable task card with checklist items
   - Action buttons: Edit, Delete, Mark Done

4. **History Page**
   - Archived completed tasks list
   - Statistics section with simple charts

### Visual Design

**Color Palette:**
- Primary: `#6366F1` (Indigo-500)
- Primary Dark: `#4F46E5` (Indigo-600)
- Secondary: `#F59E0B` (Amber-500)
- Background: `#0F172A` (Slate-900)
- Surface: `#1E293B` (Slate-800)
- Surface Light: `#334155` (Slate-700)
- Text Primary: `#F8FAFC` (Slate-50)
- Text Secondary: `#94A3B8` (Slate-400)
- Success: `#22C55E` (Green-500)
- Warning: `#F59E0B` (Amber-500)
- Error: `#EF4444` (Red-500)

**Typography:**
- Font Family: System default (San Francisco on iOS, Roboto on Android)
- Headings: Bold, 18px-24px
- Body: Regular, 14px-16px
- Small: 12px

**Spacing System:**
- Base unit: 4px
- Common spacing: 8px, 12px, 16px, 24px, 32px
- Safe area: Bottom padding for home indicator

**Visual Effects:**
- Border radius: 8px (cards), 12px (modals), 24px (FAB)
- Box shadows: `0 4px 6px -1px rgba(0,0,0,0.3)`
- Transitions: 200ms ease-out for all interactions
- Current time marker: Red vertical line with glow effect

### Components

1. **TimelineBlock**
   - Rounded rectangle showing task duration
   - Color-coded by category
   - States: Not Started (dim), In Progress (highlighted), Done (muted)
   - Touch interaction: Tap to expand details

2. **TaskCard**
   - Title, category badge, time range
   - Checklist preview
   - Action buttons row

3. **AddTaskModal**
   - Slide-up dialog
   - Form inputs with proper touch targets (min 44px)
   - Date/time pickers

4. **FloatingActionButton**
   - Bottom-right position
   - Shadow and hover effect
   - Icon: Plus symbol

5. **HistoryChart**
   - Simple bar chart for daily/weekly stats
   - Pie chart for category distribution

6. **CategoryBadge**
   - Small pill-shaped badge
   - Color-coded per category

7. **CurrentTimeMarker**
   - Vertical red line overlay on timeline
   - Updates every minute

## 3. Functionality Specification

### Core Features

#### A. Task & Sprint Management (CRUD)

- **Create:** Add new task via FAB → Modal form
- **Read:** View tasks in timeline and list views
- **Update:** Edit task details inline or via modal
- **Delete:** Remove task with confirmation

**Task Fields:**
- `title`: string (required)
- `category`: string (dropdown selection)
- `description`: string[] (checklist items)
- `start_plan`: datetime
- `end_plan`: datetime
- `actual_end`: datetime (filled when marked done)
- `gap_with_previous`: integer (minutes, auto-calculated)
- `status`: enum ["Not Started", "In Progress", "Done"]

**Default Categories:**
- Work, Personal, Health, Learning, Shopping, Meeting

#### B. Sprint Dependency Logic (Core)

**Gap Preservation:**
- Default gap: 30 minutes between consecutive tasks
- User-configurable gap setting

**Auto-Shift Algorithm:**
```
When task T is marked DONE at time X:
  1. Set T.actual_end = X
  2. For each subsequent task U in same day:
     a. Calculate new_start = max(U.original_start, X + gap)
     b. Calculate new_end = new_start + U.original_duration
     c. Update U.start_plan and U.end_plan
```

**Trigger:**
- Auto-shift occurs when user clicks "Done" on active task

#### C. Timeline Visualization

- **Horizontal Scroll:** Show full day (00:00 - 23:59)
- **Vertical Scroll:** Group by category
- **Time Scale:** 1 hour = 60px width (zoomable)
- **Current Time:** Red marker line, updates every minute
- **Touch:** Tap task block to view details

#### D. Push Notifications

- **Start Reminder:** Notify at task.start_plan time
- **Implementation:** Service Worker with Push API
- **Permission Request:** On first task creation

#### E. History & Statistics

**Archived Tasks:**
- Filter by date range
- Show completion time vs planned

**Statistics:**
- Tasks completed per day/week
- Average delay (actual_end vs end_plan)
- Simple bar chart (7-day view)
- Category distribution pie chart

### User Interactions

1. **Add Task Flow:**
   - Tap FAB → Modal opens → Fill form → Save → Task appears on timeline

2. **Complete Task Flow:**
   - Tap task → Tap "Done" → Auto-shift subsequent tasks → Notification if next task time changed

3. **View History Flow:**
   - Tap history icon in header → See archived tasks and stats

4. **Edit Task Flow:**
   - Tap task → Tap "Edit" → Modify in modal → Save

### Data Handling

**Local State:** React useState/useReducer for UI state

**Persistence:** MongoDB via API calls

**Offline Support:** Service Worker cache for PWA

### Edge Cases

- Task spans midnight → Split into two blocks
- Gap would push task to next day → Warning notification
- No tasks for today → Empty state with prompt
- Notification permission denied → In-app alerts only

## 4. Technical Specification

### Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Database:** MongoDB with Mongoose
- **Deployment:** Vercel

### Database Schema (Mongoose)

```javascript
const TaskSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: [{ type: String }],
  start_plan: { type: Date, required: true },
  end_plan: { type: Date, required: true },
  actual_end: { type: Date },
  gap_with_previous: { type: Number, default: 30 },
  status: { 
    type: String, 
    enum: ['Not Started', 'In Progress', 'Done'],
    default: 'Not Started'
  }
}, { timestamps: true });
```

### API Routes

- `GET /api/tasks` - Fetch all tasks (with date filter)
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task
- `POST /api/tasks/[id]/complete` - Mark done + trigger auto-shift

### PWA Configuration

- `manifest.json`: App name, icons, theme_color
- `service-worker.js`: Cache strategies, push handling
- Icons: 192x192, 512x512

## 5. Acceptance Criteria

### Must Have

- [ ] Can create task with title, category, description checklist, start/end time
- [ ] Timeline displays tasks as horizontal blocks grouped by category
- [ ] Marking task "Done" auto-shifts subsequent tasks by gap
- [ ] Current time marker visible on timeline
- [ ] Can view history of completed tasks
- [ ] Statistics show tasks completed per day
- [ ] PWA installable on mobile home screen
- [ ] Works offline after initial load
- [ ] Mobile-first responsive (no desktop layout needed)

### Should Have

- [ ] Push notifications for task start time
- [ ] Edit and delete task functionality
- [ ] Category filtering on timeline

### Nice to Have

- [ ] Widget for Android home screen
- [ ] Dark/light mode toggle
- [ ] Export data to CSV