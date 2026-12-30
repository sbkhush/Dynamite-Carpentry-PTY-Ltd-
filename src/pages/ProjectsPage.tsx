import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { PROJECT_REFERENCES, ProjectReference } from '../data/servicesData';

const CATEGORIES = ['All', 'Decking', 'Framing', 'Pergolas', 'Joinery', 'Cladding', 'Renovations'] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('category');
  const validInitial: CategoryFilter = CATEGORIES.includes(initialParam as CategoryFilter)
    ? (initialParam as CategoryFilter)
    : 'All';

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(validInitial);
  const [selectedProject, setSelectedProject] = useState<ProjectReference | null>(null);

  useEffect(() => {
    const param = searchParams.get('category');
    if (param && CATEGORIES.includes(param as CategoryFilter)) {
      setActiveCategory(param as CategoryFilter);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const handleSelectCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filtered =
    activeCategory === 'All'
      ? PROJECT_REFERENCES
      : PROJECT_REFERENCES.filter((item) => item.category === activeCategory);

  return (
    <>
      <SeoHead
        title="Reference Projects & Scopes"
        description="Browse representative structural framing, hardwood decking, pergola, exterior cladding, and interior joinery scopes from Dynamite Carpentry PTY Ltd."
        path="/projects"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Projects &amp; Scopes</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Reference carpentry builds and scope standards
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Representative scopes across residential decks, engineered framing, pergolas,
            interior joinery, and exterior facades — select any entry to inspect deliverables.
          </p>

          {/* Interactive category filter controls */}
          <div
            role="group"
            aria-label="Filter projects by category"
            className="mt-10 flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  aria-pressed={isSelected}
                  className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                    isSelected
                      ? 'bg-[#C2410C] text-white border border-[#C2410C]'
                      : 'bg-transparent text-neutral-300 border border-white/25 hover:border-white hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F5F4F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-neutral-600 mb-8 tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'scope' : 'scopes'}
            {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="flex flex-col bg-white border border-[#E2E0D9] group"
              >
                {project.image ? (
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#141414]">
                    <SafeImage
                      src={project.image}
                      alt={project.imageAlt || project.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackLabel={project.title}
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#0D0D0D]/80 text-white px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
                      Illustrative Visual
                    </span>
                  </div>
                ) : (
                  <div className="aspect-[4/3] bg-[#0D0D0D] text-white p-8 flex flex-col justify-between">
                    <p className="text-xs font-mono text-[#FB923C]">{project.category}</p>
                    <p className="font-display text-2xl font-bold leading-tight">{project.title}</p>
                    <p className="text-xs text-neutral-400">Specification Breakdown</p>
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-xs text-neutral-600 mb-2">{project.scopeLabel}</p>
                    <h2 className="font-display text-lg font-bold text-[#0D0D0D] mb-2 leading-snug">
                      {project.title}
                    </h2>
                    <p className="text-sm text-neutral-700 leading-relaxed mb-4">
                      {project.summary}
                    </p>
                    <p className="text-xs text-neutral-600">{project.materialSpec}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E2E0D9] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      Inspect Deliverables
                    </button>
                    <Link
                      to={`/services/${project.serviceSlug}`}
                      className="text-sm font-medium text-[#C2410C] hover:text-[#9A3412] transition-colors whitespace-nowrap"
                    >
                      Service details →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Accessible Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative w-full max-w-2xl bg-white text-[#141414] border border-[#E2E0D9] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#E2E0D9]">
              <p className="text-xs font-medium text-[#C2410C]">{selectedProject.scopeLabel}</p>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close scope details"
                className="inline-flex items-center justify-center w-10 h-10 border border-[#E2E0D9] text-[#0D0D0D] hover:border-[#0D0D0D] transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {selectedProject.image && (
              <div className="aspect-[16/9] bg-[#141414] overflow-hidden">
                <SafeImage
                  src={selectedProject.image}
                  alt={selectedProject.imageAlt || selectedProject.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={selectedProject.title}
                />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h2
                  id="project-modal-title"
                  className="font-display text-2xl font-bold text-[#0D0D0D] mb-3"
                >
                  {selectedProject.title}
                </h2>
                <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                  {selectedProject.summary}
                </p>
              </div>

              <div>
                <h3 className="font-display text-sm font-semibold text-[#0D0D0D] mb-3">
                  Key Carpentry Deliverables
                </h3>
                <ul className="space-y-2">
                  {selectedProject.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2.5 text-sm text-neutral-800">
                      <Check className="w-4 h-4 text-[#C2410C] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E2E0D9] space-y-1">
                <p className="text-xs font-semibold text-neutral-600">Material Specification</p>
                <p className="text-sm text-neutral-800">{selectedProject.materialSpec}</p>
                <p className="text-xs text-neutral-500 pt-2">{selectedProject.note}</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/quote?service=${encodeURIComponent(selectedProject.serviceLink)}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
                >
                  <span>Request a Similar Quote</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex items-center justify-center px-5 py-3 border border-[#D7D4CB] text-[#0D0D0D] text-sm font-medium hover:border-[#0D0D0D] transition-colors min-h-[44px]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
