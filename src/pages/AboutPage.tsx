import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Phone } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';
import { IMAGES } from '../data/servicesData';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us"
        description="Learn how Dynamite Carpentry PTY Ltd approaches structural framing, decking, outdoor living, cladding, and interior joinery with care and clarity."
        path="/about"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">About</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Carpentry built around accuracy, honest pricing, and respect for every site
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Dynamite Carpentry PTY Ltd partners with homeowners, renovators, and builders on
            structural and finishing timber work where straight lines and durable detailing matter.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-7">
              <div className="h-full aspect-[16/9] lg:aspect-auto lg:min-h-[420px] overflow-hidden bg-[#141414]">
                <SafeImage
                  src={IMAGES.workshop}
                  alt="Hardwood timber lengths, steel framing square, and chisels arranged on a black carpentry workbench"
                  className="w-full h-full object-cover"
                  fallbackLabel="Dynamite Carpentry Workshop"
                />
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0D0D0D]">
                Good work starts before the first cut
              </h2>
              <p className="text-base text-neutral-700 leading-relaxed">
                Most costly carpentry issues begin with rushed set-out, underspecified fasteners,
                or unclear scope notes. We take the time to review plans, verify site conditions,
                and align material choices to indoor or coastal outdoor exposure.
              </p>
              <p className="text-base text-neutral-700 leading-relaxed">
                Whether framing a residential extension, constructing a hardwood deck, or fitting
                internal joinery, our goal is straightforward communication and clean execution.
              </p>
              <div className="pt-4 border-t border-[#E2E0D9] text-sm text-neutral-600 space-y-1">
                <p className="font-semibold text-[#0D0D0D]">Location &amp; Service Coverage</p>
                <p>{SITE_CONFIG.address}</p>
                <p>{SITE_CONFIG.serviceArea}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F5F4F0] border-y border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0D0D0D] mb-10">
            Operating principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-[#E2E0D9] p-8">
              <p className="font-mono text-xs text-[#C2410C] mb-3">01.</p>
              <h3 className="font-display text-lg font-bold text-[#0D0D0D] mb-2">
                No Inflated Promises
              </h3>
              <p className="text-sm text-neutral-700 leading-relaxed">
                We quote realistic start windows and clear scopes rather than making rushed
                commitments that slip on site.
              </p>
            </div>
            <div className="bg-white border border-[#E2E0D9] p-8">
              <p className="font-mono text-xs text-[#C2410C] mb-3">02.</p>
              <h3 className="font-display text-lg font-bold text-[#0D0D0D] mb-2">
                Proper Fixings &amp; Clearances
              </h3>
              <p className="text-sm text-neutral-700 leading-relaxed">
                From H3/H4 outdoor subframes to drained facade cavities and 316 stainless fixings,
                details hidden behind the timber receive the same attention as visible faces.
              </p>
            </div>
            <div className="bg-white border border-[#E2E0D9] p-8">
              <p className="font-mono text-xs text-[#C2410C] mb-3">03.</p>
              <h3 className="font-display text-lg font-bold text-[#0D0D0D] mb-2">
                Direct Accountability
              </h3>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Clients and builders speak directly with the people scoping and delivering the
                carpentry work, from initial site measure through handover.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0D0D0D] mb-2">
              Discuss an upcoming carpentry job
            </h2>
            <p className="text-sm text-neutral-700">
              Send your scope online or connect directly via phone or WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/quote"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
            >
              <span>Request Quote</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#D7D4CB] text-[#0D0D0D] text-sm font-medium hover:border-[#0D0D0D] transition-colors min-h-[44px] tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>{SITE_CONFIG.phoneDisplay}</span>
            </a>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#D7D4CB] text-[#0D0D0D] text-sm font-medium hover:border-[#0D0D0D] transition-colors min-h-[44px]"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
