# ZOROmp3 - Offline Music Player PWA

![ZOROmp3](https://img.shields.io/badge/Sprint-1-purple)
![Status](https://img.shields.io/badge/Status-Active-success)

## 🎵 Overview

ZOROmp3 is an offline-first, high-performance Progressive Web App for managing and playing your music collection entirely in the browser. Built with React, TypeScript, and IndexedDB, it provides a modern music player experience with adaptive lighting visualizer (coming in Sprint 2).

### Sprint 1 Features ✅

- **Multi-file upload** with drag-and-drop support
- **SHA-256 deduplication** using Web Workers (no blocking)
- **IndexedDB storage** via Dexie.js (songs + blobs separately)
- **Metadata extraction** using music-metadata-browser (ID3 tags, cover art)
- **Virtualized library** with @tanstack/react-virtual (handles 10k+ songs)
- **Mock seeding** for performance testing
- **PWA-ready** with vite-plugin-pwa

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm/pnpm/yarn

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd zoro_mp3_web

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/
│   ├── FileUpload.tsx      # Drag-drop + file selection
│   ├── LibraryList.tsx     # Virtualized song list
│   ├── SongRow.tsx         # Individual song item
│   └── ui/                 # shadcn/ui components
├── services/
│   ├── dexieService.ts     # IndexedDB operations
│   └── hashWorker.ts       # SHA-256 worker wrapper
├── workers/
│   └── shaWorker.ts        # Web Worker for hashing
├── hooks/
│   └── useSongs.ts         # Songs data hook
├── state/
│   └── store.ts            # Zustand global state
├── types/
│   └── song.ts             # TypeScript interfaces
└── pages/
    └── Index.tsx           # Main page
```

## 🛠️ Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **Dexie.js** - IndexedDB wrapper
- **music-metadata-browser** - Audio metadata parsing
- **@tanstack/react-virtual** - List virtualization
- **Zustand** - State management
- **vite-plugin-pwa** - PWA support

## 📊 Architecture Decisions

### Dexie.js for IndexedDB
Provides typed tables and efficient queries. Separating `songs` (metadata) and `blobs` (audio files) tables prevents encoding overhead and allows easy blob URL management.

### SHA-256 in Web Worker
Hashing large files can block the main thread. Using `crypto.subtle.digest` in a worker keeps UI responsive during batch imports.

### Virtualization
`@tanstack/react-virtual` renders only visible rows, keeping DOM lightweight even with 10k+ songs.

### Separate Blob Storage
Audio files stored as Blobs in dedicated table. Metadata stays lightweight for fast queries, blobs loaded on-demand.

## 🧪 Testing

### Development Tools

```bash
# Seed 10,000 mock songs (performance testing)
# Click "Seed 10k" button in the UI

# Clear IndexedDB
# Open DevTools → Application → IndexedDB → zoro_mp3_db → Delete
```

### Future Testing (Sprint 2+)

- Unit tests with Jest + Testing Library
- E2E tests with Playwright
- CI/CD with GitHub Actions

## 📝 Sprint 1 Acceptance Criteria

✅ Multi-file upload with drag-drop
✅ SHA-256 deduplication before storage
✅ Metadata extraction (title, artist, album, duration, cover art)
✅ Separate blob storage
✅ Virtualized library list
✅ Seed method for 10k songs
✅ PWA configuration
✅ TypeScript strict mode

## 🗺️ Roadmap

### Sprint 2 (Next)
- [ ] Audio playback engine (AudioContext + AudioWorklet)
- [ ] Media Session API integration
- [ ] Move metadata parsing to worker
- [ ] Replace polling with Dexie liveQuery
- [ ] Playback controls & queue management

### Sprint 3
- [ ] Adaptive lighting visualizer
- [ ] Playlist management
- [ ] Search & filters
- [ ] Storage quota UI

### Sprint 4
- [ ] Progressive enhancement (File System Access API)
- [ ] Keyboard shortcuts
- [ ] Lyrics support
- [ ] Export/import library

## 🔧 Performance Notes

- **Virtualization**: Only ~20 rows rendered at a time, regardless of library size
- **Worker hashing**: Non-blocking SHA-256 computation
- **Lazy cover art**: Images loaded only for visible rows
- **IndexedDB**: Efficient blob storage without base64 encoding
- **PWA caching**: Service worker caches app shell for offline use

## 📄 License

MIT

## 🤝 Contributing

Sprint-based development. PRs should be feature-focused and include:
- Code changes
- Type safety
- Performance considerations
- Documentation updates

---

**Current Sprint**: Sprint 1 ✅  
**Next Sprint**: Sprint 2 - Audio Engine  
**Status**: Development Active
