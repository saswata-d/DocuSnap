# ReDoc - Document Scanning App

## Overview
ReDoc is a mobile-first document scanning application built with React Native and Expo. It allows users to capture photos of physical documents using their phone camera and later assemble them into organized digital documents that can be shared or exported.

## Current State
**Phase:** MVP Frontend Prototype (Complete)

The app includes:
- Document list with search and favorites filtering
- Camera capture with real-time viewfinder and flash controls
- Photo gallery import for adding existing images
- Document editor with page management (reorder, rotate, delete)
- Page editor with rotation and filter options (Original, Document, Photo)
- Settings screen with app preferences
- Full in-memory state management for documents

## Project Architecture

### Navigation Structure
Stack-only navigation with a floating action button (FAB):
1. **DocumentList** (Home) - View all documents, search, filter by favorites
2. **CameraCapture** - Full-screen camera modal for scanning pages
3. **DocumentEditor** - Manage pages within a document
4. **PageEditor** - Edit individual page (rotate, filter)
5. **Settings** - App preferences and about info

### Key Directories
```
/
├── App.tsx                    # Root component with providers
├── context/
│   └── DocumentContext.tsx    # In-memory document state management
├── navigation/
│   └── RootStackNavigator.tsx # Main navigation stack
├── screens/
│   ├── DocumentListScreen.tsx # Home screen with document grid
│   ├── CameraCaptureScreen.tsx# Camera for scanning pages
│   ├── DocumentEditorScreen.tsx# Page management
│   ├── PageEditorScreen.tsx   # Page editing (rotate, filter)
│   └── SettingsScreen.tsx     # App preferences
├── components/
│   ├── FAB.tsx               # Floating action button
│   ├── SearchBar.tsx         # Search input component
│   ├── FilterChips.tsx       # Filter toggle chips
│   ├── DocumentCard.tsx      # Document preview card
│   ├── PageThumbnail.tsx     # Page preview in editor
│   ├── ActionSheet.tsx       # Bottom action sheet
│   └── EmptyState.tsx        # Empty state placeholder
└── constants/
    └── theme.ts              # Design tokens (colors, spacing, typography)
```

### Design System
Based on iOS 26 Liquid Glass design principles:
- **Primary Color:** #2563EB (Blue-600)
- **Typography:** System fonts with defined scale
- **Spacing:** 8pt grid system
- **Border Radius:** Consistent rounded corners
- **Animations:** Spring-based interactions

## Recent Changes
- November 2024: Initial MVP prototype created
- Implemented document list with grid layout and favorites
- Added camera capture screen with permission handling
- Built document editor with page thumbnails
- Created page editor with rotation and filter controls
- Implemented settings screen with preferences

## Development Notes

### Native Permissions Required
- Camera: For document scanning
- Photo Library: For importing existing photos

### Key Features
1. **Document Management:** Create, rename, duplicate, delete, and favorite documents
2. **Capture:** Real-time camera with flash controls and edge detection overlay
3. **Import:** Select multiple photos from gallery to create/add to documents
4. **Page Editing:** Rotate 90°, apply filters (Original/Document/Photo)
5. **Export:** Share documents via system share sheet

### Testing
- Web version available for quick testing (some features limited)
- Full functionality available via Expo Go on iOS/Android devices
- Scan the Expo QR code to test on a physical device

## Commands
- `npm run dev` - Start Expo development server
