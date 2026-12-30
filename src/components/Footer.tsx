import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0D0D0D] text-neutral-300 border-t border-white/10 no-print">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          <div className="sm:col-span-2 lg:col-span-1 space-y-4">
            <Link to="/" aria-label="Dynamite Carpentry PTY Ltd — Home">
              <BrandLogo
                variant="light"
                size="sm"
                subtitle={SITE_CONFIG.tagline}
              />
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
              {SITE_CONFIG.heroHeadline} Carpentry, lockup, cladding, decking, pergolas,
              renovations, extensions, and complete interior finishes across Victoria.
            </p>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
              Electrical and plumbing are specialist services arranged through appropriately
              licensed independent subcontractors.
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white mb-4">Navigation</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services" className="text-neutral-400 hover:text-white transition-colors">
                  All Services
                </Link>
              </li>
              <li>
                <Link to="/projects" className="text-neutral-400 hover:text-white transition-colors">
                  Reference Projects
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="text-neutral-400 hover:text-white transition-colors">
                  Before &amp; After Gallery
                </Link>
              </li>
              <li>
                <Link to="/process" className="text-neutral-400 hover:text-white transition-colors">
                  Our 12-Stage Process
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-neutral-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/quote" className="text-[#FB923C] hover:text-white transition-colors font-medium">
                  Request a Quote
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white mb-4">Key Services</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services/carpentry" className="text-neutral-400 hover:text-white transition-colors">
                  Carpentry &amp; Framing
                </Link>
              </li>
              <li>
                <Link to="/services/internal-lockup" className="text-neutral-400 hover:text-white transition-colors">
                  Lockup, Fixing &amp; Fit Off
                </Link>
              </li>
              <li>
                <Link to="/services/decking" className="text-neutral-400 hover:text-white transition-colors">
                  Decking &amp; Pergolas
                </Link>
              </li>
              <li>
                <Link to="/services/house-renovations" className="text-neutral-400 hover:text-white transition-colors">
                  House Renovations &amp; Extensions
                </Link>
              </li>
              <li>
                <Link to="/services/kitchen-renovations" className="text-neutral-400 hover:text-white transition-colors">
                  Kitchen &amp; Bathroom Renovations
                </Link>
              </li>
              <li>
                <Link to="/services/flooring" className="text-neutral-400 hover:text-white transition-colors">
                  Flooring, Wardrobes &amp; Doors
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white mb-4">Direct Contact</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center gap-2.5 text-neutral-200 hover:text-white transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                  <span>{SITE_CONFIG.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-neutral-300 hover:text-white transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                  <span>WhatsApp Chat</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-2.5 text-neutral-300 hover:text-white transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#FB923C] shrink-0" aria-hidden="true" />
                  <span>{SITE_CONFIG.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2.5 text-neutral-300 hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#FB923C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{SITE_CONFIG.address}</span>
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-neutral-500 leading-relaxed">{SITE_CONFIG.hours}</p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {currentYear} {SITE_CONFIG.companyName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="hover:text-neutral-200 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-neutral-200 transition-colors">
              Terms
            </Link>
            <Link to="/portal" className="hover:text-neutral-200 transition-colors">
              Customer Portal
            </Link>
            <Link to="/workspace" className="text-[#FB923C] hover:text-white transition-colors font-medium">
              Dynamite Workspace
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
