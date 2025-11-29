# ReDoc

A mobile document scanner built with React Native and Expo. Capture pages over
multiple sittings, then assemble, reorder and clean them up into a single document
when you are ready.

<p align="center">
  <img src="attached_assets/generated_images/redoc_app_icon.png" width="140" alt="ReDoc icon">
</p>

## Why

Most scanner apps are built around a one-shot flow: scan, export a PDF, done. That
breaks down when a document arrives in pieces — a few pages today, a few tomorrow,
a screenshot someone sent you in between. ReDoc treats a document as something you
build up gradually rather than capture in one go.

The full product spec is in [docs/PRD.md](docs/PRD.md).

## Features

- **Document list** with search and a favourites filter
- **Camera capture** — full-screen viewfinder with flash control
- **Gallery import** for photos and screenshots you already have
- **Document editor** — reorder, rotate and delete pages within a document
- **Page editor** — per-page rotation and filters (Original, Document, Photo)
- **Settings** screen for app preferences

## Tech stack

**Framework** — React Native with Expo, TypeScript
**Navigation** — Stack navigation with a floating action button
**State** — React context, in-memory document store

## Getting started

Requires Node.js 18+ and the [Expo Go](https://expo.dev/go) app (or a simulator).

```bash
npm install
npm start            # then scan the QR code with Expo Go
```

Platform-specific launches:

```bash
npm run ios          # iOS simulator
npm run android      # Android emulator
npm run web          # browser
```

### Other commands

| Command | What it does |
|---|---|
| `npm run lint` | Expo lint |
| `npm run format` | Prettier write |
| `npm run check:format` | Prettier check |

## Project structure

```
screens/           DocumentList, CameraCapture, DocumentEditor, PageEditor, Settings
components/        Reusable UI
navigation/        Stack navigator and FAB
context/           Document state
hooks/             Custom hooks
docs/PRD.md        Product requirements
```

## Status

MVP frontend prototype. The UI and page-management flows are complete; documents are
held in memory, so persistence, OCR and PDF export are not implemented yet.

## License

MIT — see [LICENSE](LICENSE).
