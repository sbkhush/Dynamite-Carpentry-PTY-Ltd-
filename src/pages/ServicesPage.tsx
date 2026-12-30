import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Info } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';
import { FAQS, SERVICE_GROUPS, ServiceGroup, SERVICES } from '../data/servicesData';

export function ServicesPage() {
  const [selectedGroup, setSelectedGroup] = useState<'All' | ServiceGroup>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const visibleServices =
    selectedGroup === 'All'
      ? SERVICES
      : SERVICES.filter((service) => service.group === selectedGroup);

  return (
    <>
      <SeoHead
        title={`Carpentry & Renovation Services | ${SITE_CONFIG.companyName}`}
        description="Explore all 16 carpentry and renovation services plus coordinated licensed electrical and plumbing subcontractors from Dynamite Carpentry PTY Ltd in Werribee, VIC."
        path="/services"
      />

      {/* Page Header */}
      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">
            Services · {SITE_CONFIG.serviceArea}
          </p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            16 carpentry &amp; renovation disciplines, one coordinated delivery standard
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Every scope is quoted transparently with nominated materials, fixings, GST, and clear
            inclusions before work begins.
          </p>

          {/* Interactive category filter */}
          <div
            className="mt-10 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter services by stage or group"
          >
            {(['All', ...SERVICE_GROUPS] as const).map((group) => {
              const active = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedGroup(group)}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap min-h-[40px] ${
                    active
                      ? 'bg-[#C2410C] border-[#C2410C] text-white'
                      : 'border-white/20 text-neutral-200 hover:border-[#EA580C] hover:text-white'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Licensed Subcontractor Notice */}
      <section className="bg-[#F5F4F0] border-b border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-4 flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
          <Info className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
          <p>{SITE_CONFIG.licensedTradesNotice}</p>
        </div>
      </section>

      {/* Service Catalogue Grid */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {visibleServices.map((service) => (
              <article
                key={service.id}
                id={service.id}
                className="flex flex-col border border-[#E2E0D9] bg-[#F5F4F0] scroll-mt-24"
              >
                {service.image ? (
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#141414]">
                    <SafeImage
                      src={service.image}
                      alt={service.imageAlt || service.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={service.title}
                    />
                    {service.illustrativePhoto && (
                      <span className="absolute bottom-2 left-2 bg-[#0D0D0D]/80 text-white px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
                        Illustrative
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-[#0D0D0D] text-white p-6 flex flex-col justify-between">
                    <p className="font-mono text-xs text-[#FB923C] tabular-nums">
                      {service.number} / {service.group}
                    </p>
                    <p className="font-display text-xl font-bold leading-snug">
                      {service.title}
                    </p>
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="font-mono text-xs text-neutral-600 mb-2 tabular-nums">
                      {service.number} · {service.group}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-2">
                      {service.title}
                    </h2>
                    <p className="text-sm text-neutral-700 leading-relaxed mb-4">
                      {service.summary}
                    </p>
                    {service.licensedTradeNotice && (
                      <p className="text-xs text-[#9A3412] leading-relaxed mb-4">
                        Arranged via appropriately licensed independent subcontractors.
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E2E0D9] flex items-center justify-between gap-4">
                    <Link
                      to={`/services/${service.id}`}
                      className="text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors inline-flex items-center gap-1"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/quote?service=${encodeURIComponent(service.title)}`}
                      className="text-sm font-medium text-[#C2410C] hover:text-[#9A3412] transition-colors whitespace-nowrap"
                    >
                      Quote →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Accessible FAQ Accordion */}
      <section className="py-20 lg:py-24 bg-[#F5F4F0] border-t border-[#E2E0D9]">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#C2410C] mb-2">Questions</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0D0D0D]">
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-[#D7D4CB] border-y border-[#D7D4CB]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              const panelId = `faq-panel-${idx}`;
              const buttonId = `faq-btn-${idx}`;
              return (
                <div key={faq.question}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-5 flex items-center justify-between gap-6 text-left text-base font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors min-h-[44px]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-neutral-600 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="pb-6 pr-8 text-sm sm:text-base text-neutral-700 leading-relaxed"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
