import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Camera, Menu, Search, Users, Volume2, VolumeX, X } from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { playClickSound } from '../../utils/soundEffects';
import { PixelHeart, PixelStar, RetroCamIllustration } from '../ui/PixelAssets';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const soundEnabled = useSessionStore((s) => s.soundEnabled);
  const setSoundEnabled = useSessionStore((s) => s.setSoundEnabled);

  const navItems = [
    { label: 'Home', to: '/', color: 'bg-babypink' },
    { label: 'Studio', to: '/studio', color: 'bg-cotton' },
    { label: 'Templates', to: '/#templates', color: 'bg-skyblue' },
    { label: 'About', to: '/#how-it-works', color: 'bg-lavender' },
    { label: 'Contact', to: '/#contact', color: 'bg-butter' },
    { label: 'LDR Sync', to: '/ldr', color: 'bg-aquapixel' },
  ];

  const handleNavClick = (to: string) => {
    playClickSound(soundEnabled);
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      const id = to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound(soundEnabled);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('ldr') || q.includes('long') || q.includes('room')) {
      navigate('/ldr');
    } else if (q.includes('template') || q.includes('frame') || q.includes('film')) {
      handleNavClick('/#templates');
    } else {
      navigate('/studio');
    }
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-cloud">
      {/* Top Y2K Announcement Marquee Bar */}
      <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-3 py-1 text-cloud">
        <div className="hidden items-center gap-1.5 sm:flex">
          <PixelHeart className="h-3.5 w-3.5" />
          <span className="font-vt text-sm tracking-wider text-butter">
            NEW DROP v2.0
          </span>
        </div>

        <div className="mx-2 flex-1 overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-6 whitespace-nowrap font-mono text-[10px] font-bold uppercase tracking-widest text-babypink">
            <span>★ NEW DROP: MOONLIGHTBAE v2.0 ★</span>
            <span>8 RETRO STRIP TEMPLATES</span>
            <span>♥ 11 CANVAS FILM FILTERS ♥</span>
            <span>PNG • GIF • VIDEO EXPORT</span>
            <span>★ LDR CAM MESSENGER ONLINE ★</span>
            <span>★ NEW DROP: MOONLIGHTBAE v2.0 ★</span>
            <span>8 RETRO STRIP TEMPLATES</span>
            <span>♥ 11 CANVAS FILM FILTERS ♥</span>
            <span>PNG • GIF • VIDEO EXPORT</span>
            <span>★ LDR CAM MESSENGER ONLINE ★</span>
          </div>
        </div>

        <div className="hidden items-center gap-2 font-vt text-sm md:flex">
          <span className="inline-flex items-center gap-1 text-aquapixel">
            <span className="h-2 w-2 animate-blink-rec rounded-full bg-cherry" />
            ONLINE: 2004
          </span>
        </div>
      </div>

      {/* Main Retro Browser Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6 sm:py-2.5">
        {/* Left Logo */}
        <Link
          to="/"
          onClick={() => playClickSound(soundEnabled)}
          className="flex min-w-0 items-center gap-2 sm:gap-2.5"
        >
          <div className="flex h-9 w-10 shrink-0 items-center justify-center border-2 border-ink bg-cotton shadow-hard-sm sm:h-10 sm:w-11">
            <RetroCamIllustration className="h-7 w-8 sm:h-8 sm:w-9" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="truncate font-pixelify text-base font-bold leading-none text-ink sm:text-xl">
                MOONLIGHTBAE
              </span>
              <span className="shrink-0 border border-ink bg-butter px-1 font-vt text-[11px] font-bold leading-tight text-ink sm:text-xs">
                2004
              </span>
            </div>
            <p className="truncate font-vt text-[11px] leading-none text-digitalblue sm:text-xs">
              RETRO Y2K PHOTOBOOTH
            </p>
          </div>
        </Link>

        {/* Center Navigation Menu */}
        <nav
          className="hidden items-center gap-1.5 lg:flex"
          aria-label="Primary Navigation"
        >
          {navItems.map((item) => {
            const isHash = item.to.startsWith('/#');
            const active =
              !isHash &&
              (item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to));

            if (isHash) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.to)}
                  className={`retro-btn px-3 py-1 font-mono text-[11px] uppercase ${
                    item.color
                  }`}
                >
                  {item.label}
                </button>
              );
            }

            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => playClickSound(soundEnabled)}
                className={`retro-btn px-3 py-1 font-mono text-[11px] uppercase ${
                  active
                    ? 'bg-digitalblue text-cloud'
                    : `${item.color} text-ink`
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Decorative Functional Search + Mute + CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <form
            onSubmit={handleSearchSubmit}
            className="hidden items-center border-2 border-ink bg-babypink px-2 py-1 xl:flex"
          >
            <Search className="mr-1.5 h-3.5 w-3.5 text-ink" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="search studio, ldr..."
              aria-label="Quick jump search"
              className="w-32 bg-transparent font-mono text-[11px] text-ink placeholder:text-ink/55 focus:outline-none"
            />
          </form>

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`retro-btn flex h-9 w-9 items-center justify-center ${
              soundEnabled ? 'bg-butter' : 'bg-cloud'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-ink" />
            ) : (
              <VolumeX className="h-4 w-4 text-cherry" />
            )}
          </button>

          <Link
            to="/ldr"
            onClick={() => playClickSound(soundEnabled)}
            className="retro-btn retro-btn-lavender hidden items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase sm:inline-flex lg:hidden"
          >
            <Users className="h-3.5 w-3.5" />
            <span>LDR</span>
          </Link>

          <Link
            to="/studio"
            onClick={() => playClickSound(soundEnabled)}
            className="retro-btn retro-btn-primary hidden items-center gap-1.5 px-3.5 py-1.5 text-[11px] uppercase sm:inline-flex"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Open Studio</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setMobileOpen((v) => !v);
            }}
            className="retro-btn flex h-9 w-9 items-center justify-center bg-skyblue lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t-2 border-ink bg-babypink px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) =>
              item.to.startsWith('/#') ? (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.to)}
                  className={`retro-btn ${item.color} py-2 text-center font-mono text-xs uppercase`}
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setMobileOpen(false);
                  }}
                  className={`retro-btn ${item.color} py-2 text-center font-mono text-xs uppercase`}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>
          <Link
            to="/studio"
            onClick={() => setMobileOpen(false)}
            className="retro-btn retro-btn-primary mt-3 flex w-full items-center justify-center gap-2 py-2.5 text-xs uppercase"
          >
            <PixelStar className="h-4 w-4" />
            <span>OPEN PHOTO STUDIO</span>
          </Link>
        </div>
      )}
    </header>
  );
};
