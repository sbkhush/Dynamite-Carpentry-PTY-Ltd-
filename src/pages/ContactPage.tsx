import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';

export function ContactPage() {
  return (
    <>
      <SeoHead
        title={`Contact Us | ${SITE_CONFIG.companyName}`}
        description={`Contact Dynamite Carpentry PTY Ltd at ${SITE_CONFIG.address} or call ${SITE_CONFIG.phoneDisplay}. Direct WhatsApp, email, Google Maps directions, and online quotes.`}
        path="/contact"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Contact</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Direct ways to reach Dynamite Carpentry PTY Ltd
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Based at {SITE_CONFIG.address}. Call or message on WhatsApp for quick scheduling
            checks, or submit your full project scope through the online quote form.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F5F4F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Direct Channels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-[#E2E0D9] p-8 flex flex-col justify-between">
              <div>
                <Phone className="w-6 h-6 text-[#C2410C] mb-4" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-2">Phone</h2>
                <p className="text-sm text-neutral-600 mb-4">
                  Direct voice calls during business hours for quote enquiries and site bookings.
                </p>
                <p className="font-mono text-lg font-semibold text-[#0D0D0D] tabular-nums">
                  {SITE_CONFIG.phoneDisplay}
                </p>
              </div>
              <a
                href={SITE_CONFIG.phoneHref}
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0D0D0D] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors min-h-[44px]"
              >
                <span>Call {SITE_CONFIG.phoneDisplay}</span>
              </a>
            </div>

            <div className="bg-white border border-[#E2E0D9] p-8 flex flex-col justify-between">
              <div>
                <MessageSquare className="w-6 h-6 text-[#C2410C] mb-4" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-2">WhatsApp</h2>
                <p className="text-sm text-neutral-600 mb-4">
                  Fastest way to share site photos, sketches, rough measurements, or quick questions.
                </p>
                <p className="text-sm font-medium text-[#0D0D0D] tabular-nums">
                  +61 490 076 650
                </p>
              </div>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
              >
                <span>Open WhatsApp</span>
              </a>
            </div>

            <div className="bg-white border border-[#E2E0D9] p-8 flex flex-col justify-between">
              <div>
                <Mail className="w-6 h-6 text-[#C2410C] mb-4" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-2">Email</h2>
                <p className="text-sm text-neutral-600 mb-4">
                  Send PDF plans, tender schedules, or architectural drawings for detailed pricing.
                </p>
                <p className="text-sm font-medium text-[#0D0D0D] break-all">
                  {SITE_CONFIG.email}
                </p>
              </div>
              <a
                href={`mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
                  'Carpentry Quote Inquiry — Dynamite Carpentry PTY Ltd'
                )}`}
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#0D0D0D] text-[#0D0D0D] text-sm font-semibold hover:bg-[#0D0D0D] hover:text-white transition-colors min-h-[44px]"
              >
                <span>Send Email</span>
              </a>
            </div>
          </div>

          {/* Location + Embedded Google Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 bg-white border border-[#E2E0D9] p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#C2410C] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0D0D0D] mb-1">
                      Registered Address
                    </h2>
                    <p className="text-sm text-neutral-800 font-medium">{SITE_CONFIG.address}</p>
                    <a
                      href={SITE_CONFIG.mapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412]"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-6 border-t border-[#E2E0D9]">
                  <Clock className="w-5 h-5 text-[#C2410C] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0D0D0D] mb-1">
                      Operating Hours
                    </h2>
                    <p className="text-sm text-neutral-700 leading-relaxed">{SITE_CONFIG.hours}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E2E0D9]">
                  <h2 className="font-display text-base font-bold text-[#0D0D0D] mb-1">
                    Service Region
                  </h2>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {SITE_CONFIG.serviceArea}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-[#E2E0D9]">
                <Link
                  to="/quote"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
                >
                  <span>Submit Online Quote Form</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E0D9] overflow-hidden min-h-[340px] flex flex-col">
              <div className="px-5 py-3 bg-[#0D0D0D] text-white flex items-center justify-between gap-4">
                <span className="text-xs font-mono uppercase tracking-wider">
                  Location Map · Werribee, VIC
                </span>
                <a
                  href={SITE_CONFIG.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#FB923C] hover:text-white inline-flex items-center gap-1"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <iframe
                title="Map showing 55 Rubus Walk, Werribee, VIC, Australia"
                src={SITE_CONFIG.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full flex-1 min-h-[320px] border-0"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
