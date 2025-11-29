1. Overview
1.1 Problem Statement

Knowledge workers, students, and everyday users frequently receive physical documents (forms, letters, contracts, printouts) that they need to save, share, or edit later. Existing “scanner” apps let users scan documents into PDFs, but:

The process of capturing over multiple sessions and then reassembling the document is clunky.

Many apps focus on one-shot scan → PDF, not on gradually building and curating a document from scattered photos and screenshots.

Users often end up with a mess of photos in the camera roll and no easy way to:

Group them into a single document.

Clean them up (crop, straighten, enhance).

Export a version that looks close to the original.

We need a simple, reliable way to:

Capture photos of document pages (and screenshots) with a phone.

Later attach or import those images into a “document” in the app.

Clean, reorder, and export as a PDF or similar format that looks like the original.

1.2 Product Vision

ReDoc is a mobile-first app that turns scattered photos/screenshots of documents into a clean, high-quality digital document. It focuses on:

Capture anytime: Take photos now, organize later.

Rebuild with confidence: Assemble pages, reorder, crop, and enhance with minimal friction.

Faithful visual reproduction: Output a PDF that looks almost like the original physical document.

2. Goals & Non-Goals
2.1 Goals

Allow users to capture pages of a document using a phone camera with minimal friction.

Allow users to later attach existing photos/screenshots from their gallery to a document.

Provide tools to recreate a visually clean document:

Auto-detect page edges and correct perspective.

Enhance contrast/readability.

Reorder pages easily.

Export the assembled document as:

PDF (primary).

Optional: images (JPG/PNG) per page.

Support offline-first usage for capture and assembly. Cloud sync is optional and additive.

Make the app intuitive enough that a new user can create their first document within 2 minutes.

2.2 Non-Goals (for MVP)

Full layout-aware Word/Google Docs reconstruction (e.g., editable .docx) is out of scope for MVP.

Collaboration features (real-time co-editing, comments) are out of scope.

Advanced enterprise features (bulk OCR exports, document classification, e-signatures) are out of scope for MVP.

Desktop native clients are out of scope for MVP (may have a minimal web viewer later).

3. Target Users & Personas
3.1 Primary Personas

Student Sam

Uses phone to capture lecture notes, handouts, library documents.

Pain: Ends up with random photos; wants a combined “PDF-like handout.”

Office Worker Olivia

Occasionally needs to scan multi-page contracts, receipts, or HR forms.

Pain: Needs clean, shareable PDFs; wants to capture some pages now, some later.

Home User Hari

Captures utility bills, medical records, school notices.

Pain: Wants everything in one place and easy to email or upload.

4. Use Cases & User Stories
4.1 Core Use Cases

Capture a new document in one session

As a user, I can open the app, choose “New Document,” and capture multiple pages using the camera, then export as a PDF.

Build a document over time

As a user, I can start a document today with 3 pages, and next week add more photos/screenshots to it from my gallery.

Import from Camera Roll

As a user, I can import existing photos/screenshots from my gallery and group them into a single document.

Reorder and edit pages

As a user, I can reorder pages, crop, rotate, and delete pages before exporting.

Enhance page readability

As a user, I can apply automatic enhancements (e.g., “Document mode”) to make text clearer and background cleaner.

Export & share

As a user, I can export my document as a PDF and share via email/messaging apps/cloud drives.

4.2 Secondary Use Cases (Nice-to-have / Future)

Apply OCR to enable text search within the document.

Tag documents (e.g., “Taxes 2025,” “Medical,” “School”).

Smart grouping suggestions: app suggests grouping photos taken within a certain time/location into a document.

5. User Flows (High-Level)
5.1 Flow A: Create & Export Document (Single Session)

User opens app → taps “New Document.”

Camera opens in “Document Capture” mode:

Live edge detection.

Capture button.

User captures Page 1 → sees preview with auto-crop & enhancement.

Can accept, recapture, or adjust crop.

User taps “Add Page” to capture more pages.

After final page, user taps “Finish.”

User lands on Document Editor:

Pages shown as thumbnails.

Can reorder, delete, adjust page settings.

User taps “Export” → selects “PDF” → chooses file name → Save/Share.

5.2 Flow B: Build Document Over Time (Attach Later)

User opens app → taps existing document (e.g., “Lease Agreement”).

User taps “Add Pages” → chooses:

“Capture with Camera” or

“Import from Gallery.”

User selects multiple images/screenshots from gallery.

App generates a page for each selected image with auto-crop suggestions (if document-like).

User reviews, reorders, and saves.

User exports updated document as PDF.

5.3 Flow C: Create from Gallery Only

User opens app → taps “Create from Photos.”

System photo picker UI opens; user selects multiple photos/screenshots.

App creates a new document with those pages.

User edits & exports.

6. Functional Requirements

Use IDs like FR-1, FR-2 for easy tracking.

6.1 Document Management

FR-1: Users can create a new document from the home screen.

FR-2: Users can view a list of existing documents, sorted by last modified date.

FR-3: Users can rename, duplicate, and delete documents.

FR-4: Users can see document metadata: page count, last modified time, file size (post-export).

6.2 Capture (Camera)

FR-5: The app must provide a document-optimized camera view:

Edge detection overlay for rectangular documents.

Auto-focus and exposure adjustment.

FR-6: The app must support manual capture (user taps shutter).

FR-7 (Nice-to-have): Support auto-capture when the document is stable & detected clearly.

FR-8: After capture, the user should see a preview with:

Auto-cropped page.

Options: “Enhance,” “Rotate,” “Crop,” “Retake.”

FR-9: The user can capture multiple pages in a single “capture session.”

6.3 Import from Gallery

FR-10: Users can select one or more images from their device gallery to create a new document.

FR-11: Users can select one or more images from gallery to add to an existing document.

FR-12: For gallery imports, the app attempts to detect document edges and offers auto-crop.

6.4 Page Editing

FR-13: Users can reorder pages via drag-and-drop in a thumbnail view.

FR-14: Users can delete a page from a document.

FR-15: Users can rotate a page in 90-degree increments.

FR-16: Users can re-crop a page manually.

FR-17: Users can apply visual filters:

“Original”

“Document (B&W high contrast)”

“Photo (color enhanced)”

FR-18: Filters can be applied per page or to all pages in a document.

6.5 Export

FR-19: Users can export the entire document as a single PDF.

FR-20: Users can export selected pages only as a PDF (nice-to-have).

FR-21: Users can choose export resolution: Standard, High (for larger file size).

FR-22: The export flow must support:

“Save locally” (to device’s Files or equivalent).

“Share” (via OS share sheet: email, messaging, drive apps).

FR-23: Exported documents must preserve page order and applied filters.

6.6 Search & Organization (MVP Lite)

FR-24: Users can search for documents by name.

FR-25: Users can mark documents as “Starred” or “Favorite” and filter by favorites.

6.7 Optional (Post-MVP) — OCR & Text Search

FR-26 (Post-MVP): Users can enable OCR on a document to make text searchable within the app.

FR-27 (Post-MVP): Users can search within a document for a specific keyword and jump between matches.

7. Non-Functional Requirements
7.1 Performance

NFR-1: Creating and saving a document with up to 20 pages should complete within 5 seconds on mid-tier devices.

NFR-2: Exporting a 20-page document as a PDF (Standard resolution) should complete within 10 seconds on mid-tier devices.

NFR-3: App startup time should be ≤ 3 seconds on mid-tier devices.

7.2 Reliability

NFR-4: No data loss during document editing in offline mode; changes should be saved locally immediately.

NFR-5: If app crashes, upon reopening, user should see a “Recovered Document” state for in-progress work.

7.3 Security & Privacy

NFR-6: All processing (capture, enhancement, export) should be performed on-device for MVP (no uploading to external servers by default).

NFR-7: If cloud sync is introduced, it must be opt-in and clearly disclosed.

NFR-8: The app must request only necessary permissions (camera, storage/photos) and explain why.

7.4 Compatibility

NFR-9: Support iOS and Android:

iOS: [Define minimum version, e.g., iOS 16+].

Android: [Define minimum API level, e.g., Android 10+].

NFR-10: App should support both portrait and landscape document capture, but UI is optimized for portrait.

7.5 Accessibility

NFR-11: Support system font scaling.

NFR-12: Provide high-contrast icons and adequate tap targets (min 44x44 pt).

NFR-13: Basic VoiceOver/TalkBack support for key flows (document list, capture, export).

8. Data Model (Conceptual)
8.1 Entities

User (if we add accounts/cloud later)

user_id

email (optional)

settings (default filter, theme, etc.)

Document

document_id

title

created_at

updated_at

page_count

tags (future)

is_favorite

storage_location (local, local+cloud)

Page

page_id

document_id

order_index

original_image_uri

processed_image_uri

filter_type (Original/Document/Photo)

rotation (0/90/180/270)

crop_coordinates

Export Metadata

export_id

document_id

export_type (PDF)

resolution (Standard/High)

exported_at

file_uri

9. Metrics & Success Criteria
9.1 Core Metrics

Activation

% of new users who create at least 1 document within 24 hours of install.

Engagement

Average documents created per active user per month (DAU/WAU/MAU).

Average pages per document.

Completion

% of created documents that are exported at least once.

Retention

Day 7, Day 30 retention.

9.2 Experience Metrics

Average time to create & export first document.

% of sessions that complete without errors/crashes.

(Later) Qualitative NPS or satisfaction surveys.

10. Dependencies & Tech Considerations
10.1 Dependencies

On-device image processing libraries:

Edge detection, perspective correction.

Filters (B&W doc mode, contrast enhancement).

OS-level APIs:

Camera access.

Photo gallery access.

File export & share sheets.

10.2 Design Considerations

Camera UI must feel responsive; frame rate & focus are critical.

Page thumbnails should be cached at lower resolution for smooth scrolling.

Handle large images (e.g., high-res photos) with downsampling to avoid memory issues.

11. Risks & Mitigations

Risk: Poor edge detection & auto-crop results in low-quality scans.

Mitigation: Provide easy manual crop controls; allow users to preview and adjust before saving.

Risk: Performance issues on low-end devices.

Mitigation: Allow choosing image quality; use efficient processing libraries; aggressive downsampling for previews.

Risk: Users confused between “camera capture” and “gallery import.”

Mitigation: Clear entry points: “New Scan” vs. “Create from Photos” and “Add Pages” with dual options.

Risk: Privacy concerns about document storage and potential cloud processing.

Mitigation: On-device processing only for MVP; very clear privacy messaging; no silent uploads.

12. Release Plan & Phasing
Phase 1 – MVP (3–4 months)

Platforms: iOS + Android.

Features:

Document list (create, rename, delete, favorite).

Capture with camera (edge detection, manual crop, basic filters).

Import from gallery.

Page management (reorder, rotate, delete).

PDF export + share sheet.

Basic search (by name).

Phase 2 – Enhancements (3+ months)

Auto-capture.

Smart suggestions to group photos into docs (time-based clustering).

Tags and basic folder/grouping.

Improved filters & batch apply.

Crash recovery & more robust local backup.

Phase 3 – Advanced (Post-validation)

OCR & in-document search.

Optional cloud backup & sync across devices.

Basic web viewer.