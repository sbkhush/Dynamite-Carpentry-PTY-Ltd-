import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms of Use"
        description="Website terms of use and quote estimate conditions for Dynamite Carpentry PTY Ltd."
        path="/terms"
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-xs font-medium text-[#C2410C]">Legal</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0D0D0D]">
            Terms of Use &amp; Quote Notice
          </h1>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Information and reference scopes published on this website are provided for general
            guidance regarding carpentry services offered by {SITE_CONFIG.companyName}.
          </p>
          <h2 className="font-display text-xl font-bold text-[#0D0D0D] pt-4">
            Quotes &amp; Pricing
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Submitting an online quote request does not constitute a binding contract or fixed
            price. Formal written quotes are issued following review of approved plans, material
            selections, and (where required) an on-site inspection.
          </p>
          <h2 className="font-display text-xl font-bold text-[#0D0D0D] pt-4">
            Timber &amp; Natural Materials
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Natural hardwood and softwood timbers exhibit natural grain, colour, and seasonal
            movement characteristics. Maintenance guidance is provided upon handover.
          </p>
          <h2 className="font-display text-xl font-bold text-[#0D0D0D] pt-4">
            Regulated Specialist Trades
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            {SITE_CONFIG.licensedTradesNotice}
          </p>
          <p className="text-xs text-neutral-500 pt-2">
            {SITE_CONFIG.companyName} · {SITE_CONFIG.address} · {SITE_CONFIG.phoneDisplay}
          </p>
        </div>
      </section>
    </>
  );
}
