export type PortfolioStatus = 'draft' | 'published' | 'archived';

export const PORTFOLIO_STATUSES: PortfolioStatus[] = ['draft', 'published', 'archived'];

export const PORTFOLIO_CATEGORIES = [
  'Carpentry',
  'Internal Lockup',
  'Fixing',
  'External Lockup',
  'Cladding',
  'Fit Off',
  'Decking',
  'Pergolas',
  'House Renovations',
  'Extensions',
  'Bathroom Renovations',
  'Kitchen Renovations',
  'Wardrobes',
  'Sliding Doors',
  'Flooring',
  'Painting & Plastering',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

export interface PortfolioImage {
  url: string;
  storagePath: string;
  caption: string;
  alt: string;
}

export interface PortfolioTestimonial {
  quote: string;
  authorName: string;
  location: string;
  verified: boolean;
}

/** Public-safe showcase record stored in Firestore /portfolioProjects/{projectId}. Never contains budget or internal notes. */
export interface PortfolioProject {
  id: string;
  title: string;
  slug: string;
  description: string;
  location: string;
  category: string;
  services: string[];
  completionDate: string; // YYYY-MM-DD
  duration: string;
  coverImage: PortfolioImage | null;
  beforeImages: PortfolioImage[];
  afterImages: PortfolioImage[];
  galleryImages: PortfolioImage[];
  testimonial: PortfolioTestimonial | null;
  seoTitle: string;
  seoDescription: string;
  status: PortfolioStatus;
  featured: boolean;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  publishedAt?: unknown | null;
  createdBy: string;
}

/** Admin-only private companion record stored in Firestore /portfolioPrivate/{projectId}. */
export interface PortfolioPrivateRecord {
  projectId: string;
  budget: string;
  internalNotes: string;
  updatedAt?: unknown;
}

export interface PortfolioFormValues {
  title: string;
  slug: string;
  description: string;
  location: string;
  category: string;
  services: string[];
  completionDate: string;
  duration: string;
  budget: string; // Stored strictly in /portfolioPrivate/{projectId}
  internalNotes: string; // Stored strictly in /portfolioPrivate/{projectId}
  coverImage: PortfolioImage | null;
  beforeImages: PortfolioImage[];
  afterImages: PortfolioImage[];
  galleryImages: PortfolioImage[];
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialLocation: string;
  testimonialVerified: boolean;
  seoTitle: string;
  seoDescription: string;
  status: PortfolioStatus;
  featured: boolean;
  displayOrder: number;
}

export function slugifyProjectTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function isValidPortfolioSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 2 && slug.length <= 100;
}

export function sortPortfolioProjects(projects: PortfolioProject[]): PortfolioProject[] {
  return [...projects].sort((a, b) => {
    const orderDiff = (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
    if (orderDiff !== 0) return orderDiff;
    const dateA = a.completionDate || '';
    const dateB = b.completionDate || '';
    return dateB.localeCompare(dateA);
  });
}

export function filterPublicPortfolioProjects(
  projects: PortfolioProject[],
  options: { category?: string; search?: string; featuredOnly?: boolean } = {}
): PortfolioProject[] {
  const query = (options.search ?? '').trim().toLowerCase();
  const category = options.category && options.category !== 'All' ? options.category : null;

  return sortPortfolioProjects(
    projects.filter((p) => {
      if (p.status !== 'published') return false;
      if (options.featuredOnly && !p.featured) return false;
      if (category && p.category !== category && !p.services.includes(category)) return false;
      if (query) {
        const hay = [
          p.title,
          p.description,
          p.location,
          p.category,
          ...(p.services || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    })
  );
}
