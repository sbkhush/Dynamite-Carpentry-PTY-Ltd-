import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import {
  BEFORE_AFTER_COMPARISONS,
  PROJECT_REFERENCES,
} from '../data/servicesData';

const CATEGORIES = ['All', 'Decking', 'Framing', 'Pergolas', 'Joinery', 'Cladding', 'Renovations'] as const;

export function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered =
    selectedCategory === 'All'
      ? PROJECT_REFERENCES
      : PROJECT_REFERENCES.filter((p) => p.category === selectedCategory);

  return (
    <>
      <SeoHead
        title="Project & Before/After Gallery"
        description="Explore interactive before and after renovation comparisons and architectural carpentry reference visuals from Dynamite Carpentry PTY Ltd."
        path="/gallery"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Gallery</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Before &amp; after transformations and carpentry reference gallery
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Drag the comparison slider below to inspect typical framing-to-finish transformation
            stages, and browse architectural visuals grouped by discipline.
          </p>
        </div>
      </section>

      {/* Transparency Notice */}
      <section className="bg-[#F5F4F0] border-b border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-4 flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
          <Info className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong className="text-[#0D0D0D]">Photo Authenticity Notice:</strong> Images currently
            displayed in this gallery are <strong>illustrative stock visuals</strong> showing
            typical finishes and construction stages — they are not represented as completed
            Dynamite Carpentry PTY Ltd projects. Authentic site photographs will be published here
            as company projects are approved for display.
          </p>
        </div>
      </section>

      {/* Interactive Before / After Comparison */}
      <section className="py-16 lg:py-24 bg-white border-b border-[#E2E0D9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {BEFORE_AFTER_COMPARISONS.map((pair) => (
            <div key={pair.id} className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#C2410C] mb-2">
                    Interactive Comparison · {pair.category}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                    {pair.title}
                  </h2>
                </div>
                <Link
                  to={`/services/${pair.serviceSlug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors whitespace-nowrap"
                >
                  <span>View Service Scope</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <BeforeAfterSlider
                beforeImage={pair.beforeImage}
                afterImage={pair.afterImage}
                beforeAlt={pair.beforeAlt}
                afterAlt={pair.afterAlt}
                beforeLabel={pair.beforeLabel}
                afterLabel={pair.afterLabel}
              />

              <p className="text-xs text-neutral-600 max-w-3xl leading-relaxed">{pair.caption}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Filterable Reference Visual Grid */}
      <section className="py-16 lg:py-24 bg-[#F5F4F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                Reference visuals by category
              </h2>
              <p className="text-sm text-neutral-600 mt-1">
                All images labelled illustrative unless marked as authentic company site photography.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery by category">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 text-xs font-semibold border transition-colors min-h-[38px] ${
                      active
                        ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                        : 'bg-white text-neutral-700 border-[#CFCBC2] hover:border-[#0D0D0D]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filtered.map((item) => (
              <article key={item.id} className="bg-white border border-[#E2E0D9] flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#141414]">
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt || item.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={item.title}
                  />
                  <span className="absolute bottom-2.5 left-2.5 bg-[#0D0D0D]/85 text-white px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
                    Illustrative Visual
                  </span>
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-xs text-neutral-600 mb-1.5">{item.category} · {item.serviceLink}</p>
                    <h3 className="font-display text-lg font-bold text-[#0D0D0D] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-neutral-700 leading-relaxed">{item.summary}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E2E0D9] flex items-center justify-between gap-3">
                    <Link
                      to={`/services/${item.serviceSlug}`}
                      className="text-xs font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors"
                    >
                      View Service →
                    </Link>
                    <Link
                      to={`/quote?service=${encodeURIComponent(item.serviceLink)}`}
                      className="text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors"
                    >
                      Request Quote
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
