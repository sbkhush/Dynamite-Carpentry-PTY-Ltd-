import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, MessageSquare, Phone } from 'lucide-react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';
import {
  BEFORE_AFTER_COMPARISONS,
  IMAGES,
  PROCESS_STEPS,
  SERVICES,
} from '../data/servicesData';
import { listPublishedPortfolioProjects } from '../lib/portfolioService';
import { PortfolioProject } from '../types/portfolio';

export function HomePage() {
  const featuredServices = SERVICES.filter((s) => s.featuredOnHome).slice(0, 6);
  const heroBeforeAfter = BEFORE_AFTER_COMPARISONS[0];
  const [featuredProjects, setFeaturedProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    let cancelled = false;
    listPublishedPortfolioProjects({ featuredOnly: true })
      .then((items) => {
        if (!cancelled) setFeaturedProjects(items.slice(0, 3));
      })
      .catch(() => {
        // Keep homepage clean if Firestore is unreachable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <SeoHead
        title={`${SITE_CONFIG.companyName} | ${SITE_CONFIG.tagline}`}
        description={`${SITE_CONFIG.heroHeadline} Carpentry, internal lockup, cladding, decking, pergolas, house renovations, extensions, kitchens, bathrooms & flooring in Werribee, VIC. Call ${SITE_CONFIG.phoneDisplay}.`}
        path="/"
      />

      {/* Full-bleed Architectural Hero */}
      <section className="relative bg-[#0D0D0D] text-white overflow-hidden">
        <div className="relative min-h-[560px] lg:min-h-[680px] flex items-end">
          <SafeImage
            src={IMAGES.heroDeck}
            alt="Illustrative spotted gum hardwood deck wrapping a contemporary matte black steel and glass home"
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-center"
            fallbackLabel="Spotted Gum Architectural Deck"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/72 to-[#0D0D0D]/32"
          />

          <div className="relative z-10 w-full mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-24 pb-16 lg:pb-24">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#FB923C] tracking-wide mb-4">
                {SITE_CONFIG.tagline} · Werribee, VIC
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white mb-6">
                {SITE_CONFIG.heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-neutral-200 leading-relaxed max-w-xl mb-8">
                Complete residential and commercial carpentry — from lockup, fixing, cladding,
                decking, and pergolas through to house renovations, extensions, kitchens,
                bathrooms, wardrobes, and flooring.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/quote"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-white/30 text-white text-sm font-medium hover:border-white hover:bg-white/10 transition-colors whitespace-nowrap min-h-[44px] tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{SITE_CONFIG.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column discipline strip below hero */}
        <div className="border-t border-white/10 bg-[#141414]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {[
              { title: 'Lockup, Fixing & Fit Off', sub: 'Framing, jambs, trim & hardware', href: '/services/internal-lockup' },
              { title: 'Decking & Pergolas', sub: 'Hardwood decks & alfresco frames', href: '/services/decking' },
              { title: 'Renovations & Extensions', sub: 'Houses, kitchens & bathrooms', href: '/services/house-renovations' },
              { title: 'Flooring, Robes & Doors', sub: 'Wardrobes, sliders & finishes', href: '/services/flooring' },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.href}
                className="group py-5 px-0 sm:px-6 first:sm:pl-0 last:sm:pr-0 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
              >
                <div>
                  <p className="font-display text-sm font-semibold text-white group-hover:text-[#FB923C] transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">{item.sub}</p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-neutral-500 group-hover:text-[#FB923C] group-hover:translate-x-0.5 transition-all shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities — Asymmetric Grid */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-16 pb-8 border-b border-[#E2E0D9]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#C2410C] mb-3">16 Services + Coordinated Trades</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D0D0D]">
                Every stage from framing through final fit-off and renovation finishes
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore All 18 Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {featuredServices.map((service, index) => {
              const isLead = index === 0;
              return (
                <article
                  key={service.id}
                  className={`group flex flex-col border border-[#E2E0D9] bg-[#F5F4F0] ${
                    isLead ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-[#141414] ${
                      isLead ? 'aspect-[16/9] md:aspect-[21/10]' : 'aspect-[4/3]'
                    }`}
                  >
                    <SafeImage
                      src={service.image}
                      alt={service.imageAlt || service.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackLabel={service.title}
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#0D0D0D]/80 text-white px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
                      Illustrative Visual
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <p className="text-xs font-mono text-neutral-600 mb-2 tabular-nums">
                        {service.number} / {service.group}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#0D0D0D] mb-2">
                        {service.title}
                      </h3>
                      <p className="text-sm text-neutral-700 leading-relaxed max-w-xl">
                        {service.summary}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#E2E0D9] flex items-center justify-between gap-4">
                      <Link
                        to={`/services/${service.id}`}
                        className="text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors whitespace-nowrap"
                      >
                        Service Details
                      </Link>
                      <Link
                        to={`/quote?service=${encodeURIComponent(service.title)}`}
                        className="text-sm font-medium text-[#C2410C] hover:text-[#9A3412] transition-colors whitespace-nowrap"
                      >
                        Quote this →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Complete 16-Service + Licensed Subcontractor Quick Directory */}
          <div className="mt-12 pt-10 border-t border-[#E2E0D9]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h3 className="font-display text-lg font-bold text-[#0D0D0D]">
                Complete service directory
              </h3>
              <p className="text-xs text-neutral-600 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#C2410C] shrink-0" aria-hidden="true" />
                <span>Electrical &amp; plumbing arranged via appropriately licensed independent subcontractors.</span>
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-3 text-sm">
              {SERVICES.map((svc) => (
                <Link
                  key={svc.id}
                  to={`/services/${svc.id}`}
                  className="py-1.5 text-neutral-800 hover:text-[#C2410C] border-b border-transparent hover:border-[#C2410C] transition-colors flex items-center gap-1.5"
                >
                  <span className="font-mono text-[11px] text-neutral-400 tabular-nums">{svc.number}</span>
                  <span className="truncate">{svc.title.replace(' (Licensed Subcontractor)', '')}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Before & After Highlight */}
      <section className="py-20 lg:py-24 bg-[#F5F4F0] border-y border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-medium text-[#C2410C]">Before &amp; After Gallery</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D0D0D]">
                From structural lockup framing to finished living space
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                Slide across to compare exposed internal framing against completed oak flooring,
                flush skirting, matte black framed doors, and slatted wall detailing.
              </p>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Note: Illustrative stock comparison demonstrating construction stages — not
                represented as a completed Dynamite Carpentry project photograph.
              </p>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D0D0D] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors min-h-[44px]"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-7">
              <BeforeAfterSlider
                beforeImage={heroBeforeAfter.beforeImage}
                afterImage={heroBeforeAfter.afterImage}
                beforeAlt={heroBeforeAfter.beforeAlt}
                afterAlt={heroBeforeAfter.afterAlt}
                beforeLabel={heroBeforeAfter.beforeLabel}
                afterLabel={heroBeforeAfter.afterLabel}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Featured Completed Projects (shown only when published & featured projects exist) */}
      {featuredProjects.length > 0 && (
        <section className="py-20 lg:py-24 bg-white">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-[#C2410C] mb-3">Featured Projects</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D0D0D]">
                  Verified completed builds
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View All Completed Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredProjects.map((project) => (
                <article key={project.id} className="flex flex-col bg-[#F5F4F0] border border-[#E2E0D9] group">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="relative aspect-[4/3] overflow-hidden bg-[#141414] block"
                  >
                    {project.coverImage ? (
                      <SafeImage
                        src={project.coverImage.url}
                        alt={project.coverImage.alt || project.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        fallbackLabel={project.title}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs font-mono">
                        {project.category}
                      </div>
                    )}
                  </Link>
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <p className="text-xs text-neutral-600 mb-2">
                        {project.category} · {project.location}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0D0D0D] mb-2 leading-snug">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="hover:text-[#C2410C] transition-colors"
                        >
                          {project.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-neutral-700 leading-relaxed line-clamp-3">
                        {project.description}
                      </p>
                    </div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors"
                    >
                      <span>View Project</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Process Sequence */}
      <section className="py-20 lg:py-28 bg-[#F5F4F0] border-t border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-medium text-[#C2410C] mb-3">12-Stage Workflow</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D0D0D]">
              From enquiry and site inspection through tracked build and handover
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 border-t border-[#D7D4CB] pt-10">
            {PROCESS_STEPS.map((step) => (
              <div key={step.number} className="space-y-3">
                <p className="font-mono text-sm font-medium text-[#C2410C] tabular-nums">
                  {step.number}.
                </p>
                <h3 className="font-display text-lg font-bold text-[#0D0D0D]">
                  {step.title}
                </h3>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6">
            <Link
              to="/process"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors"
            >
              <span>View Full 12-Stage Workflow &amp; FAQ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/portal"
              className="text-sm font-medium text-neutral-600 hover:text-[#C2410C] transition-colors"
            >
              Customer Portal Preview →
            </Link>
          </div>
        </div>
      </section>

      {/* Direct Conversion Band */}
      <section className="bg-[#0D0D0D] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#FB923C] mb-3">
                {SITE_CONFIG.address}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                Have plans, rough measurements, or a renovation brief ready?
              </h2>
              <p className="text-base text-neutral-300 leading-relaxed max-w-xl">
                Submit your project details online to receive a reference number immediately, or
                reach Dynamite Carpentry PTY Ltd directly on {SITE_CONFIG.phoneDisplay} or WhatsApp.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                to="/quote"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[48px]"
              >
                <span>Request a Written Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-white/25 text-white text-sm font-medium hover:border-white hover:bg-white/10 transition-colors min-h-[44px] tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{SITE_CONFIG.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-white/25 text-white text-sm font-medium hover:border-white hover:bg-white/10 transition-colors min-h-[44px]"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
