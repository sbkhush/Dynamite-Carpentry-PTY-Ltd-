import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FAQS, PROCESS_STEPS } from '../data/servicesData';

export function ProcessPage() {
  return (
    <>
      <SeoHead
        title="Our Build Process"
        description="See how Dynamite Carpentry PTY Ltd manages site assessment, written quoting, timber procurement, clean on-site execution, and final handover."
        path="/process"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Process</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Clear steps from first inquiry to handover
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            No guesswork on timber grades, hardware specs, or site expectations. Every stage is
            documented plainly so you know what happens next.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="divide-y divide-[#E2E0D9] border-t border-[#E2E0D9]">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.number}
                className="py-10 lg:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start"
              >
                <p className="md:col-span-2 font-mono text-lg font-medium text-[#C2410C] tabular-nums">
                  {step.number}.
                </p>
                <h2 className="md:col-span-4 font-display text-2xl font-bold text-[#0D0D0D]">
                  {step.title}
                </h2>
                <p className="md:col-span-6 text-base text-neutral-700 leading-relaxed">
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
                Written Inclusions
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Quotes clearly separate labour, material grades, fasteners, and any site
                exclusions such as excavation, council approvals, or painting.
              </p>
            </div>
            <div className="bg-white border border-[#E2E0D9] p-8">
              <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-3">
                Site Discipline
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Daily pack-down around lived-in homes, careful timber storage off damp ground, and
                practical safety precautions for everyone on site.
              </p>
            </div>
            <div className="bg-white border border-[#E2E0D9] p-8">
              <h2 className="font-display text-xl font-bold text-[#0D0D0D] mb-3">
                Material Care Guidance
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                At handover, we share honest maintenance guidance covering oil recoating windows,
                drainage clearance, and seasonal timber movement.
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

          <div className="mt-12">
            <Link
              to="/quote"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
            >
              <span>Start Your Quote Request</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
