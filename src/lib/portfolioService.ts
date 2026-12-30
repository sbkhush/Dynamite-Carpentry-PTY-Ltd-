import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  filterPublicPortfolioProjects,
  isValidPortfolioSlug,
  PortfolioFormValues,
  PortfolioImage,
  PortfolioPrivateRecord,
  PortfolioProject,
  PortfolioStatus,
  PortfolioTestimonial,
  sortPortfolioProjects,
} from '../types/portfolio';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';
import { optimizeImageForUpload, sanitizeStorageFileStem } from './imageOptimizer';
import { logActivity } from './workspaceService';

export type PortfolioImageSection = 'cover' | 'before' | 'after' | 'gallery';

const PROJECTS_COLLECTION = 'portfolioProjects';
const PRIVATE_COLLECTION = 'portfolioPrivate';

function cleanStr(val: string, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function clampDisplayOrder(val: number): number {
  const num = Number.isFinite(val) ? Math.round(val) : 0;
  return Math.max(0, Math.min(10000, num));
}

function sanitizeImage(img: PortfolioImage): PortfolioImage {
  return {
    url: cleanStr(img.url, 1500),
    storagePath: cleanStr(img.storagePath, 500),
    caption: cleanStr(img.caption, 300),
    alt: cleanStr(img.alt, 300),
  };
}

function sanitizeTestimonial(values: PortfolioFormValues): PortfolioTestimonial | null {
  const quote = cleanStr(values.testimonialQuote, 1000);
  const authorName = cleanStr(values.testimonialAuthor, 100);
  const location = cleanStr(values.testimonialLocation, 100);
  if (!values.testimonialVerified || quote.length < 5 || authorName.length < 2) {
    return null;
  }
  return {
    quote,
    authorName,
    location,
    verified: true,
  };
}

function mapDocToPortfolioProject(id: string, data: Record<string, unknown>): PortfolioProject {
  return {
    id,
    title: String(data.title ?? ''),
    slug: String(data.slug ?? ''),
    description: String(data.description ?? ''),
    location: String(data.location ?? ''),
    category: String(data.category ?? ''),
    services: Array.isArray(data.services) ? data.services.map(String) : [],
    completionDate: String(data.completionDate ?? ''),
    duration: String(data.duration ?? ''),
    coverImage: (data.coverImage as PortfolioImage | null) ?? null,
    beforeImages: Array.isArray(data.beforeImages) ? (data.beforeImages as PortfolioImage[]) : [],
    afterImages: Array.isArray(data.afterImages) ? (data.afterImages as PortfolioImage[]) : [],
    galleryImages: Array.isArray(data.galleryImages) ? (data.galleryImages as PortfolioImage[]) : [],
    testimonial: (data.testimonial as PortfolioTestimonial | null) ?? null,
    seoTitle: String(data.seoTitle ?? ''),
    seoDescription: String(data.seoDescription ?? ''),
    status: (data.status as PortfolioStatus) || 'draft',
    featured: Boolean(data.featured),
    displayOrder: Number(data.displayOrder) || 0,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    publishedAt: data.publishedAt ?? null,
    createdBy: String(data.createdBy ?? ''),
  };
}

export function generatePortfolioProjectId(): string {
  return doc(collection(db, PROJECTS_COLLECTION)).id;
}

/** Public query: fetches ONLY published portfolio projects (no composite index required). */
export async function listPublishedPortfolioProjects(
  options: { category?: string; search?: string; featuredOnly?: boolean } = {}
): Promise<PortfolioProject[]> {
  try {
    const q = query(
      collection(db, PROJECTS_COLLECTION),
      where('status', '==', 'published'),
      limit(100)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapDocToPortfolioProject(d.id, d.data() as Record<string, unknown>));
    return filterPublicPortfolioProjects(items, options);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, PROJECTS_COLLECTION);
  }
}

/** Public query: fetches a single published portfolio project by unique slug. */
export async function getPublishedPortfolioProjectBySlug(
  slug: string
): Promise<PortfolioProject | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!isValidPortfolioSlug(cleanSlug)) return null;
  try {
    const q = query(
      collection(db, PROJECTS_COLLECTION),
      where('status', '==', 'published'),
      where('slug', '==', cleanSlug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapDocToPortfolioProject(d.id, d.data() as Record<string, unknown>);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, PROJECTS_COLLECTION);
  }
}

/** Admin query: lists all portfolio projects (draft, published, archived). */
export async function listAllPortfolioProjectsAdmin(): Promise<PortfolioProject[]> {
  try {
    const q = query(collection(db, PROJECTS_COLLECTION), limit(200));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapDocToPortfolioProject(d.id, d.data() as Record<string, unknown>));
    return sortPortfolioProjects(items);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, PROJECTS_COLLECTION);
  }
}

/** Admin query: fetches private budget and internal notes for a portfolio project. */
export async function getPortfolioPrivateRecord(
  projectId: string
): Promise<PortfolioPrivateRecord | null> {
  try {
    const snap = await getDoc(doc(db, PRIVATE_COLLECTION, projectId));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      projectId,
      budget: String(data.budget ?? ''),
      internalNotes: String(data.internalNotes ?? ''),
      updatedAt: data.updatedAt,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${PRIVATE_COLLECTION}/${projectId}`);
  }
}

export async function savePortfolioPrivateRecord(
  projectId: string,
  budget: string,
  internalNotes: string
): Promise<void> {
  try {
    await setDoc(doc(db, PRIVATE_COLLECTION, projectId), {
      projectId,
      budget: cleanStr(budget, 120),
      internalNotes: cleanStr(internalNotes, 3000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${PRIVATE_COLLECTION}/${projectId}`);
  }
}

/** Admin helper: checks whether a project slug is unique across drafts, published, and archived docs. */
export async function isPortfolioSlugAvailable(
  slug: string,
  excludeProjectId?: string
): Promise<boolean> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!isValidPortfolioSlug(cleanSlug)) return false;
  try {
    const q = query(collection(db, PROJECTS_COLLECTION), where('slug', '==', cleanSlug), limit(5));
    const snap = await getDocs(q);
    return snap.docs.every((d) => d.id === excludeProjectId);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, PROJECTS_COLLECTION);
  }
}

function buildPublicPayload(values: PortfolioFormValues) {
  const services = Array.from(new Set(values.services.map((s) => cleanStr(s, 80)).filter(Boolean))).slice(0, 20);
  return {
    title: cleanStr(values.title, 140),
    slug: cleanStr(values.slug.toLowerCase(), 100),
    description: cleanStr(values.description, 5000),
    location: cleanStr(values.location, 120),
    category: cleanStr(values.category, 80),
    services,
    completionDate: cleanStr(values.completionDate, 20),
    duration: cleanStr(values.duration, 80),
    coverImage: values.coverImage ? sanitizeImage(values.coverImage) : null,
    beforeImages: values.beforeImages.slice(0, 20).map(sanitizeImage),
    afterImages: values.afterImages.slice(0, 20).map(sanitizeImage),
    galleryImages: values.galleryImages.slice(0, 40).map(sanitizeImage),
    testimonial: sanitizeTestimonial(values),
    seoTitle: cleanStr(values.seoTitle, 160),
    seoDescription: cleanStr(values.seoDescription, 320),
    status: values.status,
    featured: Boolean(values.featured),
    displayOrder: clampDisplayOrder(values.displayOrder),
  };
}

export async function createPortfolioProject(
  projectId: string,
  values: PortfolioFormValues,
  actorName: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as an administrator to create portfolio projects.');
  }

  const slug = values.slug.trim().toLowerCase();
  if (!isValidPortfolioSlug(slug)) {
    throw new Error('Slug must use lowercase letters, numbers, and single hyphens (e.g. werribee-spotted-gum-deck).');
  }
  const available = await isPortfolioSlugAvailable(slug);
  if (!available) {
    throw new Error(`The slug "${slug}" is already in use by another project. Choose a unique slug.`);
  }

  const payload = buildPublicPayload(values);
  try {
    await setDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      ...payload,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      publishedAt: payload.status === 'published' ? serverTimestamp() : null,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${PROJECTS_COLLECTION}/${projectId}`);
  }

  await savePortfolioPrivateRecord(projectId, values.budget, values.internalNotes);
  await logActivity(
    actorName,
    'portfolio.create',
    'portfolioProject',
    projectId,
    `Created portfolio project "${payload.title}" (${payload.status}).`
  );
  return projectId;
}

export async function updatePortfolioProject(
  projectId: string,
  values: PortfolioFormValues,
  existing: PortfolioProject,
  actorName: string
): Promise<void> {
  const slug = values.slug.trim().toLowerCase();
  if (!isValidPortfolioSlug(slug)) {
    throw new Error('Slug must use lowercase letters, numbers, and single hyphens.');
  }
  if (slug !== existing.slug) {
    const available = await isPortfolioSlugAvailable(slug, projectId);
    if (!available) {
      throw new Error(`The slug "${slug}" is already in use by another project.`);
    }
  }

  const payload = buildPublicPayload(values);
  const publishedAt =
    payload.status === 'published'
      ? existing.publishedAt ?? serverTimestamp()
      : existing.publishedAt ?? null;

  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      ...payload,
      createdBy: existing.createdBy,
      createdAt: existing.createdAt,
      updatedAt: serverTimestamp(),
      publishedAt,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${PROJECTS_COLLECTION}/${projectId}`);
  }

  await savePortfolioPrivateRecord(projectId, values.budget, values.internalNotes);
  await logActivity(
    actorName,
    'portfolio.update',
    'portfolioProject',
    projectId,
    `Updated portfolio project "${payload.title}" (${payload.status}).`
  );
}

export async function setPortfolioStatus(
  project: PortfolioProject,
  status: PortfolioStatus,
  actorName: string
): Promise<void> {
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, project.id), {
      status,
      publishedAt: status === 'published' ? project.publishedAt ?? serverTimestamp() : project.publishedAt ?? null,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actorName,
      `portfolio.${status}`,
      'portfolioProject',
      project.id,
      `Changed "${project.title}" status to ${status}.`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${PROJECTS_COLLECTION}/${project.id}`);
  }
}

export async function setPortfolioFeatured(
  project: PortfolioProject,
  featured: boolean,
  actorName: string
): Promise<void> {
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, project.id), {
      featured,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actorName,
      featured ? 'portfolio.feature' : 'portfolio.unfeature',
      'portfolioProject',
      project.id,
      `${featured ? 'Marked' : 'Removed'} "${project.title}" as featured.`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${PROJECTS_COLLECTION}/${project.id}`);
  }
}

export async function updatePortfolioDisplayOrder(
  projectId: string,
  displayOrder: number
): Promise<void> {
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      displayOrder: clampDisplayOrder(displayOrder),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${PROJECTS_COLLECTION}/${projectId}`);
  }
}

export async function deletePortfolioStorageImage(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (code !== 'storage/object-not-found') {
      console.warn('Could not remove storage file:', storagePath, err);
    }
  }
}

export async function uploadPortfolioImage(
  projectId: string,
  section: PortfolioImageSection,
  file: File,
  meta: { caption?: string; alt?: string } = {}
): Promise<PortfolioImage> {
  const optimized = await optimizeImageForUpload(file);
  const stem = sanitizeStorageFileStem(file.name);
  const rand = Math.random().toString(36).slice(2, 7);
  const storagePath = `portfolio/${projectId}/${section}/${Date.now()}_${rand}_${stem}.${optimized.extension}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, optimized.blob, {
    contentType: optimized.contentType,
    cacheControl: 'public, max-age=31536000',
  });

  const url = await getDownloadURL(storageRef);
  return {
    url,
    storagePath,
    caption: cleanStr(meta.caption ?? '', 300),
    alt: cleanStr(meta.alt ?? stem.replace(/-/g, ' '), 300),
  };
}

export async function deletePortfolioProject(
  project: PortfolioProject,
  actorName: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, project.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${PROJECTS_COLLECTION}/${project.id}`);
  }

  try {
    await deleteDoc(doc(db, PRIVATE_COLLECTION, project.id));
  } catch (err) {
    console.warn('Private companion doc cleanup skipped:', err);
  }

  // Clean up all referenced Firebase Storage objects (best effort)
  const paths = new Set<string>();
  if (project.coverImage?.storagePath) paths.add(project.coverImage.storagePath);
  for (const img of project.beforeImages || []) if (img.storagePath) paths.add(img.storagePath);
  for (const img of project.afterImages || []) if (img.storagePath) paths.add(img.storagePath);
  for (const img of project.galleryImages || []) if (img.storagePath) paths.add(img.storagePath);

  await Promise.all(Array.from(paths).map((p) => deletePortfolioStorageImage(p)));

  await logActivity(
    actorName,
    'portfolio.delete',
    'portfolioProject',
    project.id,
    `Deleted portfolio project "${project.title}".`
  );
}
