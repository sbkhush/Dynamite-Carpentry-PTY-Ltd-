import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../config/siteConfig';

export function PrivacyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description="How Dynamite Carpentry PTY Ltd collects, uses, and protects quote request information."
        path="/privacy"
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-xs font-medium text-[#C2410C]">Legal</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0D0D0D]">
            Privacy Policy
          </h1>
          <p className="text-sm text-neutral-700 leading-relaxed">
            {SITE_CONFIG.companyName} collects only the information you choose to provide when
            submitting a quote request or contacting us directly (such as your name, phone number,
            email address, suburb/postcode, and project description).
          </p>
          <h2 className="font-display text-xl font-bold text-[#0D0D0D] pt-4">
            How we use your information
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Submitted details are stored securely and used solely to review your carpentry inquiry,
            arrange site measures, prepare written quotes, and communicate about your project. We
            never sell, rent, or trade personal information to third parties.
          </p>
          <h2 className="font-display text-xl font-bold text-[#0D0D0D] pt-4">
            Access &amp; removal requests
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            To request access to or deletion of your submitted quote record, email{' '}
            <a href={`mailto:${SITE_CONFIG.email}`} className="underline text-[#C2410C]">
              {SITE_CONFIG.email}
            </a>{' '}
            or call{' '}
            <a href={SITE_CONFIG.phoneHref} className="underline text-[#C2410C] tabular-nums">
              {SITE_CONFIG.phoneDisplay}
            </a>{' '}
            with your quote reference code.
          </p>
          <p className="text-xs text-neutral-500 pt-2">
            {SITE_CONFIG.companyName} · {SITE_CONFIG.address}
          </p>
        </div>
      </section>
    </>
  );
}
