import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Quote,
  X,
} from 'lucide-react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { getPublishedPortfolioProjectBySlug } from '../lib/portfolioService';
import { PortfolioImage, PortfolioProject } from '../types/portfolio';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pairIndex, setPairIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setPairIndex(0);
    setLightboxIndex(null);

    getPublishedPortfolioProjectBySlug(slug)
      .then((item) => {
        if (!cancelled) setProject(item);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load project details right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const galleryItems: PortfolioImage[] = useMemo(() => {
    if (!project) return [];
    const seen = new Set<string>();
    const combined: PortfolioImage[] = [];
    for (const img of project.galleryImages || []) {
      if (img?.url && !seen.has(img.url)) {
        seen.add(img.url);
        combined.push(img);
      }
    }
    return combined;
  }, [project]);

  const pairCount = project
    ? Math.min(project.beforeImages?.length || 0, project.afterImages?.length || 0)
    : 0;

  useEffect(() => {
    if (lightboxIndex === null || galleryItems.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % galleryItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, galleryItems.length]);

  if (loading) {
    return (
      <section className="py-24 bg-[#F5F4F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-32 bg-neutral-200 animate-pulse mb-6" />
          <div className="h-10 w-2/3 bg-neutral-200 animate-pulse mb-8" />
          <div className="aspect-[16/9] max-h-[520px] w-full bg-neutral-200 animate-pulse" />
        </div>
      </section>
    );
  }

  if (error || !project) {
    return (
      <>
        <SeoHead
          title="Project Not Found"
          description="The requested project could not be found."
          path={`/projects/${slug}`}
        />
        <section className="py-24 bg-[#F5F4F0]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 max-w-xl space-y-5">
            <p className="font-mono text-xs text-[#C2410C]">PORTFOLIO</p>
            <h1 className="font-display text-3xl font-bold text-[#0D0D0D]">
              {error ? 'Unable to load project' : 'Project not found'}
            </h1>
            <p className="text-sm text-neutral-700 leading-relaxed">
              {error ||
                'This project may have been unpublished, archived, or moved. Browse all currently published Dynamite Carpentry builds below.'}
            </p>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D0D0D] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Completed Projects</span>
            </Link>
          </div>
        </section>
      </>
    );
  }

  const metaParts = [
    project.category,
    project.location,
    project.completionDate ? `Completed ${project.completionDate}` : '',
    project.duration ? `Duration: ${project.duration}` : '',
  ].filter(Boolean);

  return (
    <>
      <SeoHead
        title={project.seoTitle || project.title}
        description={
          project.seoDescription ||
          `${project.title} in ${project.location}. ${project.description.slice(0, 140)}`
        }
        path={`/projects/${project.slug}`}
      />

      {/* Dark Hero */}
      <section className="bg-[#0D0D0D] text-white py-12 lg:py-16 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Completed Projects</span>
          </Link>

          <p className="text-xs font-mono text-[#FB923C]">{metaParts.join(' · ')}</p>

          <h1 className="font-display text-[clamp(2rem,4.2vw,3.4rem)] font-bold tracking-tight leading-[1.06] max-w-4xl">
            {project.title}
          </h1>
        </div>
      </section>

      {/* Cover Image */}
      {project.coverImage && (
        <section className="bg-[#141414]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8">
            <figure className="space-y-2">
              <div className="aspect-[16/9] max-h-[600px] w-full overflow-hidden bg-[#0D0D0D]">
                <SafeImage
                  src={project.coverImage.url}
                  alt={project.coverImage.alt || project.title}
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                  fallbackLabel={project.title}
                />
              </div>
              {project.coverImage.caption && (
                <figcaption className="text-xs text-neutral-400">{project.coverImage.caption}</figcaption>
              )}
            </figure>
          </div>
        </section>
      )}

      {/* Overview & Services */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-8 space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#0D0D0D]">Project Overview</h2>
            <p className="text-base text-neutral-700 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>

            {project.testimonial && project.testimonial.verified && (
              <blockquote className="mt-10 border-l-4 border-[#C2410C] bg-[#F5F4F0] p-6 sm:p-8 space-y-3">
                <Quote className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
                <p className="text-base sm:text-lg text-[#0D0D0D] leading-relaxed font-medium">
                  “{project.testimonial.quote}”
                </p>
                <footer className="text-xs font-mono text-neutral-600">
                  — {project.testimonial.authorName}
                  {project.testimonial.location ? `, ${project.testimonial.location}` : ''} · Verified Client
                </footer>
              </blockquote>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F5F4F0] border border-[#E2E0D9] p-6 space-y-5">
              <h3 className="font-display text-sm font-bold text-[#0D0D0D] uppercase tracking-wide">
                Project Summary
              </h3>
              <dl className="space-y-3 text-sm border-b border-[#E2E0D9] pb-5">
                <div>
                  <dt className="text-xs text-neutral-500">Location</dt>
                  <dd className="font-medium text-[#0D0D0D]">{project.location}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Primary Category</dt>
                  <dd className="font-medium text-[#0D0D0D]">{project.category}</dd>
                </div>
                {project.completionDate && (
                  <div>
                    <dt className="text-xs text-neutral-500">Completion Date</dt>
                    <dd className="font-medium text-[#0D0D0D] tabular-nums">{project.completionDate}</dd>
                  </div>
                )}
                {project.duration && (
                  <div>
                    <dt className="text-xs text-neutral-500">Build Duration</dt>
                    <dd className="font-medium text-[#0D0D0D]">{project.duration}</dd>
                  </div>
                )}
              </dl>

              {project.services && project.services.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-neutral-600 mb-3">Services Performed</p>
                  <ul className="space-y-2">
                    {project.services.map((svc) => (
                      <li key={svc} className="flex items-start gap-2 text-sm text-neutral-800">
                        <Check className="w-4 h-4 text-[#C2410C] mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{svc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Link
                to={`/quote?service=${encodeURIComponent(project.category)}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
              >
                <span>Request a Similar Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Before & After Comparison Slider */}
      {pairCount > 0 && (
        <section className="py-16 lg:py-24 bg-[#F5F4F0] border-y border-[#E2E0D9]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#C2410C] mb-2">Transformation</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                  Before &amp; After Comparison
                </h2>
              </div>
              {pairCount > 1 && (
                <div className="flex items-center gap-2">
                  {Array.from({ length: pairCount }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPairIndex(idx)}
                      aria-pressed={pairIndex === idx}
                      className={`px-3 py-1.5 text-xs font-mono border min-h-[36px] ${
                        pairIndex === idx
                          ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                          : 'bg-white text-neutral-700 border-[#D7D4CB] hover:border-[#0D0D0D]'
                      }`}
                    >
                      Pair {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <BeforeAfterSlider
              beforeImage={project.beforeImages[pairIndex].url}
              afterImage={project.afterImages[pairIndex].url}
              beforeAlt={project.beforeImages[pairIndex].alt || `${project.title} before work`}
              afterAlt={project.afterImages[pairIndex].alt || `${project.title} completed work`}
              beforeLabel={project.beforeImages[pairIndex].caption || 'Before'}
              afterLabel={project.afterImages[pairIndex].caption || 'After'}
            />
          </div>
        </section>
      )}

      {/* Photo Gallery with Accessible Lightbox */}
      {galleryItems.length > 0 && (
        <section className="py-16 lg:py-24 bg-white">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-8">
            <div>
              <p className="text-xs font-medium text-[#C2410C] mb-2">Photography</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                Project Gallery ({galleryItems.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((img, idx) => (
                <figure key={`${img.storagePath}-${idx}`} className="group">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#141414] border border-[#E2E0D9] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
                    aria-label={`Open photo ${idx + 1}${img.caption ? `: ${img.caption}` : ''}`}
                  >
                    <SafeImage
                      src={img.url}
                      alt={img.alt || `${project.title} photo ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackLabel={project.title}
                    />
                  </button>
                  {img.caption && (
                    <figcaption className="text-xs text-neutral-600 mt-2">{img.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxIndex !== null && galleryItems[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Project photo viewer"
            className="relative w-full max-w-5xl flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo viewer"
              className="self-end w-10 h-10 inline-flex items-center justify-center border border-white/25 text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="relative w-full flex items-center justify-center">
              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 z-10 w-10 h-10 inline-flex items-center justify-center bg-black/70 border border-white/25 text-white hover:bg-black"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
              )}

              <img
                src={galleryItems[lightboxIndex].url}
                alt={galleryItems[lightboxIndex].alt || `${project.title} photo ${lightboxIndex + 1}`}
                className="max-h-[75vh] max-w-full object-contain"
              />

              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % galleryItems.length)}
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 z-10 w-10 h-10 inline-flex items-center justify-center bg-black/70 border border-white/25 text-white hover:bg-black"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="text-center text-sm text-neutral-300 space-y-1">
              {galleryItems[lightboxIndex].caption && <p>{galleryItems[lightboxIndex].caption}</p>}
              <p className="font-mono text-xs text-neutral-500 tabular-nums">
                {lightboxIndex + 1} / {galleryItems.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
