# ReDoc Design Guidelines

## Architecture Decisions

### Authentication
**No authentication required for MVP** - ReDoc is a local-first, single-user document scanning utility. Data is stored on-device using AsyncStorage.

**Settings Screen Requirements:**
- User-customizable avatar (1 preset: simple document icon avatar)
- Display name field (optional, defaults to "User")
- App preferences:
  - Default filter mode (Original/Document/Photo)
  - Default export resolution (Standard/High)
  - Auto-enhance toggle
  - Theme preference (Light/Dark/System)

### Navigation Structure

**Stack-Only Navigation with Floating Action Button**

The app uses a single navigation stack with a prominent FAB for the core "Create Document" action:

**Primary Stack:**
1. **Document List** (Home) - Root screen
2. **Camera Capture** - Modal, full-screen
3. **Document Editor** - Pushed onto stack
4. **Page Editor** - Modal
5. **Settings** - Pushed onto stack

**Information Architecture:**
- Home screen displays all documents in a scrollable list/grid
- FAB on home screen triggers "New Document" action sheet with options:
  - "Scan with Camera"
  - "Import from Photos"
- No tab bar (single-purpose app focused on document workflow)
- Settings accessible via header button on Document List screen

---

## Screen Specifications

### 1. Document List (Home Screen)

**Purpose:** View, search, and manage all saved documents. Primary entry point to the app.

**Header:**
- Type: Custom, transparent background
- Left: Empty
- Title: "ReDoc" (centered, bold)
- Right: Settings icon button

**Layout:**
- **Root View:** ScrollView
- **Top Safe Area Inset:** `insets.top + Spacing.xl`
- **Bottom Safe Area Inset:** `insets.bottom + Spacing.xl + 56` (accounts for FAB)

**Components:**
- Search bar (sticky below header, rounded, with search icon and clear button)
- Filter chips row: "All", "Favorites" (horizontal scroll, below search)
- Document card list/grid:
  - Each card shows: thumbnail preview (first page), title, page count, last modified date
  - Tap to open Document Editor
  - Long-press for context menu (Rename, Duplicate, Star, Delete)
- Empty state (when no documents): Illustration + "Tap + to create your first document"
- **Floating Action Button (FAB):**
  - Position: Bottom-right, 16pt from edges
  - Size: 56x56pt
  - Icon: Plus/Camera icon
  - Color: Primary brand color
  - Shadow: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2`
  - Action: Opens action sheet with "Scan with Camera" and "Import from Photos"

---

### 2. Camera Capture Screen

**Purpose:** Capture document pages using device camera with real-time edge detection overlay.

**Header:**
- Type: None (full-screen camera view)
- Overlay UI only

**Layout:**
- **Root View:** Full-screen camera view (non-scrollable)
- **Safe Area:** Custom overlay positioning

**Components:**
- Camera viewfinder (full-screen)
- Edge detection overlay (animated green outline when document detected)
- Top overlay bar (dark gradient):
  - Left: Close/Cancel button (X icon)
  - Right: Flash toggle, Grid toggle icons
- Bottom control bar (dark gradient):
  - Center: Large circular shutter button (80x80pt)
  - Left side (if pages captured): Page counter chip (e.g., "3 pages")
  - Right side (if pages captured): "Done" text button
- Capture feedback: Brief white flash + haptic on shutter press
- Post-capture preview modal (slides up):
  - Shows captured page with auto-crop preview
  - Buttons: "Retake", "Use Photo"
  - Auto-enhance toggle

---

### 3. Document Editor Screen

**Purpose:** Manage pages within a document - reorder, delete, adjust, and export.

**Header:**
- Type: Default navigation header (non-transparent)
- Left: Back button with chevron
- Title: Document name (tappable to rename)
- Right: "Export" button (primary action)

**Layout:**
- **Root View:** ScrollView
- **Top Safe Area Inset:** `Spacing.xl` (header is opaque)
- **Bottom Safe Area Inset:** `insets.bottom + Spacing.xl`

**Components:**
- Document metadata bar: Page count, last modified
- Action bar (horizontal scroll):
  - "Add Pages" button (with + icon)
  - "Select" mode toggle
- Page thumbnail grid (2 columns):
  - Each thumbnail shows page preview with page number overlay
  - Drag handle for reordering (when in edit mode)
  - Tap to open Page Editor
  - Long-press for quick actions (Delete, Rotate, Move)
- Empty state (no pages): "Add pages to get started"
- Batch actions bar (appears in select mode, sticky bottom):
  - "Delete Selected", "Apply Filter", "Rotate", "Cancel"

---

### 4. Page Editor Screen

**Purpose:** Fine-tune individual page - crop, rotate, apply filters.

**Presentation:** Modal (slides up from bottom)

**Header:**
- Type: Custom modal header
- Left: "Cancel" button
- Title: "Edit Page"
- Right: "Done" button (primary)

**Layout:**
- **Root View:** Non-scrollable container
- **Top Safe Area Inset:** `insets.top + Spacing.xl`
- **Bottom Safe Area Inset:** `insets.bottom + Spacing.xl`

**Components:**
- Image preview area (center, zoomable/pannable):
  - Shows page with crop handles (4 corners)
  - Perspective grid overlay when adjusting
- Bottom toolbar (horizontal):
  - "Crop" button (adjusts corner handles)
  - "Rotate" button (90° increments)
  - "Filter" button (opens filter picker)
  - "Reset" button
- Filter picker (slides up when "Filter" tapped):
  - Horizontal scroll of filter options with previews
  - Options: "Original", "Document", "Photo"

---

### 5. Settings Screen

**Purpose:** Configure app preferences and user profile.

**Header:**
- Type: Default navigation header
- Left: Back button
- Title: "Settings"
- Right: Empty

**Layout:**
- **Root View:** ScrollView (grouped list style)
- **Top Safe Area Inset:** `Spacing.xl`
- **Bottom Safe Area Inset:** `insets.bottom + Spacing.xl`

**Components:**
- Profile section:
  - Avatar (tappable, 80x80pt)
  - Display name field (editable)
- Preferences section (grouped list):
  - "Default Filter" (disclosure indicator)
  - "Default Resolution" (disclosure indicator)
  - "Auto-Enhance" (toggle switch)
- Appearance section:
  - "Theme" (disclosure indicator to: Light/Dark/System)
- About section:
  - "Version" (read-only)
  - "Privacy Policy" (external link)
  - "Help & Support" (external link)

---

## Design System

### Color Palette

**Primary Brand Color:** `#2563EB` (Blue-600) - Trust, professionalism
- Light variant: `#60A5FA` (Blue-400)
- Dark variant: `#1E40AF` (Blue-700)

**Neutral Grays:**
- Background: `#FFFFFF` (Light), `#111827` (Dark)
- Surface: `#F9FAFB` (Light), `#1F2937` (Dark)
- Border: `#E5E7EB` (Light), `#374151` (Dark)
- Text Primary: `#111827` (Light), `#F9FAFB` (Dark)
- Text Secondary: `#6B7280` (Light), `#9CA3AF` (Dark)

**Semantic Colors:**
- Success: `#10B981` (Green-500) - Document detected, successful export
- Error: `#EF4444` (Red-500) - Delete confirmation, errors
- Warning: `#F59E0B` (Amber-500) - Storage warnings

### Typography

**Font Family:** System default (SF Pro on iOS, Roboto on Android)

**Type Scale:**
- Title Large: 28pt, Bold
- Title Medium: 22pt, Semibold
- Title Small: 18pt, Semibold
- Body Large: 16pt, Regular
- Body Medium: 14pt, Regular
- Caption: 12pt, Regular
- Button: 16pt, Semibold

### Spacing

Use 8pt grid system:
- `Spacing.xs`: 4pt
- `Spacing.sm`: 8pt
- `Spacing.md`: 16pt
- `Spacing.lg`: 24pt
- `Spacing.xl`: 32pt
- `Spacing.xxl`: 48pt

### Component Specifications

**Document Card:**
- Size: Grid (2 columns), 8pt gap
- Thumbnail aspect ratio: 1:1.414 (A4 proportions)
- Border radius: 12pt
- Background: Surface color
- Border: 1pt, Border color
- Padding: 12pt
- Shadow: None (flat design)
- Press feedback: Scale down to 0.97, reduce opacity to 0.7

**Action Buttons:**
- Height: 48pt minimum
- Border radius: 12pt
- Padding: Horizontal 24pt
- Press feedback: Reduce opacity to 0.7
- Primary: Filled with primary color, white text
- Secondary: Bordered (1pt), primary color text

**FAB (Floating Action Button):**
- Size: 56x56pt circle
- Icon size: 24x24pt
- Shadow: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2`
- Press feedback: Scale to 0.93, increase shadow slightly

**Search Bar:**
- Height: 40pt
- Border radius: 20pt (pill-shaped)
- Background: Surface color
- Icon: 20x20pt, secondary text color
- Padding: 12pt horizontal

**Camera Shutter Button:**
- Size: 80x80pt
- Outer ring: 4pt stroke, white
- Inner circle: 68x68pt, white with 0.9 opacity
- Press feedback: Scale to 0.9, brief white flash

### Icons

Use Feather icons from `@expo/vector-icons` for all UI elements:
- Plus, Camera, Search, Star, Settings, MoreVertical, Edit3, RotateCw, Crop, Filter, Trash2, Check, X

### Required Assets

**Core Assets (Critical):**
1. **Document Edge Detection Overlay:** Animated corner markers (green when detected, white default) - SVG paths or animated components
2. **Empty State Illustration:** Simple line art of document with camera icon - 200x200pt
3. **Default Avatar (Profile):** Simple document/file icon in circular frame - 80x80pt, matches brand color

**No other custom assets required** - Rely on system icons and captured document thumbnails for visual content.

### Accessibility

- All tap targets minimum 44x44pt
- Color contrast ratio 4.5:1 for text, 3:1 for UI components
- Support Dynamic Type (iOS) and font scaling (Android)
- VoiceOver/TalkBack labels for all interactive elements
- Focus indicators for keyboard navigation
- Haptic feedback for critical actions (capture, delete)