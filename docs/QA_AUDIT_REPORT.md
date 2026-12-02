# QA AUDIT & BUG FIXING REPORT — MOONLIGHTBAE

**Project:** MOONLIGHTBAE (Retro Y2K Webcore & Windows 2000/XP Photobooth Web Application)  
**Audit Date:** 2026-12-02  
**Workspace:** `c:\laragon\www\moonlightbae`

---

## 1. Project Overview

**MOONLIGHTBAE** is a React + Vite + TypeScript + Tailwind CSS photobooth application designed with a **Y2K Internet Webcore & Windows 2000/XP** aesthetic. It provides:
- **Solo Photobooth Studio** (`/studio`) with 3 sequential stages (`01. Photos`, `02. Style Strip`, `03. Save Creation`), live camera capture, multi-file image upload, crop/zoom/pan/rotate, 8 strip templates (`600×1800 px` for 4 shots, `600×1500 px` for 3 shots), 11 HTML5 Canvas film filters, 6 paper tones, 7 studio backdrops, stickers, Side Buddy mascots, photo adjustments (brightness, contrast, saturation, warmth), custom text layers, and PNG/GIF/Video export.
- **LDR Sync Mode** (`/ldr` and `/ldr/:roomCode`) powered by Supabase Database, Supabase Realtime (Broadcast, Presence, Postgres Changes), and Supabase Storage (`ldr-photos`) for synchronized dual-camera photobooth sessions.
- **Creator Profile Footer** linking Rizqi Yumna Shafwan's portfolio (`https://portoyumna.kazajawarajamur.id/`), LinkedIn, Instagram (`https://www.instagram.com/yumnashaf_/`), and email.

---

## 2. Pages Inspected

- `/` — [LandingPage.tsx](file:///c:/laragon/www/moonlightbae/src/pages/LandingPage.tsx) ([HeroSection.tsx](file:///c:/laragon/www/moonlightbae/src/components/landing/HeroSection.tsx), [FeatureSection.tsx](file:///c:/laragon/www/moonlightbae/src/components/landing/FeatureSection.tsx), [Navbar.tsx](file:///c:/laragon/www/moonlightbae/src/components/layout/Navbar.tsx), [Footer.tsx](file:///c:/laragon/www/moonlightbae/src/components/layout/Footer.tsx))
- `/studio` — [StudioPage.tsx](file:///c:/laragon/www/moonlightbae/src/pages/StudioPage.tsx) ([PhotoboothStudio.tsx](file:///c:/laragon/www/moonlightbae/src/components/studio/PhotoboothStudio.tsx) across Steps 01, 02, and 03)
- `/ldr` and `/ldr/:roomCode` — [LDRPage.tsx](file:///c:/laragon/www/moonlightbae/src/pages/LDRPage.tsx) ([LDRRoom.tsx](file:///c:/laragon/www/moonlightbae/src/components/ldr/LDRRoom.tsx), [WaitingRoom.tsx](file:///c:/laragon/www/moonlightbae/src/components/ldr/WaitingRoom.tsx), [LDRCamera.tsx](file:///c:/laragon/www/moonlightbae/src/components/ldr/LDRCamera.tsx), [ReadyStatus.tsx](file:///c:/laragon/www/moonlightbae/src/components/ldr/ReadyStatus.tsx))
- Fallback `*` route in [App.tsx](file:///c:/laragon/www/moonlightbae/src/App.tsx)

---

## 3. Features Audited & Tested

1. **Build, TypeScript & ESLint**: Full `eslint .`, `tsc -b`, `vite build`, and `vitest run` verification.
2. **Routing & State Persistence**: Direct route access (`/`, `/studio`, `/ldr`, `/ldr/ABC123`), unknown route redirect (`*` -> `/`), and Zustand session persistence across Steps 01–03 and template/shot switches.
3. **Camera Lifecycle (Mocked `MediaDevices`)**: Permission grant, explicit `stopCamera()` reset, denied/NotAllowedError handling, and unmount track cleanup.
4. **Photo Upload & Validation**: MIME & extension validation (`.jpg`, `.jpeg`, `.png`, `.webp`, empty-MIME drag-and-drop fallback, 15 MB limit), single & multi-file upload batch preview.
5. **Strip Layout & Crop Math**: `600×1800` (4 shots) and `600×1500` (3 shots) slot geometry, non-distorted `object-fit: cover` crop/zoom/pan/rotation calculations, text overflow bounds.
6. **GIF Encoding**: `gifenc` generation verified with `GIF89a` header bytes on mocked 2D Canvas.
7. **Visual & Responsive Audit**: Inspected user browser screenshots of `localhost:5173`, verified compiled Tailwind CSS utility rules in `dist/assets/*.css`, audited mobile `320px`–`430px` and desktop `1280px`–`1920px` layout classes.

---

## 4. Bugs Found, Severity, Root Cause & Fixes

| ID | Severity | Description & Root Cause | Fix Applied |
|---|---|---|---|
| **BUG-01** | **HIGH** | **`stopCamera()` left `permission` as `'granted'` & `startCamera()` could leak late tracks on unmount.** `useCamera.ts` stopped `MediaStreamTrack`s without resetting `permission` back to `'idle'`, leaving the UI stuck on `REC ● LIVE` with a blank video element. Also awaiting `getUserMedia` during route unmount did not stop the resolved stream. | Reset `permission` to `'idle'` in `stopCamera()`, and added `mountedRef` + `requestSeqRef` guards in `useCamera.ts` so late-resolving or superseded streams immediately stop all tracks. |
| **BUG-02** | **HIGH** | **LDR Realtime channel resubscribed on Mirror/Sound toggles & skipped route param changes.** `useLDRRoom.ts` included `mirrored`/`soundEnabled` indirectly in `runSyncedCountdown`, causing unnecessary channel teardown/rejoin. Also `initialRoomCode` `useEffect` returned early if any prior `room` existed, and countdown `setInterval` lacked a single-shot lock. | Read `mirrored` and `soundEnabled` via `useSessionStore.getState()` inside callbacks, added `capturedTargetRef` lock to prevent duplicate shot uploads, and handled `initialRoomCode` changes cleanly. |
| **BUG-03** | **HIGH** | **Tailwind v3 dev HMR cache & dark album mockup strip contrast.** Running `vite` dev server before `tailwind.config.js` color updates caused custom utilities (`bg-babypink`, `bg-cotton`, `bg-skyblue`, etc.) to fall back to transparent on the running dev session, making the hero mockup strip text unreadable against the dark checkerboard. | Added CSS-variable-backed classes (`.y2k-title-*`, `.y2k-surface-*`, `.y2k-strip-card`, `.y2k-slot-*`) in `y2k.css` and explicit inline contrast styles on the hero strip mockup. |
| **BUG-04** | **MEDIUM** | **Blob URL memory leak in `usePhotoExport.ts`.** `generatedGifUrl` and `generatedVideoUrl` created via `URL.createObjectURL` were never revoked when unmounting Step 03. | Added `useEffect` unmount cleanup revoking active `gifUrlRef` and `videoUrlRef` object URLs. |
| **BUG-05** | **MEDIUM** | **Multi-file upload & empty-MIME drag-and-drop rejection.** `PhotoUploader.tsx` only processed `files[0]` without `multiple` support, and `validateImageFile` rejected valid `.jpg`/`.png`/`.webp` files when OS drag-and-drop provided an empty `file.type`. | Enabled `multiple` file selection/drop with per-file slot assignment preview in `PhotoUploader.tsx`, and added filename extension fallback when `file.type` is empty in `fileValidation.ts`. |
| **BUG-06** | **MEDIUM** | **Expired LDR room displayed active controls instead of expired state.** Direct access to an expired `/ldr/:roomCode` rendered the room UI instead of an expiration screen. | Added a dedicated expired-room view in `LDRRoom.tsx` with actions to create a new room or open Solo Studio. |
| **BUG-07** | **MEDIUM** | **`RetroWindow` drag blocked touch scrolling on mobile & lacked bounds.** Framer Motion `drag` operated on mobile viewports and had no constraints. | Restricted dragging to `window.innerWidth >= 768`, attached drag to title bar only via `useDragControls`, and added bounded `dragConstraints`. |
| **BUG-08** | **MEDIUM** | **320px mobile layout overflow risk & preview zoom top-clipping.** Hero 3-column telemetry grid was cramped at `320px`, mobile step tabs hid step names, and `PhotoStripPreview` zoom used `center` transform origin inside scrollable container. | Switched hero telemetry to `grid-cols-1 sm:grid-cols-3`, added `min-w-0` on address bar, added short mobile labels (`Photos`, `Style`, `Save`), and set `transformOrigin: 'top center'` + `items-start` in `PhotoStripPreview.tsx`. |
| **BUG-09** | **MEDIUM** | **Slot thumbnail crop transform order mismatch & long Canvas caption overflow.** `PhotoSlot.tsx` applied `scale()` before `translate()` (diverging from `CropEditor` and Canvas math), and `stripRenderer.ts` did not pass `maxWidth` to `fillText` for long captions/text layers. | Unified CSS transform order (`translate(...) scale(...) rotate(...)`) in `PhotoSlot.tsx`, added `maxWidth` to `fillText` in `stripRenderer.ts`, and defaulted new text layer colors to `PAPER_TONES[s.paperTone].text`. |
| **BUG-10** | **LOW** | **Video export stream tracks not explicitly stopped & missing `captureStream` guard.** `videoEncoder.ts` did not stop `canvas.captureStream` tracks on completion/error. | Added `typeof canvas.captureStream === 'function'` guard and `stopTracks()` cleanup in `onstop`/`onerror`. |
| **BUG-11** | **LOW** | **Raw `.EXE`/`.TXT`/`C:\` filenames in UI & outdated brand name.** User feedback requested removing visible file extensions/paths and branding the app as **MOONLIGHTBAE**. | Replaced raw file-extension titles with clean labels across Navbar, Footer, Landing, Studio, Editor, Export, and LDR; unified branding to **MOONLIGHTBAE**. |

---

## 5. Files Modified / Added

- **Modified:**  
  `index.html`, `README.md`, `src/config/constants.ts`, `src/styles/y2k.css`, `src/types/photobooth.ts`, `src/contexts/useSessionStore.ts`, `src/contexts/ToastContext.tsx`, `src/hooks/useCamera.ts`, `src/hooks/usePhotoEditor.ts`, `src/hooks/usePhotoExport.ts`, `src/hooks/useLDRRoom.ts`, `src/utils/fileValidation.ts`, `src/utils/canvasFilters.ts`, `src/utils/stripRenderer.ts`, `src/utils/gifEncoder.ts`, `src/utils/videoEncoder.ts`, `src/utils/ldrMerge.ts`, `src/utils/soundEffects.ts`, `src/templates/templates.ts`, `src/templates/filters.ts`, `src/templates/backdrops.ts`, `src/templates/stickers.ts`, `src/components/layout/Navbar.tsx`, `src/components/layout/Footer.tsx`, `src/components/landing/HeroSection.tsx`, `src/components/landing/FeatureSection.tsx`, `src/components/studio/PhotoboothStudio.tsx`, `src/components/camera/CameraPreview.tsx`, `src/components/camera/CameraControls.tsx`, `src/components/camera/Countdown.tsx`, `src/components/camera/PhotoSlot.tsx`, `src/components/camera/PhotoUploader.tsx`, `src/components/camera/CropEditor.tsx`, `src/components/editor/PhotoEditor.tsx`, `src/components/editor/PhotoStripPreview.tsx`, `src/components/editor/TemplateSelector.tsx`, `src/components/editor/FilterSelector.tsx`, `src/components/editor/BackdropSelector.tsx`, `src/components/editor/StickerPanel.tsx`, `src/components/editor/SideBuddyEditor.tsx`, `src/components/export/ExportPanel.tsx`, `src/components/export/GIFGenerator.tsx`, `src/components/export/VideoGenerator.tsx`, `src/components/ldr/LDRRoom.tsx`, `src/components/ldr/WaitingRoom.tsx`, `src/components/ldr/LDRCamera.tsx`, `src/components/ldr/ReadyStatus.tsx`, `src/components/ui/Modal.tsx`, `src/components/ui/RetroWindow.tsx`, `src/test/setup.ts`, `src/test/photobooth.test.ts`.
- **Added:**  
  `src/components/ui/PixelAssets.tsx`, `src/components/ui/RetroProgressBar.tsx`, `src/components/editor/PhotoAdjustmentPanel.tsx`, `src/components/editor/TextEditorPanel.tsx`, `src/test/integration.test.tsx`, `docs/QA_AUDIT_REPORT.md`.

---

## 6. Re-Test & Verification Results (Post-Final-Edit)

Executed `npm run lint; npm test; npm run build` after the final code edit:
- **ESLint (`npm run lint`)**: Exited `0` (`0 errors`, `0 warnings`).
- **Vitest (`npm test`)**: `2` test files passed, `12/12` tests passed (`photobooth.test.ts` 6/6, `integration.test.tsx` 6/6).
- **TypeScript + Vite Production Build (`npm run build`)**: Exited `0`, produced chunked production assets in `dist/`.

---

## 7. Remaining Bugs & Features Not Yet Live-Tested

- **Remaining Known Code Bugs:** None detected by static analysis, type checking, lint, or JSDOM test suite.
- **Unverified Live Runtime Flows (Environment / External Dependencies):**
  1. **Physical Webcam Hardware & Torch**: `useCamera` lifecycle was tested with mocked `MediaDevices`; physical front/rear camera switching, torch constraints, and `MediaStream` frame capture require a real browser + camera over `localhost` or HTTPS.
  2. **Live `MediaRecorder` Video Playback & Real HTML5 Canvas Pixel Rendering**: `gifenc` GIF header generation was verified with a mocked 2D context in JSDOM; full browser Canvas pixel rendering (PNG/GIF/WebM/MP4 playback) requires execution in a real Chromium/Safari browser.
  3. **Live Multi-Device Supabase LDR Sync**: No `.env` (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`) is configured in the workspace, so live Realtime Broadcast, Presence, Postgres Changes, and Storage uploads between two devices could not be executed.
  4. **Real Browser Viewport Rendering (`320px`–`1920px`)**: Responsive CSS classes and container constraints were audited in source and compiled CSS, and Desktop `localhost:5173` was visually inspected via user screenshots, but live automated headless browser viewport sweeps were not run because no local browser binary (`chrome`/`msedge`/`firefox`) or Playwright browser was installed in the environment.

---

## 8. Vercel Deployment Readiness

- **Build Command:** `npm run build` (`tsc -b && vite build`) — verified passing.
- **Output Directory:** `dist` — verified generated cleanly.
- **SPA Routing & Headers:** [vercel.json](file:///c:/laragon/www/moonlightbae/vercel.json) configures SPA rewrites to `/index.html`, `Permissions-Policy: camera=(self), microphone=()`, and security headers.
- **Secrets & Env:** No secret keys in frontend source; `.env` excluded by `.gitignore`; [.env.example](file:///c:/laragon/www/moonlightbae/.env.example) documents `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_APP_URL`.

---

## 9. Overall Status Summary

| Item | Status | Verification Scope / Notes |
|---|---|---|
| Build | PASS | `npm run build` (`tsc -b && vite build`) succeeded after final edit |
| TypeScript | PASS | `tsc -b` exited 0 with strict mode enabled |
| Lint | PASS | `eslint .` exited 0 (0 errors, 0 warnings) |
| Landing Page | PASS | Rendered & verified in `integration.test.tsx` + user screenshot inspection |
| Camera | BLOCKED | Lifecycle & error handling passed via mocked `MediaDevices` in `integration.test.tsx`; live hardware webcam capture requires browser + physical camera |
| Upload | PASS | Validation (`JPG/JPEG/PNG/WEBP`, 15 MB, empty-MIME fallback) & studio integration verified; multi-file UI audited |
| Photo Editor | PASS | Store state, crop math, text alignment, adjustments & UI rendering verified in Vitest |
| Templates | PASS | All 8 templates, `600×1800` & `600×1500` layouts, 11 filters, 6 paper tones, 7 backdrops verified |
| PNG Export | BLOCKED | Layout & crop geometry verified; real browser `canvas.toBlob('image/png')` visual file inspection requires live browser execution |
| GIF Export | PASS | `generateSessionGif` verified producing valid `GIF89a` Blob via `gifenc` in `integration.test.tsx` (with mocked 2D context) |
| Video Export | BLOCKED | `MediaRecorder` stream cleanup & codec selection audited in code; live browser video encoding requires real `captureStream`/`MediaRecorder` |
| LDR Mode | BLOCKED | Requires external `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` + executing `supabase/schema.sql` for live 2-device test |
| Responsive | PASS | Tailwind breakpoints, `320px` overflow guards, and bounded desktop-only drag audited and fixed; mobile hardware test recommended via HTTPS tunnel |
| Supabase | BLOCKED | Schema, RLS policies & client integration audited; live project credentials not configured in workspace |
| Vercel Readiness | PASS | `vercel.json`, `.env.example`, chunked `dist/` build, and deployment docs verified |
