import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found"
        description="The requested page could not be found on Dynamite Carpentry PTY Ltd."
      />
      <section className="py-24 lg:py-32 bg-[#F5F4F0] min-h-[65vh] flex items-center">
        <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-sm text-[#C2410C] mb-3">404</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0D0D0D] mb-4">
            Page not found
          </h1>
          <p className="text-base text-neutral-700 leading-relaxed mb-8">
            The page you tried to open may have moved or does not exist. Use the links below to
            return to the site.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
            >
              <span>Return Home</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center px-5 py-3 border border-[#0D0D0D] text-[#0D0D0D] text-sm font-semibold hover:bg-[#0D0D0D] hover:text-white transition-colors min-h-[44px]"
            >
              View Services
            </Link>
            <Link
              to="/quote"
              className="inline-flex items-center px-5 py-3 border border-[#D7D4CB] text-[#0D0D0D] text-sm font-medium hover:border-[#0D0D0D] transition-colors min-h-[44px]"
            >
              Request Quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
