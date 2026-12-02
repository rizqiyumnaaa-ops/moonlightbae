import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ExternalLink,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { PixelHeart, PixelStar } from '../ui/PixelAssets';

export const Footer: React.FC = () => {
  const location = useLocation();
  const soundEnabled = useSessionStore((s) => s.soundEnabled);
  const setSoundEnabled = useSessionStore((s) => s.setSoundEnabled);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer id="contact" className="y2k-surface-pink border-t-2 border-ink bg-babypink text-ink">
      {/* Main Retro Browser Directory Footer */}
      <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="retro-window min-w-0 overflow-hidden">
            <div className="y2k-title-pink border-b-2 border-ink px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
              About Moonlightbae
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2">
                <PixelStar className="h-5 w-5" />
                <span className="font-pixelify text-lg font-bold">
                  MOONLIGHTBAE
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink/85">
                Retro Webcore &amp; Windows 2000 inspired photobooth application. Snap 3
                or 4 shots, customize strips with 8 templates &amp; 11 film filters,
                export PNG/GIF/Video, or sync live in LDR Mode.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 border border-ink bg-butter px-2.5 py-0.5 font-vt text-sm">
                <PixelHeart className="h-3.5 w-3.5" />
                <span>VER 2.0.4 // WEBCORE</span>
              </div>
            </div>
          </div>

          {/* Creator Profile (from portoyumna.kazajawarajamur.id) */}
          <div className="retro-window min-w-0 overflow-hidden">
            <div className="y2k-title-lavender flex items-center gap-1.5 border-b-2 border-ink px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
              <User className="h-3.5 w-3.5" />
              <span>Creator Profile</span>
            </div>
            <div className="p-4">
              <p className="font-pixelify text-base font-bold text-ink">
                Rizqi Yumna Shafwan
              </p>
              <p className="font-vt text-sm font-bold text-digitalblue">
                Web Developer • Bandung, ID
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink/85">
                Informatics Engineering student at Langlangbuana University focused on
                web application development, enterprise information systems, and
                digital product design.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <a
                  href="https://portoyumna.kazajawarajamur.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn retro-btn-yellow inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase"
                >
                  <span>Portfolio</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://www.linkedin.com/in/rizqi-yumna-shafwan-950175372"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn retro-btn-blue inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://www.instagram.com/yumnashaf_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn retro-btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase"
                >
                  <span>Instagram</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="mailto:rizqiyumnaaa@gmail.com"
                  className="retro-btn retro-btn-white inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase"
                >
                  <Mail className="h-3 w-3" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>

          {/* Directory & Navigation */}
          <div className="retro-window min-w-0 overflow-hidden">
            <div className="y2k-title-blue border-b-2 border-ink px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
              Navigation
            </div>
            <div className="p-4">
              <ul className="space-y-2.5 font-mono text-xs font-bold">
                <li>
                  <Link to="/" className="hover:text-cherry hover:underline">
                    &gt; Home
                  </Link>
                </li>
                <li>
                  <Link to="/studio" className="hover:text-cherry hover:underline">
                    &gt; Photo Studio
                  </Link>
                </li>
                <li>
                  <Link to="/ldr" className="hover:text-cherry hover:underline">
                    &gt; LDR Photobooth
                  </Link>
                </li>
                <li>
                  <a
                    href="https://portoyumna.kazajawarajamur.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-digitalblue hover:text-cherry hover:underline"
                  >
                    <span>&gt; Creator Portfolio</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Privacy & Contact */}
          <div className="retro-window min-w-0 overflow-hidden">
            <div className="y2k-title-yellow flex items-center gap-1.5 border-b-2 border-ink px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Privacy &amp; Contact</span>
            </div>
            <div className="p-4">
              <p className="text-xs leading-relaxed text-ink/85">
                Solo photobooth frames are processed 100% locally in your browser via
                HTML5 Canvas. Photos are only uploaded to room-scoped Supabase Storage
                when you join an LDR room.
              </p>
              <p className="mt-2.5 break-all font-mono text-[11px] font-bold text-digitalblue">
                EMAIL: rizqiyumnaaa@gmail.com
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Classic Windows 2000 / XP Taskbar Footer */}
      <div className="y2k-surface-skyblue border-t-2 border-ink bg-skyblue px-3 py-1.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/studio"
              className="retro-btn retro-btn-primary inline-flex items-center gap-1.5 px-3 py-1 font-pixelify text-xs font-bold uppercase"
            >
              <PixelStar className="h-3.5 w-3.5" />
              <span>Start</span>
            </Link>

            <Link
              to="/"
              className={`border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold ${
                location.pathname === '/' ? 'bg-cloud shadow-hard-sm' : 'bg-babypink/80'
              }`}
            >
              Home
            </Link>
            <Link
              to="/studio"
              className={`border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold ${
                location.pathname.startsWith('/studio')
                  ? 'bg-cloud shadow-hard-sm'
                  : 'bg-lavender/80'
              }`}
            >
              Photo Studio
            </Link>
            <Link
              to="/ldr"
              className={`border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold ${
                location.pathname.startsWith('/ldr')
                  ? 'bg-cloud shadow-hard-sm'
                  : 'bg-aquapixel/80'
              }`}
            >
              LDR Sync
            </Link>
          </div>

          {/* System Tray */}
          <div className="flex items-center gap-2 border-2 border-ink bg-cloud px-2.5 py-0.5 font-vt text-base shadow-[inset_1px_1px_0px_rgba(37,35,43,0.15)]">
            <Sparkles className="h-3.5 w-3.5 text-digitalblue" />
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              aria-label="Toggle system sound"
              className="flex items-center"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-ink" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-cherry" />
              )}
            </button>
            <span className="border-l border-ink/40 pl-2 font-bold text-ink">
              {clock}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
