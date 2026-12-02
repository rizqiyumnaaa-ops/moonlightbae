import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  Download,
  Film,
  FolderOpen,
  HeartHandshake,
  Palette,
} from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { FILTER_LIST } from '../../templates/filters';
import { PAPER_TONES, TEMPLATE_LIST } from '../../templates/templates';
import { FolderIcon, PixelHeart, PixelStar } from '../ui/PixelAssets';
import { RetroWindow, type TitleBarColor } from '../ui/RetroWindow';

const FEATURE_WINDOWS: Array<{
  title: string;
  windowTitle: string;
  color: TitleBarColor;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}> = [
  {
    title: 'Instant Photo Capture',
    windowTitle: 'Instant Capture',
    color: 'pink',
    icon: Camera,
    desc: 'Live webcam with 3-second countdown, mirror & flash toggles, front/rear flip, Demo Poses, or drag-and-drop image upload.',
  },
  {
    title: 'Customize Your Strip',
    windowTitle: 'Stickers & Text',
    color: 'blue',
    icon: Palette,
    desc: 'Add Y2K pixel stickers, Side Buddy mascots, floating text with font/alignment controls, date stamps, and custom frames.',
  },
  {
    title: 'Retro Film Filters',
    windowTitle: 'Film Filters',
    color: 'lavender',
    icon: Film,
    desc: '11 HTML5 Canvas film filters plus manual Brightness, Contrast, Saturation, Warmth, Crop, Zoom & Position controls.',
  },
  {
    title: 'Export Your Memories',
    windowTitle: 'Save & Share',
    color: 'yellow',
    icon: Download,
    desc: 'Download full-resolution 600×1800 / 600×1500 PNGs, animated GIFs via gifenc, or smooth video reels with Web Share support.',
  },
  {
    title: 'Long Distance Photobooth',
    windowTitle: 'LDR Sync Mode',
    color: 'aqua',
    icon: HeartHandshake,
    desc: '2000s video-messenger style LDR room powered by Supabase Realtime & Storage. Sync countdowns and merge both cameras.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'TAKE YOUR PHOTOS',
    color: 'pink' as TitleBarColor,
    desc: 'Pick 3 or 4 shots. Use your webcam with 3-second countdown & SFX, or upload JPG/PNG/WEBP files and crop each slot cleanly.',
  },
  {
    step: '2',
    title: 'CUSTOMIZE YOUR STRIP',
    color: 'blue' as TitleBarColor,
    desc: 'Explore 8 templates, 11 film filters, photo adjustments, 7 backdrops, stickers, Side Buddy mascots, and custom text.',
  },
  {
    step: '3',
    title: 'SAVE YOUR MEMORIES',
    color: 'lavender' as TitleBarColor,
    desc: 'Open the export dialog to preview full resolution and save PNG, animated GIF, smooth Video, or raw individual shots.',
  },
];

export const FeatureSection: React.FC = () => {
  const navigate = useNavigate();
  const setTemplate = useSessionStore((s) => s.setTemplate);

  return (
    <>
      {/* 5 Browser-Window Feature Cards */}
      <section id="features" className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div>
            <span className="border-2 border-ink bg-lavender px-2.5 py-0.5 font-vt text-base font-bold uppercase text-ink">
              STUDIO FEATURES
            </span>
            <h2 className="mt-2 font-pixelify text-2xl font-bold text-ink sm:text-4xl">
              Everything Inside Moonlightbae
            </h2>
          </div>
          <Link
            to="/studio"
            className="retro-btn retro-btn-primary px-4 py-2 text-xs uppercase"
          >
            Launch Photo Studio →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_WINDOWS.map((feat) => {
            const Icon = feat.icon;
            return (
              <RetroWindow
                key={feat.windowTitle}
                title={feat.windowTitle}
                icon={<Icon className="h-3.5 w-3.5" />}
                titleBarColor={feat.color}
                statusBarText="READY TO USE"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-babypink shadow-hard-sm">
                    <Icon className="h-5 w-5 text-ink" />
                  </div>
                  <div>
                    <h3 className="font-pixelify text-lg font-bold text-ink">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/85">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              </RetroWindow>
            );
          })}

          {/* Bonus Privacy Card */}
          <RetroWindow
            title="Privacy First"
            icon={<PixelStar className="h-3.5 w-3.5" />}
            titleBarColor="red"
            statusBarText="100% CLIENT-SIDE"
          >
            <div className="space-y-2 font-mono text-xs text-ink">
              <p className="font-bold text-cherry">★ NO ACCOUNT REQUIRED</p>
              <p className="leading-relaxed text-ink/85">
                All solo photos and Canvas exports run directly in your browser.
                Nothing leaves your device unless you enter an LDR Sync room.
              </p>
              <Link
                to="/ldr"
                className="retro-btn retro-btn-blue mt-2 inline-block px-3 py-1.5 text-[11px] uppercase"
              >
                Try LDR Photobooth →
              </Link>
            </div>
          </RetroWindow>
        </div>
      </section>

      {/* Template Showcase — Photo Gallery Window */}
      <section
        id="templates"
        className="border-y-2 border-ink y2k-bg-pink-dots py-10 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <RetroWindow
            title="Photo Strip Template Gallery"
            icon={<FolderIcon className="h-4 w-4" />}
            titleBarColor="blue"
            statusBarText={`8 TEMPLATES • DEFAULT: 600×1800 (4 SHOTS) / 600×1500 (3 SHOTS)`}
            statusRightText="CLICK TO USE"
            bodyClassName="p-3 sm:p-4"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3 sm:mb-5">
              <div>
                <h2 className="font-pixelify text-xl font-bold text-ink sm:text-3xl">
                  Photo Strip Template Gallery
                </h2>
                <p className="font-mono text-xs text-digitalblue">
                  Click any template card to open it directly in Photo Studio
                </p>
              </div>
              <Link
                to="/studio"
                className="retro-btn retro-btn-yellow inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase sm:px-4"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Open All in Studio</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {TEMPLATE_LIST.map((tpl) => {
                const tone = PAPER_TONES[tpl.defaultPaperTone];
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplate(tpl.id);
                      navigate('/studio');
                    }}
                    className="retro-window-sm group flex min-w-0 flex-col justify-between p-2.5 text-left transition hover:-translate-y-1 hover:shadow-hard sm:p-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-ink pb-1.5">
                        <span className="truncate font-vt text-xs font-bold uppercase text-digitalblue sm:text-sm">
                          {tpl.name}
                        </span>
                        <span className="shrink-0 border border-ink bg-butter px-1 font-mono text-[8px] font-bold sm:px-1.5 sm:text-[9px]">
                          {tpl.badge}
                        </span>
                      </div>

                      {/* Mini Thumbnail Strip Preview */}
                      <div className="my-2.5 flex justify-center border border-ink bg-ink/10 p-2 sm:my-3 sm:p-3">
                        <div
                          className="w-14 border-2 border-ink p-1 shadow-hard-sm sm:w-16 sm:p-1.5"
                          style={{ backgroundColor: tone.bg }}
                        >
                          <div className="space-y-1">
                            {[0, 1, 2].map((n) => (
                              <div
                                key={n}
                                className="h-3.5 border border-ink bg-skyblue/60 sm:h-4"
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <h3 className="truncate font-pixelify text-sm font-bold text-ink group-hover:text-digitalblue sm:text-base">
                        {tpl.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-ink/80 sm:text-[11px]">
                        {tpl.subtitle}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-ink/30 pt-2 font-mono text-[9px] font-bold sm:mt-3 sm:text-[10px]">
                      <span>{tpl.dimensions[4].width}×{tpl.dimensions[4].height}</span>
                      <span className="text-cherry">OPEN →</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 11 Filters Bar */}
            <div className="mt-6 border-2 border-ink bg-butter/60 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  11 FILM FILTERS:
                </span>
                {FILTER_LIST.map((f) => (
                  <span
                    key={f.id}
                    className="border border-ink bg-cloud px-2 py-0.5 font-vt text-sm text-ink"
                  >
                    {f.name}
                  </span>
                ))}
              </div>
            </div>
          </RetroWindow>
        </div>
      </section>

      {/* How It Works — 3 Retro Steps */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 text-center sm:mb-8">
          <span className="border-2 border-ink bg-cotton px-3 py-0.5 font-vt text-base font-bold uppercase text-ink">
            HOW IT WORKS
          </span>
          <h2 className="mt-2 font-pixelify text-2xl font-bold text-ink sm:text-4xl">
            How To Use Moonlightbae
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <RetroWindow
              key={item.step}
              title={`Step 0${item.step}`}
              icon={<PixelHeart className="h-3.5 w-3.5" />}
              titleBarColor={item.color}
              statusBarText={`STAGE 0${item.step} OF 03`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-butter font-vt text-2xl font-bold text-ink shadow-hard-sm">
                  0{item.step}
                </span>
                <h3 className="font-pixelify text-lg font-bold text-ink">
                  {item.title}
                </h3>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink/85">
                {item.desc}
              </p>
            </RetroWindow>
          ))}
        </div>
      </section>
    </>
  );
};
