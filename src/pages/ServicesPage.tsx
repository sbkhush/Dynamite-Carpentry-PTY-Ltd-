import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { FAQS, SERVICES } from '../data/servicesData';

export function ServicesPage() {
  const { hash } = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  return (
    <>
      <SeoHead
        title="Carpentry Services"
        description="Explore structural framing, hardwood decking, bespoke pergolas, interior joinery, exterior cladding, and renovation carpentry from Dynamite Carpentry PTY Ltd."
        path="/services"
      />

      {/* Page Header */}
      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Services</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Complete structural and finishing carpentry packages
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Every scope is quoted transparently with nominated timber species, fixing grades, and
            clear inclusions before work begins.
          </p>

          <nav aria-label="Jump to service" className="mt-10 flex flex-wrap gap-2">
            {SERVICES.map((service) => (
              <a
                key={service.id}
                href={`#${service.id}`}
                className="px-4 py-2 text-xs sm:text-sm font-medium border border-white/20 text-neutral-200 hover:border-[#EA580C] hover:text-white transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center"
              >
                {service.number}. {service.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Detailed Service Rows */}
      <section className="bg-white divide-y divide-[#E2E0D9]">
        {SERVICES.map((service, index) => {
          const reversed = index % 2 === 1;
          return (
            <article
              key={service.id}
              id={service.id}
              className="scroll-mt-20 py-16 lg:py-24"
            >
              <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                  {service.image ? (
                    <div
                      className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}
                    >
                      <div className="h-full aspect-[4/3] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-[#141414]">
                        <SafeImage
                          src={service.image}
                          alt={service.imageAlt || service.title}
                          className="w-full h-full object-cover"
                          fallbackLabel={service.title}
                        />
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`lg:col-span-6 bg-[#0D0D0D] text-white p-8 lg:p-12 flex flex-col justify-between ${
                        reversed ? 'lg:order-2' : ''
                      }`}
                    >
                      <p className="font-mono text-sm text-[#FB923C] tabular-nums">{service.number}</p>
                      <div>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold mb-4">
                          {service.title}
                        </h3>
                        <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                          Coordinated carpentry support tailored to residential renovations,
                          structural alterations, and phased lock-up packages.
                        </p>
                      </div>
                    </div>
                  )}

                  <div
                    className={`lg:col-span-6 flex flex-col justify-between ${
                      reversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div>
                      <p className="font-mono text-xs text-[#C2410C] mb-2 tabular-nums">
                        {service.number} / Service Scope
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0D0D0D] mb-4">
                        {service.title}
                      </h2>
                      <p className="text-base text-neutral-700 leading-relaxed mb-8">
                        {service.description}
                      </p>

                      <div className="mb-8">
                        <h3 className="font-display text-sm font-semibold text-[#0D0D0D] mb-3">
                          Typical Scope Items
                        </h3>
                        <ul className="space-y-2.5">
                          {service.scopes.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-sm text-neutral-800 leading-relaxed"
                            >
                              <Check className="w-4 h-4 text-[#C2410C] mt-0.5 shrink-0" aria-hidden="true" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-5 border-t border-[#E2E0D9]">
                        <h3 className="text-xs font-semibold text-neutral-600 mb-1.5">
                          Commonly Specified Materials
                        </h3>
                        <p className="text-sm text-neutral-800">
                          {service.materials.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-[#E2E0D9]">
                      <Link
                        to={`/quote?service=${encodeURIComponent(service.title)}`}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors whitespace-nowrap min-h-[44px]"
                      >
                        <span>Quote {service.title}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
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
