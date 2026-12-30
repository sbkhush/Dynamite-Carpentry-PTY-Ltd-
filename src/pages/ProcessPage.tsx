import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';
import { FAQS, PROCESS_STEPS_12 } from '../data/servicesData';

export function ProcessPage() {
  return (
    <>
      <SeoHead
        title={`Our 12-Stage Process | ${SITE_CONFIG.companyName}`}
        description="See how Dynamite Carpentry PTY Ltd manages projects across 12 structured stages from customer enquiry and site inspection to completion, invoicing, and payment tracking."
        path="/process"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">12-Stage Project Workflow</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Transparent tracking from first enquiry to final payment
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Every project follows a structured 12-stage lifecycle managed inside Dynamite
            Workspace so homeowners, builders, and our site teams always know what happens next.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="divide-y divide-[#E2E0D9] border-y border-[#E2E0D9]">
            {PROCESS_STEPS_12.map((step) => (
              <div
                key={step.number}
                className="py-7 lg:py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-2 flex items-center gap-3">
                  <span className="font-mono text-base font-medium text-[#C2410C] tabular-nums">
                    {step.number}
                  </span>
                  <span className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                    {step.phase}
                  </span>
                </div>
                <h2 className="md:col-span-4 font-display text-xl font-bold text-[#0D0D0D]">
                  {step.title}
                </h2>
                <p className="md:col-span-6 text-sm sm:text-base text-neutral-700 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F5F4F0] border-t border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white border border-[#E2E0D9] p-8">
              <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-3">
                Written Inclusions &amp; GST
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Quotes separate carpentry labour, materials, licensed subcontractor allowances, GST,
                and explicit site exclusions prior to approval.
              </p>
            </div>
            <div className="bg-white border border-[#E2E0D9] p-8">
              <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-3">
                Coordinated Licensed Trades
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Where electrical or plumbing work is required, we schedule appropriately licensed
                independent subcontractors cleanly around framing and lockup milestones.
              </p>
            </div>
            <div className="bg-white border border-[#E2E0D9] p-8">
              <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-3">
                Clean Handover &amp; Records
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Site waste cleared, quality checklist verified, and invoices reconciled transparently
                against recorded payments.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white border-t border-[#E2E0D9]">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D] mb-8">
            Common scoping questions
          </h2>
          <div className="space-y-8">
            {FAQS.map((faq) => (
              <div key={faq.question} className="pb-6 border-b border-[#E2E0D9] last:border-b-0">
                <h3 className="font-display text-lg font-semibold text-[#0D0D0D] mb-2">
                  {faq.question}
                </h3>
                <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              to="/quote"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
            >
              <span>Start Your Quote Request</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-6 py-3.5 border border-[#0D0D0D] text-[#0D0D0D] text-sm font-semibold hover:bg-[#0D0D0D] hover:text-white transition-colors min-h-[44px]"
            >
              Contact {SITE_CONFIG.phoneDisplay}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
