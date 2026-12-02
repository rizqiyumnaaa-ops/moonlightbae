# MOONLIGHT BOOTH // Retro-Futuristic Y2K Coffee Photobooth

A fully functional retro-futuristic Y2K & coffee-toned digital photobooth web application inspired by classic arcade photo strips and modern web photobooth flows. Built with **React, Vite, TypeScript, Tailwind CSS, Framer Motion, Zustand, HTML5 Canvas, gifenc, MediaRecorder, and Supabase**.

---

## Color Identity (Y2K Webcore & Windows 2000/XP Palette)

| Role | Name | Hex |
| --- | --- | --- |
| Primary Button / Highlight | Cotton Candy | `#F5C6D6` |
| Soft Panel / Background | Baby Pink | `#F9DDE5` |
| Main Window & Canvas | Cloud White | `#FFF8F5` |
| Secondary Window Bar | Sky Blue | `#91C9E8` |
| Active / Focus Blue | Digital Blue | `#477FC1` |
| Decorative / Panel | Lavender Pop | `#BDA7DC` |
| Online / Accent Pixel | Aqua Pixel | `#79C9C8` |
| Alert / REC Accent | Cherry Red | `#D94B52` |
| Stars / Badges | Butter Yellow | `#F3D477` |
| Borders & Typography | Ink Black | `#25232B` |

---

## Features

### 1. Landing Page (`/`)
- Y2K coffee-chrome navigation bar, hero photobooth strip mockup, sound SFX toggle, feature showcase, 8-template gallery, 3-step guide, LDR Mode showcase, and privacy-first footer.

### 2. Photobooth Studio (`/studio`)
- **Step 01 — PHOTOS**:
  - Live `MediaDevices.getUserMedia` camera preview with Y2K digital viewfinder HUD.
  - Front/rear camera switching, multi-camera selector, mirror toggle, screen/device torch flash toggle, 3-second countdown with Web Audio SFX, and Auto Shoot All mode.
  - Drag-and-drop & file-picker upload (`JPG`, `JPEG`, `PNG`, `WEBP`, up to 15 MB) with pre-apply preview.
  - `3 Shots` and `4 Shots` modes with sequential photo slots supporting Preview, Retake, Replace, Remove, and interactive **Crop / Zoom / Pan / Rotate**.
  - **Demo Poses** modal for posing inspiration.
- **Step 02 — STYLE YOUR STRIP**:
  - **8 Templates**: Classic Vertical, Retro Film, Y2K Chrome, Vintage Coffee, Minimal Editorial, Polaroid Inspired, Futuristic Digital, and Custom Frame (custom border width, padding, spacing, radius, border color).
  - **11 Film Filters** (rendered via HTML5 Canvas): Original, Vintage, Warm, Cool, Sepia, Black & White, Retro Film, Faded, Cinematic, Soft Glow, Coffee Tone.
  - **6 Paper Tones**: Cream, Latte, Mocha, Espresso, White, Black.
  - **7 Studio Backdrops**: Cream Studio, Coffee Studio, Retro Grid, Metallic Chrome, Soft Gradient, Vintage Texture, Custom Upload.
  - **Side Buddy**: Attach preset mascots or custom uploaded images to the strip edge with position, scale, and tilt controls.
  - **Customization**: Add floating text layers, custom footer caption, date stamp (`YYYY.MM.DD`, `MM/DD/YY`, `DD MMM YYYY`), star/frame toggles, and 8 Y2K/coffee stickers.
- **Step 03 — SAVE YOUR CREATION**:
  - Exact Canvas-rendered PNG export (`600×1800 px` for 4-shot / `600×1500 px` for 3-shot by default, plus `1.5×` & `2×` print scaling and optional backdrop wrap).
  - Animated **GIF Generator** (`gifenc`) with speed selector & live progress bar.
  - Smooth **Video Reel Generator** (`MediaRecorder` API) with crossfade transitions and final strip reveal.
  - Full-resolution preview modal, Web Share API (`navigator.share` with PNG fallback), raw individual photo downloads, and Start New Session reset.

### 3. LDR Photobooth Mode (`/ldr` & `/ldr/:roomCode`)
- Host creates a room with a unique Room Code and shareable invitation URL.
- Guest opens the link, enters their name, and enters the Waiting Room.
- Both enable their cameras; Guest clicks **Ready**; Host sees Guest readiness via Supabase Realtime Presence & Postgres Changes.
- Host triggers synchronized 3-second countdown broadcasts; both devices capture and upload frames to room-scoped Supabase Storage (`ldr-photos`).
- Frames automatically merge side-by-side onto Canvas into a single shared photo strip. Host can request a full retake, or either user can download or send the strip into the Studio Editor.

---

## Project Structure

```text
├── public/
│   └── favicon.svg
├── supabase/
│   └── schema.sql
├── src/
│   ├── components/
│   │   ├── camera/         # CameraPreview, CameraControls, Countdown, PhotoSlot, PhotoUploader, CropEditor
│   │   ├── editor/         # PhotoEditor, PhotoStripPreview, TemplateSelector, FilterSelector, BackdropSelector, StickerPanel, SideBuddyEditor
│   │   ├── export/         # ExportPanel, GIFGenerator, VideoGenerator
│   │   ├── landing/        # HeroSection, FeatureSection
│   │   ├── layout/         # Navbar, Footer
│   │   ├── ldr/            # LDRRoom, WaitingRoom, LDRCamera, ReadyStatus
│   │   ├── studio/         # PhotoboothStudio
│   │   └── ui/             # Modal, Y2KDecorations
│   ├── config/             # constants.ts, env.ts
│   ├── contexts/           # useSessionStore.ts (Zustand), ToastContext.tsx
│   ├── hooks/              # useCamera, usePhotoCapture, usePhotoEditor, usePhotoExport, usePhotoboothSession, useLDRRoom
│   ├── pages/              # LandingPage, StudioPage, LDRPage
│   ├── services/           # supabaseClient.ts, ldrService.ts
│   ├── styles/             # index.css, y2k.css
│   ├── templates/          # templates.ts, filters.ts, backdrops.ts, stickers.ts, poses.ts
│   ├── test/               # setup.ts, photobooth.test.ts
│   ├── types/              # photobooth.ts, ldr.ts
│   └── utils/              # canvasFilters.ts, stripRenderer.ts, gifEncoder.ts, videoEncoder.ts, imageProcessing.ts, fileValidation.ts, soundEffects.ts, ldrMerge.ts
├── .env.example
├── vercel.json
└── README.md
```

---

## Asset Inventory & Locations

All graphic assets are self-contained, crisp vector SVGs or procedural HTML5 Canvas renderers so there are zero broken external asset links on Vercel:

| Asset Type | Location |
| --- | --- |
| App Favicon | `public/favicon.svg` |
| Y2K Chrome Sparkle & Orbit Emblems | `src/components/ui/Y2KDecorations.tsx` |
| 8 Strip Stickers (SVG + Canvas) | `src/templates/stickers.ts` |
| 4 Side Buddy Mascots (SVG + Canvas) | `src/templates/stickers.ts` |
| 7 Studio Backdrops | `src/templates/backdrops.ts` |
| Google Fonts (`Syne`, `Silkscreen`, `Space Mono`, `Plus Jakarta Sans`) | `index.html` |

---

## Local Installation & Running (VS Code)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` (only required if testing LDR Mode; Solo Booth works 100% locally without `.env`):
   ```bash
   cp .env.example .env
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build, lint, and run unit tests:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Environment Variables

| Variable | Required For | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | LDR Mode | Your Supabase Project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | LDR Mode | Your Supabase Public `anon` key (safe for frontend) |
| `VITE_APP_URL` | Optional | Production base URL override for invitation links (defaults to `window.location.origin`) |

> **Security Note:** Never put `SUPABASE_SERVICE_ROLE_KEY` or secret keys in frontend code or `.env` committed to GitHub.

---

## Supabase Configuration (LDR Mode)

1. Create a new project at [https://supabase.com](https://supabase.com).
2. Open **SQL Editor** → **New Query**, paste the full contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it. This creates:
   - `public.ldr_rooms` table + indexes + expiration timestamp
   - `public.ldr_photos` table + unique `(room_id, role, slot_index)` constraint
   - Realtime publication on both tables (`supabase_realtime`)
   - Row Level Security (RLS) policies scoped to active rooms
   - `ldr-photos` public storage bucket + room-scoped upload policies
3. In **Authentication → Providers**, optionally enable **Anonymous Sign-Ins** (recommended for authenticated-guest RLS; the app handles both anonymous auth and anon policies cleanly).
4. In **Authentication → URL Configuration**:
   - **Site URL**: `https://your-vercel-app.vercel.app`
   - **Redirect URLs**: Add `https://your-vercel-app.vercel.app/**` and `http://localhost:5173/**`
5. In **Database → Replication**, confirm `ldr_rooms` and `ldr_photos` are enabled for **Realtime**.

---

## Testing Guide

### Camera Testing
- Open `/studio` on HTTPS (Vercel) or `localhost`.
- Click **Enable Camera** and grant browser camera permission.
- Verify live preview, **Mirror**, **Screen Flash** (or device torch on mobile), **Flip**, **3 Shots / 4 Shots**, **Capture Slot (3s)**, **Auto Shoot All**, and **Upload Photo** drag-and-drop fallback.

### Export Testing
- Advance to **02. STYLE YOUR STRIP** and verify template, filter, paper tone, backdrop, sticker, text, and Side Buddy changes update the live preview.
- Advance to **03. SAVE YOUR CREATION** and test:
  - **Download PNG**: Inspect downloaded PNG dimensions (`600×1800` or `600×1500` at 1×, or `1200×3600` at 2×) and confirm crisp non-distorted frames.
  - **Preview / Download GIF**: Confirm animated cycling through all captured shots.
  - **Render / Download Video**: Confirm smooth crossfades ending with the full strip reveal.
  - **Share**: Test native Web Share on mobile or automatic PNG fallback on desktop.

### LDR Mode Testing
1. Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.
2. Open `/ldr` in Browser Window A (Host) and create a room.
3. Copy the invitation link and open it in Browser Window B or on your phone (Guest).
4. Enter Guest name, enable cameras on both devices, and click **Press Ready** on Guest.
5. On Host, click **Trigger Synced Shot** for each frame. Verify synchronized 3-2-1 countdown, automatic upload, side-by-side merged strip preview, **Retake All**, and **Download Combined PNG**.

---

## Step-by-Step Deployment to Vercel

1. **Create a GitHub Repository**:
   - Create a new repository on GitHub (e.g., `moonlight-booth`).
2. **Push Project to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "feat: initial Moonlight Booth retro Y2K photobooth"
   git branch -M main
   git remote add origin https://github.com/<your-username>/moonlight-booth.git
   git push -u origin main
   ```
   *(Verify `.env` is ignored by `.gitignore` and never pushed.)*
3. **Login to Vercel**:
   - Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
4. **Import Repository**:
   - Click **Add New… → Project** and select your `moonlight-booth` repository.
5. **Configure Build Settings**:
   - **Framework Preset**: `Vite`
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   *(SPA routing and camera Permissions-Policy headers are already configured in [`vercel.json`](./vercel.json).)*
6. **Add Environment Variables**:
   - Expand **Environment Variables** in the Vercel import screen (or **Project Settings → Environment Variables**) and add:
     - `VITE_SUPABASE_URL` = your Supabase project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key
7. **Deploy**:
   - Click **Deploy**. Vercel automatically deploys pushes to `main` (production) and creates preview deployments for development branches.
8. **Verify Production**:
   - Open your `https://<project>.vercel.app` URL, refresh `/studio` and `/ldr` directly to confirm SPA rewrites work with zero 404s, grant camera permissions over HTTPS, and test PNG/GIF/Video exports and LDR room sync.
