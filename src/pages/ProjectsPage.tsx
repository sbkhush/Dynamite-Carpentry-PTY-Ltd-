import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { listPublishedPortfolioProjects } from '../lib/portfolioService';
import { filterPublicPortfolioProjects, PortfolioProject } from '../types/portfolio';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const param = searchParams.get('category');
    setActiveCategory(param || 'All');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    listPublishedPortfolioProjects()
      .then((items) => {
        if (!cancelled) setProjects(items);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load completed projects right now. Please try again shortly.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      if (p.category) set.add(p.category);
    }
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [projects]);

  const filtered = useMemo(
    () =>
      filterPublicPortfolioProjects(projects, {
        category: activeCategory,
        search,
      }),
    [projects, activeCategory, search]
  );

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <>
      <SeoHead
        title="Completed Projects"
        description="Explore verified, completed carpentry, lockup, decking, pergola, cladding, and renovation projects delivered by Dynamite Carpentry PTY Ltd across Werribee & Victoria."
        path="/projects"
      />

      <section className="bg-[#0D0D0D] text-white py-16 lg:py-24 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Project Portfolio</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-5">
            Completed carpentry builds &amp; renovations
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
            Every entry below is an approved, completed project published directly by Dynamite
            Carpentry PTY Ltd with genuine site photography.
          </p>

          {projects.length > 0 && (
            <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-2"
              >
                {availableCategories.map((category) => {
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

              <div className="relative w-full lg:w-72 shrink-0">
                <Search
                  className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search suburb, service, title…"
                  aria-label="Search completed projects"
                  className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/25 text-white placeholder:text-neutral-400 text-sm focus:border-[#FB923C] focus:outline-none min-h-[42px]"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F5F4F0] min-h-[420px]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[0, 1, 2].map((n) => (
                <div key={n} className="bg-white border border-[#E2E0D9] animate-pulse">
                  <div className="aspect-[4/3] bg-neutral-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-1/3 bg-neutral-200" />
                    <div className="h-5 w-3/4 bg-neutral-200" />
                    <div className="h-4 w-full bg-neutral-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="bg-white border border-red-200 p-8 max-w-xl">
              <p className="font-display text-lg font-bold text-[#0D0D0D] mb-2">
                Could not load projects
              </p>
              <p className="text-sm text-neutral-700 mb-5">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#0D0D0D] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors"
              >
                Reload Page
              </button>
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white border border-[#E2E0D9] p-10 sm:p-14 max-w-2xl space-y-5">
              <p className="font-mono text-xs text-[#C2410C] uppercase tracking-wider">
                Verified Portfolio Updating
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                Completed project photography is being published
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                Dynamite Carpentry PTY Ltd only publishes genuine, approved completed builds — we
                never populate this portfolio with stock photos or placeholder case studies. Check
                back soon for verified Werribee and Greater Victoria builds, or browse our
                illustrative service scopes and comparison visuals in the meantime.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/quote"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center px-5 py-3 border border-[#D7D4CB] text-[#0D0D0D] text-sm font-medium hover:border-[#0D0D0D] transition-colors min-h-[44px]"
                >
                  Explore Our Services
                </Link>
                <Link
                  to="/gallery"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium text-neutral-600 hover:text-[#C2410C] min-h-[44px]"
                >
                  Illustrative Gallery →
                </Link>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-neutral-600 mb-8 tabular-nums">
                Showing {filtered.length} completed {filtered.length === 1 ? 'project' : 'projects'}
                {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
                {search.trim() ? ` matching “${search.trim()}”` : ''}
              </p>

              {filtered.length === 0 ? (
                <div className="bg-white border border-[#E2E0D9] p-10 text-center space-y-4">
                  <p className="text-sm text-neutral-700">
                    No published projects match your current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      handleSelectCategory('All');
                    }}
                    className="px-4 py-2 border border-[#0D0D0D] text-sm font-semibold text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filtered.map((project) => (
                    <article
                      key={project.id}
                      className="flex flex-col bg-white border border-[#E2E0D9] group"
                    >
                      <Link
                        to={`/projects/${project.slug}`}
                        className="relative aspect-[4/3] overflow-hidden bg-[#141414] block"
                      >
                        {project.coverImage ? (
                          <SafeImage
                            src={project.coverImage.url}
                            alt={project.coverImage.alt || project.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            fallbackLabel={project.title}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs font-mono">
                            {project.category}
                          </div>
                        )}
                      </Link>

                      <div className="p-6 flex flex-col flex-1 justify-between">
                        <div>
                          <p className="text-xs font-mono text-[#C2410C] mb-2">
                            {project.category}
                          </p>
                          <h2 className="font-display text-lg font-bold text-[#0D0D0D] mb-2 leading-snug">
                            <Link
                              to={`/projects/${project.slug}`}
                              className="hover:text-[#C2410C] transition-colors"
                            >
                              {project.title}
                            </Link>
                          </h2>
                          <p className="text-sm text-neutral-700 leading-relaxed line-clamp-3 mb-4">
                            {project.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {project.location}
                            </span>
                            {project.completionDate && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                {project.completionDate}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#E2E0D9] flex items-center justify-between gap-3">
                          <Link
                            to={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D0D0D] hover:text-[#C2410C] transition-colors"
                          >
                            <span>View Project</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                          <Link
                            to={`/quote?service=${encodeURIComponent(project.category)}`}
                            className="text-xs font-medium text-[#C2410C] hover:text-[#9A3412] transition-colors whitespace-nowrap"
                          >
                            Similar quote →
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
