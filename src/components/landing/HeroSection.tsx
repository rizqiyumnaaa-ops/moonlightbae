import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, FolderOpen, HeartHandshake, Sparkles } from 'lucide-react';
import {
  PixelCursor,
  PixelHeart,
  PixelStar,
  RetroCamIllustration,
} from '../ui/PixelAssets';
import { RetroProgressBar } from '../ui/RetroProgressBar';
import { RetroWindow } from '../ui/RetroWindow';

const MOCKUP_FRAMES = [
  { num: '01', label: 'CAM_01 // PEACE', slotClass: 'y2k-slot-cotton', icon: '✌' },
  { num: '02', label: 'CAM_02 // HEART', slotClass: 'y2k-slot-sky', icon: '♥' },
  { num: '03', label: 'CAM_03 // WINK', slotClass: 'y2k-slot-butter', icon: '★' },
  { num: '04', label: 'CAM_04 // LDR', slotClass: 'y2k-slot-lavender', icon: '✿' },
];

export const HeroSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden border-b-2 border-ink y2k-bg-grid py-7 sm:py-14">
      {/* Decorative Floating Pixel Accents */}
      <PixelStar
        className="pointer-events-none absolute left-4 top-6 hidden h-7 w-7 animate-float-y2k opacity-90 sm:left-6 sm:top-8 sm:block sm:h-8 sm:w-8"
        fill="#F3D477"
      />
      <PixelHeart
        className="pointer-events-none absolute right-6 top-8 hidden h-6 w-6 animate-float-y2k sm:right-8 sm:top-12 sm:block sm:h-7 sm:w-7"
        fill="#D94B52"
      />
      <PixelStar
        className="pointer-events-none absolute bottom-10 left-1/3 hidden h-6 w-6 animate-pulse sm:block"
        fill="#79C9C8"
      />

      <div className="relative mx-auto max-w-7xl px-3 sm:px-6">
        {/* Multi-Window Desktop Collage Layout */}
        <div className="grid items-start gap-5 sm:gap-6 lg:grid-cols-12">
          {/* Left / Center Main Browser Window */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="min-w-0 lg:col-span-7"
          >
            <RetroWindow
              title="WELCOME TO MOONLIGHTBAE"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              titleBarColor="pink"
              statusBarText="STATUS: READY TO SHOOT • 600×1800 HQ CANVAS"
              statusRightText="2004 WEBCORE"
              bodyClassName="p-3 sm:p-4"
            >
              {/* Browser Address Bar */}
              <div className="mb-5 flex min-w-0 items-center gap-2 border-2 border-ink bg-babypink px-2.5 py-1.5 font-mono text-[11px]">
                <span className="shrink-0 border border-ink bg-butter px-1.5 py-0.5 font-bold">
                  WEB
                </span>
                <span className="min-w-0 truncate font-bold text-ink">
                  moonlightbae.app/studio
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="border-2 border-ink bg-butter px-2 py-0.5 font-vt text-sm font-bold uppercase text-ink shadow-hard-sm sm:px-2.5 sm:text-base">
                  ★ DIGITAL SCRAPBOOK EDITION
                </span>
                <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-ink px-2 py-0.5 font-vt text-sm text-cloud sm:px-2.5 sm:text-base">
                  <span className="h-2 w-2 animate-blink-rec rounded-full bg-cherry" />
                  REC ● LIVE WEBCAM
                </span>
              </div>

              <h1 className="mt-3.5 font-pixelify text-3xl font-bold leading-[1.08] text-ink sm:mt-4 sm:text-5xl lg:text-6xl">
                Snap Retro Photo Strips Like It&apos;s{' '}
                <span className="inline-block border-2 border-ink bg-skyblue px-2 text-ink shadow-hard-sm">
                  2004
                </span>
              </h1>

              <p className="mt-3.5 max-w-xl text-xs leading-relaxed text-ink/90 sm:mt-4 sm:text-base">
                Open a nostalgic desktop photobooth right in your browser. Capture 3
                or 4 frames with a live webcam countdown or photo upload, style them
                with 8 templates, 11 film filters, pixel stickers &amp; Side Buddy
                mascots, then save crisp PNGs, animated GIFs, or video reels!
              </p>

              {/* Primary Retro Buttons */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  to="/studio"
                  className="retro-btn retro-btn-primary inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 text-xs uppercase tracking-wider sm:w-auto sm:px-6 sm:py-3 sm:text-sm"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>OPEN PHOTO STUDIO</span>
                </Link>

                <div className="grid grid-cols-2 gap-2 sm:contents">
                  <a
                    href="#templates"
                    className="retro-btn retro-btn-blue inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] uppercase tracking-wider sm:px-5 sm:py-3 sm:text-sm"
                  >
                    <FolderOpen className="h-4 w-4 shrink-0" />
                    <span className="sm:hidden">TEMPLATES</span>
                    <span className="hidden sm:inline">EXPLORE TEMPLATES</span>
                  </a>

                  <Link
                    to="/ldr"
                    className="retro-btn retro-btn-lavender inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] uppercase tracking-wider sm:px-4 sm:py-3 sm:text-xs"
                  >
                    <HeartHandshake className="h-4 w-4 shrink-0" />
                    <span>LDR CAM</span>
                  </Link>
                </div>
              </div>

              {/* Bottom Desktop Telemetry Strip */}
              <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="border-2 border-ink bg-babypink p-2.5">
                  <span className="font-vt text-sm text-digitalblue">OUTPUT</span>
                  <p className="font-mono text-xs font-bold text-ink">PNG / GIF / MP4</p>
                </div>
                <div className="border-2 border-ink bg-butter/70 p-2.5">
                  <span className="font-vt text-sm text-ink">TEMPLATES</span>
                  <p className="font-mono text-xs font-bold text-ink">8 FRAMES + LAB</p>
                </div>
                <div className="border-2 border-ink bg-aquapixel/60 p-2.5">
                  <span className="font-vt text-sm text-ink">PRIVACY</span>
                  <p className="font-mono text-xs font-bold text-ink">LOCAL CANVAS</p>
                </div>
              </div>
            </RetroWindow>

            {/* Secondary Stacked Mini Window under Main Browser */}
            <div className="mt-4 grid gap-4 sm:mt-5 sm:grid-cols-2">
              <RetroWindow
                title="DIGITAL CAMERA SYSTEM"
                titleBarColor="yellow"
                draggable
                bodyClassName="p-3 sm:p-3.5 flex items-center gap-3"
              >
                <RetroCamIllustration className="h-12 w-16 shrink-0 sm:h-16 sm:w-20" />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="font-mono text-[11px] font-bold text-ink">
                    AUTO-EXPOSURE READY
                  </p>
                  <RetroProgressBar progress={88} label="FILM BUFFER" />
                </div>
              </RetroWindow>

              <RetroWindow
                title="Y2K STICKER PACK"
                titleBarColor="lavender"
                draggable
                bodyClassName="p-3 sm:p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PixelStar className="h-6 w-6 sm:h-7 sm:w-7" fill="#F3D477" />
                    <PixelHeart className="h-6 w-6 sm:h-7 sm:w-7" fill="#D94B52" />
                    <PixelStar className="h-5 w-5 sm:h-6 sm:w-6" fill="#79C9C8" />
                    <PixelCursor className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <span className="border border-ink bg-butter px-2 py-0.5 font-vt text-sm font-bold">
                    +10 STICKERS
                  </span>
                </div>
                <p className="mt-2 font-mono text-[10px] font-bold text-ink/80">
                  Drag on desktop! Click &amp; customize in Studio.
                </p>
              </RetroWindow>
            </div>
          </motion.div>

          {/* Right Collage: Floating Photo Strip Viewer Window */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="relative min-w-0 lg:col-span-5"
          >
            <RetroWindow
              title="PHOTO STRIP PREVIEW"
              icon={<PixelHeart className="h-3.5 w-3.5" />}
              titleBarColor="blue"
              statusBarText="ZOOM: 100% • 600×1800 PX"
              statusRightText="4 SHOTS"
              draggable
              bodyClassName="p-3 sm:p-4"
            >
              <div className="y2k-bg-album-contrast relative flex flex-col items-center border-2 border-ink p-3 sm:p-5">
                {/* Floating Decorative Pixel Cursor */}
                <PixelCursor className="pointer-events-none absolute right-5 top-5 z-10 hidden h-7 w-7 animate-float-y2k sm:block" />

                {/* Mockup Photo Strip */}
                <div className="y2k-strip-card w-[212px] p-2.5 sm:w-[236px] sm:p-3">
                  <div className="y2k-strip-badge mb-2 py-1 text-center font-pixelify text-xs font-bold">
                    ★ MOONLIGHTBAE ★
                  </div>

                  <div className="space-y-2">
                    {MOCKUP_FRAMES.map((frame) => (
                      <div
                        key={frame.num}
                        className={`relative flex h-24 items-center justify-center ${frame.slotClass}`}
                      >
                        <span
                          className="absolute left-1.5 top-1 px-1.5 font-vt text-xs"
                          style={{ backgroundColor: '#25232B', color: '#FFF8F5' }}
                        >
                          {frame.num}
                        </span>
                        <span
                          className="absolute bottom-1 right-1.5 font-vt text-xs font-bold"
                          style={{ color: '#25232B' }}
                        >
                          {frame.label}
                        </span>
                        <span className="text-3xl" aria-hidden="true">
                          {frame.icon}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div
                    className="mt-2.5 pt-2 text-center"
                    style={{ borderTop: '2px solid #25232B' }}
                  >
                    <p
                      className="font-pixelify text-xs font-bold"
                      style={{ color: '#25232B' }}
                    >
                      MOONLIGHTBAE // 2004
                    </p>
                    <p
                      className="font-vt text-sm font-bold"
                      style={{ color: '#477FC1' }}
                    >
                      2026.12.02 • BESTIES FOREVER
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-ink">
                  FILTER: Y2K PASTEL POP
                </span>
                <Link
                  to="/studio"
                  className="retro-btn retro-btn-yellow px-3 py-1 text-[11px] uppercase"
                >
                  Launch Booth →
                </Link>
              </div>
            </RetroWindow>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
