import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Info, MessageSquare, Phone } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';
import { getServiceById, SERVICES } from '../data/servicesData';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const service = getServiceById(slug);

  if (!service) {
    return (
      <section className="py-24 bg-[#F5F4F0] min-h-[60vh]">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center space-y-5">
          <p className="text-xs font-mono uppercase tracking-wider text-[#C2410C]">Service Not Found</p>
          <h1 className="font-display text-3xl font-bold text-[#0D0D0D]">
            We could not locate that service page
          </h1>
          <p className="text-sm text-neutral-700">
            Browse our complete catalogue of 16 carpentry and renovation services plus coordinated
            licensed partner trades.
          </p>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>View All Services</span>
          </Link>
        </div>
      </section>
    );
  }

  const related = SERVICES.filter((s) => s.group === service.group && s.id !== service.id).slice(0, 3);

  return (
    <>
      <SeoHead
        title={`${service.title} | ${SITE_CONFIG.companyName}`}
        description={`${service.summary} Servicing Werribee, Melbourne West & Greater Victoria. Call ${SITE_CONFIG.phoneDisplay}.`}
        path={`/services/${service.id}`}
      />

      <section className="bg-[#0D0D0D] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to All Services</span>
          </Link>
          <p className="text-xs font-mono text-[#FB923C] mb-3 tabular-nums">
            {service.number} / {service.group}
          </p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            {service.title}
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            {service.summary}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-8">
              {service.image && (
                <figure className="space-y-2">
                  <div className="aspect-[16/9] overflow-hidden bg-[#141414] border border-[#E2E0D9]">
                    <SafeImage
                      src={service.image}
                      alt={service.imageAlt || service.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={service.title}
                    />
                  </div>
                  {service.illustrativePhoto && (
                    <figcaption className="text-xs text-neutral-500">
                      Illustrative visual example showing typical scope finish — not represented as a completed Dynamite Carpentry project photo.
                    </figcaption>
                  )}
                </figure>
              )}

              <div>
                <h2 className="font-display text-2xl font-bold text-[#0D0D0D] mb-4">Overview</h2>
                <p className="text-base text-neutral-700 leading-relaxed">{service.description}</p>
              </div>

              {service.licensedTradeNotice && (
                <div className="bg-[#F5F4F0] border border-[#E2E0D9] p-5 flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-sm text-neutral-800 leading-relaxed">
                    <p className="font-semibold text-[#0D0D0D] mb-1">Licensed Subcontractor Notice</p>
                    <p>{service.licensedTradeNotice}</p>
                  </div>
                </div>
              )}

              <div>
                <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-4">
                  Typical Scope Inclusions
                </h2>
                <ul className="space-y-3 border-t border-[#E2E0D9] pt-4">
                  {service.scopes.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-neutral-800">
                      <Check className="w-4 h-4 text-[#C2410C] shrink-0 mt-1" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E2E0D9]">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2">
                    Common Materials
                  </h3>
                  <p className="text-sm text-neutral-800 leading-relaxed">
                    {service.materials.join(' · ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2">
                    Scheduling &amp; Timing
                  </h3>
                  <p className="text-sm text-neutral-800 leading-relaxed">{service.timelineNote}</p>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="bg-[#0D0D0D] text-white p-8 space-y-5">
                <p className="text-xs font-mono uppercase tracking-wider text-[#FB923C]">
                  Get a Written Quote
                </p>
                <h2 className="font-display text-2xl font-bold">
                  Request pricing for {service.title}
                </h2>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Based in Werribee, VIC and servicing Melbourne West and Greater Victoria. Share
                  plans, rough dimensions, or site photos for a clear written quotation.
                </p>
                <div className="space-y-3 pt-2">
                  <Link
                    to={`/quote?service=${encodeURIComponent(service.title)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
                  >
                    <span>Quote {service.title}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
                      href={buildWhatsAppUrl(
                        `Hello Dynamite Carpentry PTY Ltd, I would like to enquire about ${service.title}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-white/25 text-white text-sm font-medium hover:border-white transition-colors min-h-[44px]"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

              {related.length > 0 && (
                <div className="bg-[#F5F4F0] border border-[#E2E0D9] p-6 sm:p-8 space-y-4">
                  <h3 className="font-display text-lg font-bold text-[#0D0D0D]">
                    Related in {service.group}
                  </h3>
                  <ul className="divide-y divide-[#E2E0D9]">
                    {related.map((item) => (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          to={`/services/${item.id}`}
                          className="group flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="font-display text-sm font-semibold text-[#0D0D0D] group-hover:text-[#C2410C] transition-colors">
                              {item.title}
                            </p>
                            <p className="text-xs text-neutral-600 mt-0.5 line-clamp-1">
                              {item.summary}
                            </p>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 text-neutral-400 group-hover:text-[#C2410C] shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
