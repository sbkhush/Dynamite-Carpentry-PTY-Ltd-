import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageSquare, Phone, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';

const NAV_LINKS = [
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#0D0D0D]/95 backdrop-blur-sm border-b border-white/10 no-print">
      <div className="mx-auto max-w-[1280px] h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Architectural Roof + Hammer Logo Mark & Wordmark */}
        <Link
          to="/"
          className="hover:opacity-90 transition-opacity shrink-0"
          aria-label="Dynamite Carpentry PTY Ltd — Home"
        >
          <BrandLogo variant="light" size="sm" />
        </Link>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'text-white border-[#EA580C]'
                    : 'text-neutral-300 border-transparent hover:text-white hover:border-white/40'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/quote"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Request Quote
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-white border border-white/20 hover:border-white/60 transition-colors shrink-0"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-over drawer */}
      {menuOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-[#0D0D0D] border-t border-white/15 flex flex-col justify-between p-6 overflow-y-auto"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-white/10">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `py-4 text-lg font-display font-semibold flex items-center justify-between ${
                  isActive ? 'text-[#FB923C]' : 'text-white'
                }`
              }
            >
              Home
            </NavLink>
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `py-4 text-lg font-display font-semibold flex items-center justify-between ${
                    isActive ? 'text-[#FB923C]' : 'text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/process"
              className={({ isActive }) =>
                `py-4 text-lg font-display font-semibold flex items-center justify-between ${
                  isActive ? 'text-[#FB923C]' : 'text-white'
                }`
              }
            >
              Our Process
            </NavLink>
            <NavLink
              to="/portal"
              className={({ isActive }) =>
                `py-4 text-base font-medium flex items-center justify-between ${
                  isActive ? 'text-[#FB923C]' : 'text-neutral-300'
                }`
              }
            >
              Customer Portal
            </NavLink>
            <NavLink
              to="/workspace"
              className={({ isActive }) =>
                `py-4 text-base font-medium flex items-center justify-between ${
                  isActive ? 'text-[#FB923C]' : 'text-[#FB923C]'
                }`
              }
            >
              Dynamite Workspace
            </NavLink>
          </nav>

          <div className="pt-8 space-y-3 border-t border-white/10">
            <Link
              to="/quote"
              className="w-full inline-flex items-center justify-center px-5 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
            >
              Request a Quote
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-white/25 text-white text-sm font-medium hover:border-white transition-colors min-h-[44px]"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">{SITE_CONFIG.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-white/25 text-white text-sm font-medium hover:border-white transition-colors min-h-[44px]"
              >
                <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
            <p className="text-xs text-neutral-400 text-center pt-1">{SITE_CONFIG.address}</p>
          </div>
        </div>
      )}
    </header>
  );
}
