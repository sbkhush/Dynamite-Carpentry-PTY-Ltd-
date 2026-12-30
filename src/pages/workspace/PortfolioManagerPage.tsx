import {
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  ExternalLink,
  EyeOff,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Lock,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusTag } from '../../components/workspace/StatusBadge';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  createPortfolioProject,
  deletePortfolioProject,
  deletePortfolioStorageImage,
  generatePortfolioProjectId,
  getPortfolioPrivateRecord,
  listAllPortfolioProjectsAdmin,
  PortfolioImageSection,
  setPortfolioFeatured,
  setPortfolioStatus,
  updatePortfolioDisplayOrder,
  updatePortfolioProject,
  uploadPortfolioImage,
} from '../../lib/portfolioService';
import {
  isValidPortfolioSlug,
  PORTFOLIO_CATEGORIES,
  PortfolioFormValues,
  PortfolioImage,
  PortfolioProject,
  PortfolioStatus,
  slugifyProjectTitle,
} from '../../types/portfolio';

function emptyForm(nextOrder: number): PortfolioFormValues {
  return {
    title: '',
    slug: '',
    description: '',
    location: '',
    category: PORTFOLIO_CATEGORIES[0],
    services: [PORTFOLIO_CATEGORIES[0]],
    completionDate: new Date().toISOString().slice(0, 10),
    duration: '',
    budget: '',
    internalNotes: '',
    coverImage: null,
    beforeImages: [],
    afterImages: [],
    galleryImages: [],
    testimonialQuote: '',
    testimonialAuthor: '',
    testimonialLocation: '',
    testimonialVerified: false,
    seoTitle: '',
    seoDescription: '',
    status: 'draft',
    featured: false,
    displayOrder: nextOrder,
  };
}

function projectToForm(
  project: PortfolioProject,
  budget = '',
  internalNotes = ''
): PortfolioFormValues {
  return {
    title: project.title,
    slug: project.slug,
    description: project.description,
    location: project.location,
    category: project.category || PORTFOLIO_CATEGORIES[0],
    services: project.services?.length ? project.services : [project.category || PORTFOLIO_CATEGORIES[0]],
    completionDate: project.completionDate || '',
    duration: project.duration || '',
    budget,
    internalNotes,
    coverImage: project.coverImage ?? null,
    beforeImages: [...(project.beforeImages || [])],
    afterImages: [...(project.afterImages || [])],
    galleryImages: [...(project.galleryImages || [])],
    testimonialQuote: project.testimonial?.quote ?? '',
    testimonialAuthor: project.testimonial?.authorName ?? '',
    testimonialLocation: project.testimonial?.location ?? '',
    testimonialVerified: Boolean(project.testimonial?.verified),
    seoTitle: project.seoTitle || '',
    seoDescription: project.seoDescription || '',
    status: project.status,
    featured: Boolean(project.featured),
    displayOrder: Number(project.displayOrder) || 0,
  };
}

function parseErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed?.error) return parsed.error;
    } catch {
      return err.message;
    }
    return err.message;
  }
  return 'An unexpected error occurred.';
}

function collectStoragePaths(values: {
  coverImage: PortfolioImage | null;
  beforeImages: PortfolioImage[];
  afterImages: PortfolioImage[];
  galleryImages: PortfolioImage[];
}): Set<string> {
  const paths = new Set<string>();
  if (values.coverImage?.storagePath) paths.add(values.coverImage.storagePath);
  for (const img of values.beforeImages) if (img.storagePath) paths.add(img.storagePath);
  for (const img of values.afterImages) if (img.storagePath) paths.add(img.storagePath);
  for (const img of values.galleryImages) if (img.storagePath) paths.add(img.storagePath);
  return paths;
}

interface ImageListEditorProps {
  title: string;
  helper: string;
  images: PortfolioImage[];
  uploading: boolean;
  allowSetCover?: boolean;
  onUploadFiles: (files: FileList) => void;
  onUpdateMeta: (index: number, patch: Partial<Pick<PortfolioImage, 'caption' | 'alt'>>) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (index: number) => void;
  onSetCover?: (img: PortfolioImage) => void;
}

function ImageListEditor({
  title,
  helper,
  images,
  uploading,
  allowSetCover = false,
  onUploadFiles,
  onUpdateMeta,
  onMove,
  onRemove,
  onSetCover,
}: ImageListEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-sm font-bold text-[#151515]">
            {title} <span className="font-mono font-normal text-neutral-500 tabular-nums">({images.length})</span>
          </h4>
          <p className="text-xs text-neutral-600">{helper}</p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onUploadFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#151515] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs font-semibold transition-colors min-h-[36px]"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden />
            <span>{uploading ? 'Uploading…' : 'Upload Photos'}</span>
          </button>
        </div>
      </div>

      {images.length === 0 ? (
        <p className="text-xs text-neutral-500 py-4 text-center border border-dashed border-neutral-300 bg-white">
          No photos uploaded yet. JPEG, PNG, or WebP images are automatically resized and compressed.
        </p>
      ) : (
        <div className="space-y-3">
          {images.map((img, idx) => (
            <div
              key={`${img.storagePath}-${idx}`}
              className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-3 bg-white border border-neutral-200 p-3"
            >
              <div className="aspect-[4/3] bg-neutral-900 overflow-hidden">
                <img
                  src={img.url}
                  alt={img.alt || `${title} ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                      Caption (optional)
                    </label>
                    <input
                      type="text"
                      value={img.caption}
                      maxLength={300}
                      onChange={(e) => onUpdateMeta(idx, { caption: e.target.value })}
                      placeholder="Short photo description"
                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 focus:border-[#151515] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                      Alt text (accessibility &amp; SEO)
                    </label>
                    <input
                      type="text"
                      value={img.alt}
                      maxLength={300}
                      onChange={(e) => onUpdateMeta(idx, { alt: e.target.value })}
                      placeholder="Describe what the photo shows"
                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 focus:border-[#151515] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMove(idx, -1)}
                    aria-label="Move photo up"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-neutral-300 text-neutral-700 hover:border-[#151515] disabled:opacity-40"
                  >
                    <ArrowUp className="w-3 h-3" aria-hidden /> Up
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => onMove(idx, 1)}
                    aria-label="Move photo down"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-neutral-300 text-neutral-700 hover:border-[#151515] disabled:opacity-40"
                  >
                    <ArrowDown className="w-3 h-3" aria-hidden /> Down
                  </button>
                  {allowSetCover && onSetCover && (
                    <button
                      type="button"
                      onClick={() => onSetCover(img)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-[#C2410C]/40 text-[#C2410C] hover:bg-[#C2410C] hover:text-white transition-colors"
                    >
                      <ImageIcon className="w-3 h-3" aria-hidden /> Set as Cover
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemove(idx)}
                    className="ml-auto inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PortfolioManagerPage() {
  const { role, profile, user } = useWorkspaceAuth();
  const actorName = profile?.fullName || user?.displayName || user?.email || 'Admin';

  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters & view state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | PortfolioStatus>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [activeProjectId, setActiveProjectId] = useState('');
  const [form, setForm] = useState<PortfolioFormValues>(() => emptyForm(1));
  const [slugTouched, setSlugTouched] = useState(false);
  const [formLoadingPrivate, setFormLoadingPrivate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadingSection, setUploadingSection] = useState<PortfolioImageSection | null>(null);
  const [sessionUploadedPaths, setSessionUploadedPaths] = useState<string[]>([]);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation modal
  const [confirmDelete, setConfirmDelete] = useState<PortfolioProject | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await listAllPortfolioProjectsAdmin();
      setProjects(data);
    } catch (err) {
      setLoadError(parseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role === 'admin') {
      void fetchProjects();
    }
  }, [role, fetchProjects]);

  useEffect(() => {
    if (!modalOpen && !confirmDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !deleting) {
        if (confirmDelete) setConfirmDelete(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, confirmDelete, saving, deleting]);

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.status === 'published').length;
    const draft = projects.filter((p) => p.status === 'draft').length;
    const archived = projects.filter((p) => p.status === 'archived').length;
    const featured = projects.filter((p) => p.featured).length;
    return { total: projects.length, published, draft, archived, featured };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter && !p.services.includes(categoryFilter)) {
        return false;
      }
      if (featuredOnly && !p.featured) return false;
      if (q) {
        const hay = `${p.title} ${p.location} ${p.category} ${p.slug} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, search, categoryFilter, statusFilter, featuredOnly]);

  const openCreateModal = () => {
    const maxOrder = projects.reduce((acc, p) => Math.max(acc, p.displayOrder || 0), 0);
    setEditingProject(null);
    setActiveProjectId(generatePortfolioProjectId());
    setForm(emptyForm(maxOrder + 1));
    setSlugTouched(false);
    setFormError('');
    setSessionUploadedPaths([]);
    setModalOpen(true);
  };

  const openEditModal = async (project: PortfolioProject) => {
    setEditingProject(project);
    setActiveProjectId(project.id);
    setForm(projectToForm(project));
    setSlugTouched(true);
    setFormError('');
    setSessionUploadedPaths([]);
    setModalOpen(true);
    setFormLoadingPrivate(true);
    try {
      const priv = await getPortfolioPrivateRecord(project.id);
      if (priv) {
        setForm((prev) => ({
          ...prev,
          budget: priv.budget,
          internalNotes: priv.internalNotes,
        }));
      }
    } catch (err) {
      setFormError(`Could not load private budget notes: ${parseErrorMessage(err)}`);
    } finally {
      setFormLoadingPrivate(false);
    }
  };

  const closeModal = async () => {
    if (saving || uploadingSection) return;
    // Clean up newly uploaded orphan photos if user cancels without saving
    const cleanup = [...sessionUploadedPaths];
    setModalOpen(false);
    setSessionUploadedPaths([]);
    if (cleanup.length > 0) {
      await Promise.all(cleanup.map((p) => deletePortfolioStorageImage(p)));
    }
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : slugifyProjectTitle(title),
    }));
  };

  const toggleService = (service: string) => {
    setForm((prev) => {
      const exists = prev.services.includes(service);
      const next = exists ? prev.services.filter((s) => s !== service) : [...prev.services, service];
      return { ...prev, services: next };
    });
  };

  const handleUploadSection = async (section: PortfolioImageSection, files: FileList) => {
    if (!activeProjectId) return;
    setUploadingSection(section);
    setFormError('');
    const uploaded: PortfolioImage[] = [];
    const newPaths: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const img = await uploadPortfolioImage(activeProjectId, section, file, {
          alt: form.title ? `${form.title} - ${section} photo` : undefined,
        });
        uploaded.push(img);
        newPaths.push(img.storagePath);
      }

      setSessionUploadedPaths((prev) => [...prev, ...newPaths]);
      if (section === 'cover' && uploaded[0]) {
        setForm((prev) => ({ ...prev, coverImage: uploaded[0] }));
      } else if (section === 'before') {
        setForm((prev) => ({ ...prev, beforeImages: [...prev.beforeImages, ...uploaded] }));
      } else if (section === 'after') {
        setForm((prev) => ({ ...prev, afterImages: [...prev.afterImages, ...uploaded] }));
      } else if (section === 'gallery') {
        setForm((prev) => ({
          ...prev,
          galleryImages: [...prev.galleryImages, ...uploaded],
          coverImage: prev.coverImage ?? uploaded[0] ?? null,
        }));
      }
    } catch (err) {
      setFormError(`Photo upload failed: ${parseErrorMessage(err)}`);
    } finally {
      setUploadingSection(null);
    }
  };

  const updateImageListItem = (
    key: 'beforeImages' | 'afterImages' | 'galleryImages',
    index: number,
    patch: Partial<Pick<PortfolioImage, 'caption' | 'alt'>>
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const moveImageListItem = (
    key: 'beforeImages' | 'afterImages' | 'galleryImages',
    index: number,
    direction: -1 | 1
  ) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev[key].length) return prev;
      const copy = [...prev[key]];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return { ...prev, [key]: copy };
    });
  };

  const removeImageListItem = (key: 'beforeImages' | 'afterImages' | 'galleryImages', index: number) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  const validateBeforeSave = (values: PortfolioFormValues, targetStatus: PortfolioStatus): string | null => {
    if (values.title.trim().length < 2) return 'Project title must be at least 2 characters.';
    const slug = values.slug.trim().toLowerCase();
    if (!isValidPortfolioSlug(slug)) {
      return 'Slug must use lowercase letters, numbers, and single hyphens (e.g. werribee-deck-build).';
    }
    if (values.location.trim().length < 2) return 'Project location (suburb/area) is required.';
    if (values.description.trim().length < 10) {
      return 'Project description must be at least 10 characters.';
    }
    if (targetStatus === 'published' && !values.coverImage) {
      return 'Upload a cover image before publishing this project to the public website.';
    }
    if (values.testimonialVerified) {
      if (values.testimonialQuote.trim().length < 5 || values.testimonialAuthor.trim().length < 2) {
        return 'To include a verified testimonial, enter both the quote and customer name.';
      }
    }
    return null;
  };

  const handleSave = async (overrideStatus?: PortfolioStatus) => {
    const targetStatus = overrideStatus ?? form.status;
    const nextValues: PortfolioFormValues = {
      ...form,
      status: targetStatus,
      slug: form.slug.trim().toLowerCase(),
    };

    const errMsg = validateBeforeSave(nextValues, targetStatus);
    if (errMsg) {
      setFormError(errMsg);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const prevPaths = editingProject ? collectStoragePaths(editingProject) : new Set<string>();
      const keptPaths = collectStoragePaths(nextValues);
      const removedSavedPaths = Array.from(prevPaths).filter((p) => !keptPaths.has(p));
      const droppedSessionPaths = sessionUploadedPaths.filter((p) => !keptPaths.has(p));

      if (editingProject) {
        await updatePortfolioProject(activeProjectId, nextValues, editingProject, actorName);
        setFeedback({
          type: 'success',
          text: `Updated "${nextValues.title}" (${targetStatus}).`,
        });
      } else {
        await createPortfolioProject(activeProjectId, nextValues, actorName);
        setFeedback({
          type: 'success',
          text: `Created "${nextValues.title}" (${targetStatus}).`,
        });
      }

      // Clean up removed storage objects only AFTER Firestore save succeeds
      const toDelete = Array.from(new Set([...removedSavedPaths, ...droppedSessionPaths]));
      if (toDelete.length > 0) {
        await Promise.all(toDelete.map((p) => deletePortfolioStorageImage(p)));
      }

      setSessionUploadedPaths([]);
      setModalOpen(false);
      await fetchProjects();
    } catch (err) {
      setFormError(parseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (project: PortfolioProject, status: PortfolioStatus) => {
    setFeedback(null);
    if (status === 'published' && !project.coverImage) {
      setFeedback({
        type: 'error',
        text: `Add a cover image to "${project.title}" before publishing it publicly.`,
      });
      return;
    }
    try {
      await setPortfolioStatus(project, status, actorName);
      setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, status } : p)));
      setFeedback({ type: 'success', text: `"${project.title}" is now ${status}.` });
    } catch (err) {
      setFeedback({ type: 'error', text: parseErrorMessage(err) });
    }
  };

  const handleToggleFeatured = async (project: PortfolioProject) => {
    setFeedback(null);
    const next = !project.featured;
    try {
      await setPortfolioFeatured(project, next, actorName);
      setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, featured: next } : p)));
      setFeedback({
        type: 'success',
        text: next
          ? `"${project.title}" marked as Featured for the homepage.`
          : `"${project.title}" removed from Featured.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: parseErrorMessage(err) });
    }
  };

  const handleOrderStep = async (project: PortfolioProject, delta: number) => {
    const nextOrder = Math.max(0, Math.min(10000, (project.displayOrder || 0) + delta));
    try {
      await updatePortfolioDisplayOrder(project.id, nextOrder);
      setProjects((prev) =>
        [...prev.map((p) => (p.id === project.id ? { ...p, displayOrder: nextOrder } : p))].sort(
          (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
        )
      );
    } catch (err) {
      setFeedback({ type: 'error', text: parseErrorMessage(err) });
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await deletePortfolioProject(confirmDelete, actorName);
      setProjects((prev) => prev.filter((p) => p.id !== confirmDelete.id));
      setFeedback({ type: 'success', text: `Deleted "${confirmDelete.title}".` });
      setConfirmDelete(null);
    } catch (err) {
      setFeedback({ type: 'error', text: parseErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8 max-w-xl">
        <p className="font-mono text-xs text-[#C2410C] mb-2">RESTRICTED</p>
        <h1 className="font-display text-2xl font-bold text-[#151515] mb-2">
          Super Admin Access Required
        </h1>
        <p className="text-sm text-neutral-600">
          Only the business owner / Super Admin can manage the public Project Portfolio, publish
          completed work, or access private project budgets.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <p className="font-mono text-xs text-[#C2410C] mb-1">PUBLIC SHOWCASE CMS</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#151515]">
            Project Portfolio
          </h1>
          <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
            Manage completed projects shown on the public Projects page and homepage Featured
            section. Only published projects appear publicly. Budgets stay strictly private.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-neutral-300 bg-white text-[#151515] text-sm font-medium hover:border-[#151515] min-h-[42px]"
          >
            <ExternalLink className="w-4 h-4" aria-hidden />
            <span>Public Projects</span>
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold transition-colors min-h-[42px]"
          >
            <Plus className="w-4 h-4" aria-hidden />
            <span>Add New Project</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 px-4 py-3 text-sm border ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="p-1 hover:opacity-70"
          >
            <X className="w-4 h-4" aria-hidden />
          </button>
        </div>
      )}

      {/* Compact Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 bg-white border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
        {[
          { label: 'Total', value: stats.total },
          { label: 'Published', value: stats.published },
          { label: 'Drafts', value: stats.draft },
          { label: 'Featured', value: stats.featured },
          { label: 'Archived', value: stats.archived },
        ].map((item) => (
          <div key={item.label} className="px-4 py-3.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
              {item.label}
            </p>
            <p className="font-display text-2xl font-bold text-[#151515] tabular-nums mt-0.5">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-neutral-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, suburb, slug…"
              aria-label="Search portfolio projects"
              className="w-full pl-9 pr-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[40px]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none min-h-[40px]"
          >
            <option value="All">All Categories</option>
            {PORTFOLIO_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | PortfolioStatus)}
            aria-label="Filter by status"
            className="px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none min-h-[40px]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <button
            type="button"
            onClick={() => setFeaturedOnly((v) => !v)}
            aria-pressed={featuredOnly}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium border min-h-[40px] transition-colors ${
              featuredOnly
                ? 'bg-[#151515] text-[#F58220] border-[#151515]'
                : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#151515]'
            }`}
          >
            <Star className={`w-4 h-4 ${featuredOnly ? 'fill-[#F58220]' : ''}`} aria-hidden />
            <span>Featured</span>
          </button>
        </div>

        <div className="flex items-center gap-1 border border-neutral-300 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Card view"
            aria-pressed={viewMode === 'grid'}
            className={`p-2 min-h-[38px] min-w-[38px] inline-flex items-center justify-center ${
              viewMode === 'grid' ? 'bg-[#151515] text-white' : 'bg-white text-neutral-600'
            }`}
          >
            <LayoutGrid className="w-4 h-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            aria-label="Table view"
            aria-pressed={viewMode === 'table'}
            className={`p-2 min-h-[38px] min-w-[38px] inline-flex items-center justify-center ${
              viewMode === 'table' ? 'bg-[#151515] text-white' : 'bg-white text-neutral-600'
            }`}
          >
            <List className="w-4 h-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* Loading / Error / Empty States */}
      {loading ? (
        <div className="bg-white border border-neutral-200 p-12 text-center text-sm text-neutral-600">
          Loading portfolio projects…
        </div>
      ) : loadError ? (
        <div role="alert" className="bg-red-50 border border-red-200 p-6 space-y-3">
          <p className="text-sm font-semibold text-red-900">Could not load portfolio projects.</p>
          <p className="text-xs text-red-800">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchProjects()}
            className="px-4 py-2 bg-[#151515] text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-12 text-center space-y-4">
          <ImageIcon className="w-8 h-8 text-neutral-400 mx-auto" aria-hidden />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#151515]">
              {projects.length === 0 ? 'No portfolio projects yet' : 'No matching projects'}
            </h2>
            <p className="text-sm text-neutral-600 max-w-md mx-auto">
              {projects.length === 0
                ? 'Upload your first completed carpentry build with genuine site photographs. Drafts stay hidden until you click Publish.'
                : 'Adjust your search or filter selections to see more projects.'}
            </p>
          </div>
          {projects.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412]"
            >
              <Plus className="w-4 h-4" aria-hidden />
              <span>Add First Project</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="bg-white border border-neutral-200 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#151515] overflow-hidden">
                  {project.coverImage ? (
                    <img
                      src={project.coverImage.url}
                      alt={project.coverImage.alt || project.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500 gap-2">
                      <ImageIcon className="w-7 h-7" aria-hidden />
                      <span className="text-xs font-mono">No cover image</span>
                    </div>
                  )}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <StatusTag value={project.status} />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleToggleFeatured(project)}
                    aria-label={project.featured ? 'Remove from featured' : 'Mark as featured'}
                    title={project.featured ? 'Featured on homepage (click to remove)' : 'Mark as featured'}
                    className={`absolute top-2.5 right-2.5 w-8 h-8 inline-flex items-center justify-center border transition-colors ${
                      project.featured
                        ? 'bg-[#151515] border-[#F58220] text-[#F58220]'
                        : 'bg-white/90 border-neutral-300 text-neutral-600 hover:text-[#C2410C]'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${project.featured ? 'fill-[#F58220]' : ''}`} aria-hidden />
                  </button>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-neutral-500">
                    <span className="truncate">{project.category} · {project.location}</span>
                    <span className="tabular-nums shrink-0">#{project.displayOrder}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#151515] leading-snug">
                    {project.title}
                  </h2>
                  <p className="text-xs font-mono text-neutral-500 truncate">/projects/{project.slug}</p>
                  <p className="text-sm text-neutral-600 line-clamp-2">{project.description}</p>
                  <p className="text-xs text-neutral-500 tabular-nums pt-1">
                    {project.completionDate || 'Date unset'} · {project.galleryImages.length} gallery ·{' '}
                    {project.beforeImages.length}B / {project.afterImages.length}A photos
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void openEditModal(project)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-neutral-300 hover:border-[#151515] text-[#151515]"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden /> Edit
                </button>

                {project.status === 'published' ? (
                  <button
                    type="button"
                    onClick={() => void handleQuickStatus(project, 'draft')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-neutral-300 hover:border-[#151515] text-neutral-700"
                  >
                    <EyeOff className="w-3.5 h-3.5" aria-hidden /> Unpublish
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleQuickStatus(project, 'published')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white"
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden /> Publish
                  </button>
                )}

                {project.status !== 'archived' && (
                  <button
                    type="button"
                    onClick={() => void handleQuickStatus(project, 'archived')}
                    aria-label="Archive project"
                    title="Archive project"
                    className="inline-flex items-center justify-center w-8 h-[30px] bg-white border border-neutral-300 hover:border-amber-600 text-neutral-600 hover:text-amber-700"
                  >
                    <Archive className="w-3.5 h-3.5" aria-hidden />
                  </button>
                )}

                <div className="inline-flex items-center border border-neutral-300 bg-white">
                  <button
                    type="button"
                    onClick={() => void handleOrderStep(project, -1)}
                    aria-label="Move display order up"
                    className="px-1.5 py-1.5 hover:bg-neutral-100 text-neutral-700"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleOrderStep(project, 1)}
                    aria-label="Move display order down"
                    className="px-1.5 py-1.5 hover:bg-neutral-100 text-neutral-700 border-l border-neutral-200"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden />
                  </button>
                </div>

                {project.status === 'published' && (
                  <Link
                    to={`/projects/${project.slug}`}
                    title="View live project page"
                    className="inline-flex items-center justify-center w-8 h-[30px] bg-white border border-neutral-300 hover:border-[#C2410C] text-neutral-700 hover:text-[#C2410C]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden />
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmDelete(project)}
                  aria-label={`Delete ${project.title}`}
                  className="ml-auto inline-flex items-center justify-center w-8 h-[30px] bg-white border border-red-200 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-[11px] font-mono uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Completed</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredProjects.map((project) => (
                <tr key={project.id} className="hover:bg-neutral-50">
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">
                    <div className="inline-flex items-center gap-1">
                      <span>{project.displayOrder}</span>
                      <button
                        type="button"
                        onClick={() => void handleOrderStep(project, -1)}
                        aria-label="Order up"
                        className="p-1 text-neutral-500 hover:text-[#151515]"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleOrderStep(project, 1)}
                        aria-label="Order down"
                        className="p-1 text-neutral-500 hover:text-[#151515]"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-10 bg-neutral-900 shrink-0 overflow-hidden">
                        {project.coverImage ? (
                          <img
                            src={project.coverImage.url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#151515] truncate">{project.title}</p>
                        <p className="text-xs text-neutral-500 truncate">{project.location} · /projects/{project.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-neutral-700">{project.category}</td>
                  <td className="py-3 px-4 text-neutral-600 tabular-nums font-mono text-xs">
                    {project.completionDate || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusTag value={project.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => void handleToggleFeatured(project)}
                      aria-label={project.featured ? 'Remove from featured' : 'Mark as featured'}
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        project.featured ? 'text-[#C2410C]' : 'text-neutral-400 hover:text-[#151515]'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${project.featured ? 'fill-[#F58220] text-[#F58220]' : ''}`} aria-hidden />
                      <span>{project.featured ? 'Yes' : 'No'}</span>
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => void openEditModal(project)}
                        className="text-xs font-semibold text-[#151515] hover:text-[#C2410C]"
                      >
                        Edit
                      </button>
                      {project.status === 'published' ? (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(project, 'draft')}
                          className="text-xs text-neutral-600 hover:text-[#151515]"
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(project, 'published')}
                          className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(project)}
                        className="text-xs text-red-700 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center p-2 sm:p-6 overflow-y-auto"
          onClick={() => void closeModal()}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="portfolio-form-title"
            className="w-full max-w-4xl bg-white text-[#151515] border border-neutral-300 my-4 flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#151515] text-white border-b border-white/10">
              <div>
                <p className="font-mono text-[11px] text-[#F58220]">
                  {editingProject ? 'EDIT PORTFOLIO PROJECT' : 'NEW PORTFOLIO PROJECT'}
                </p>
                <h2 id="portfolio-form-title" className="font-display text-lg font-bold">
                  {editingProject ? editingProject.title : 'Create Completed Project'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void closeModal()}
                disabled={saving || Boolean(uploadingSection)}
                aria-label="Close form"
                className="w-9 h-9 inline-flex items-center justify-center text-neutral-300 hover:text-white disabled:opacity-40"
              >
                <X className="w-5 h-5" aria-hidden />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
              {formError && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-800 text-sm p-3.5">
                  {formError}
                </div>
              )}

              {/* Section 1: Core Info */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold border-b border-neutral-200 pb-2">
                  Project Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="pf-title" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Project Title *
                    </label>
                    <input
                      id="pf-title"
                      type="text"
                      value={form.title}
                      maxLength={140}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="e.g. Spotted Gum Alfresco Deck & Pergola"
                      className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[42px]"
                    />
                  </div>

                  <div>
                    <label htmlFor="pf-slug" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Unique URL Slug *
                    </label>
                    <input
                      id="pf-slug"
                      type="text"
                      value={form.slug}
                      maxLength={100}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((prev) => ({
                          ...prev,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                        }));
                      }}
                      placeholder="spotted-gum-alfresco-deck"
                      className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[42px]"
                    />
                    <p className="text-[11px] text-neutral-500 mt-1">
                      Public URL: /projects/{form.slug || 'project-slug'}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="pf-location" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Location (Suburb / Region) *
                    </label>
                    <input
                      id="pf-location"
                      type="text"
                      value={form.location}
                      maxLength={120}
                      onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                      placeholder="e.g. Werribee, VIC"
                      className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[42px]"
                    />
                  </div>

                  <div>
                    <label htmlFor="pf-category" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Primary Category *
                    </label>
                    <select
                      id="pf-category"
                      value={form.category}
                      onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none min-h-[42px]"
                    >
                      {PORTFOLIO_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pf-date" className="block text-xs font-semibold text-neutral-700 mb-1">
                        Completion Date
                      </label>
                      <input
                        id="pf-date"
                        type="date"
                        value={form.completionDate}
                        onChange={(e) => setForm((prev) => ({ ...prev, completionDate: e.target.value }))}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[42px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pf-duration" className="block text-xs font-semibold text-neutral-700 mb-1">
                        Duration (optional)
                      </label>
                      <input
                        id="pf-duration"
                        type="text"
                        value={form.duration}
                        maxLength={80}
                        onChange={(e) => setForm((prev) => ({ ...prev, duration: e.target.value }))}
                        placeholder="e.g. 3 weeks"
                        className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[42px]"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="pf-description" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Project Description *
                    </label>
                    <textarea
                      id="pf-description"
                      rows={4}
                      maxLength={5000}
                      value={form.description}
                      onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe the scope of work, materials used, key structural challenges, and finish achieved."
                      className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-neutral-700 mb-2">
                    Services Performed (select all that apply)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PORTFOLIO_CATEGORIES.map((svc) => {
                      const selected = form.services.includes(svc);
                      return (
                        <button
                          key={svc}
                          type="button"
                          onClick={() => toggleService(svc)}
                          aria-pressed={selected}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border transition-colors ${
                            selected
                              ? 'bg-[#151515] text-white border-[#151515]'
                              : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#151515]'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 text-[#F58220]" aria-hidden />}
                          <span>{svc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 2: Strictly Private Fields */}
              <div className="border border-amber-300 bg-amber-50/60 p-4 space-y-3">
                <div className="flex items-center gap-2 text-amber-950">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden />
                  <h3 className="font-display text-sm font-bold">
                    Private Admin Fields (Never Shown Publicly)
                  </h3>
                </div>
                <p className="text-xs text-amber-900">
                  Stored in an isolated admin-only Firestore collection (<code>portfolioPrivate</code>).
                  Public visitors and search engines can never read these fields.
                </p>
                {formLoadingPrivate ? (
                  <p className="text-xs text-amber-800">Loading private budget notes…</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pf-budget" className="block text-xs font-semibold text-neutral-800 mb-1">
                        Project Budget (Private)
                      </label>
                      <input
                        id="pf-budget"
                        type="text"
                        value={form.budget}
                        maxLength={120}
                        onChange={(e) => setForm((prev) => ({ ...prev, budget: e.target.value }))}
                        placeholder="e.g. $28,500 inc GST"
                        className="w-full px-3 py-2 text-sm bg-white border border-amber-300 focus:border-[#151515] focus:outline-none min-h-[40px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pf-notes" className="block text-xs font-semibold text-neutral-800 mb-1">
                        Internal Notes (Private)
                      </label>
                      <input
                        id="pf-notes"
                        type="text"
                        value={form.internalNotes}
                        maxLength={3000}
                        onChange={(e) => setForm((prev) => ({ ...prev, internalNotes: e.target.value }))}
                        placeholder="Client contact notes, supplier refs, follow-ups…"
                        className="w-full px-3 py-2 text-sm bg-white border border-amber-300 focus:border-[#151515] focus:outline-none min-h-[40px]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: Images (Firebase Storage) */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold border-b border-neutral-200 pb-2">
                  Project Photography (Firebase Storage)
                </h3>

                {/* Cover Image */}
                <div className="border border-neutral-200 bg-neutral-50 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#151515]">
                        Cover Image <span className="text-xs font-normal text-[#C2410C]">(required to publish)</span>
                      </h4>
                      <p className="text-xs text-neutral-600">
                        Main hero thumbnail displayed on the Projects listing and homepage Featured cards.
                      </p>
                    </div>
                    <div>
                      <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            void handleUploadSection('cover', e.target.files);
                            e.target.value = '';
                          }
                        }}
                      />
                      <button
                        type="button"
                        disabled={Boolean(uploadingSection)}
                        onClick={() => coverInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#151515] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs font-semibold min-h-[36px]"
                      >
                        <Upload className="w-3.5 h-3.5" aria-hidden />
                        <span>{uploadingSection === 'cover' ? 'Uploading…' : form.coverImage ? 'Replace Cover' : 'Upload Cover'}</span>
                      </button>
                    </div>
                  </div>

                  {form.coverImage ? (
                    <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-4 bg-white border border-neutral-200 p-3">
                      <div className="aspect-[4/3] bg-neutral-900 overflow-hidden">
                        <img
                          src={form.coverImage.url}
                          alt={form.coverImage.alt || form.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-2">
                        <div>
                          <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                            Caption
                          </label>
                          <input
                            type="text"
                            value={form.coverImage.caption}
                            maxLength={300}
                            onChange={(e) =>
                              setForm((prev) =>
                                prev.coverImage
                                  ? { ...prev, coverImage: { ...prev.coverImage, caption: e.target.value } }
                                  : prev
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 focus:border-[#151515] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                            Alt text
                          </label>
                          <input
                            type="text"
                            value={form.coverImage.alt}
                            maxLength={300}
                            onChange={(e) =>
                              setForm((prev) =>
                                prev.coverImage
                                  ? { ...prev, coverImage: { ...prev.coverImage, alt: e.target.value } }
                                  : prev
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 focus:border-[#151515] focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, coverImage: null }))}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden /> Remove Cover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500 py-4 text-center border border-dashed border-neutral-300 bg-white">
                      No cover image selected yet.
                    </p>
                  )}
                </div>

                <ImageListEditor
                  title="Before Photos"
                  helper="Pre-work site photographs. When both Before and After have photos, the public page displays an interactive comparison slider."
                  images={form.beforeImages}
                  uploading={uploadingSection === 'before'}
                  onUploadFiles={(files) => void handleUploadSection('before', files)}
                  onUpdateMeta={(i, patch) => updateImageListItem('beforeImages', i, patch)}
                  onMove={(i, dir) => moveImageListItem('beforeImages', i, dir)}
                  onRemove={(i) => removeImageListItem('beforeImages', i)}
                />

                <ImageListEditor
                  title="After Photos"
                  helper="Completed photographs paired with Before photos for side-by-side comparison."
                  images={form.afterImages}
                  uploading={uploadingSection === 'after'}
                  onUploadFiles={(files) => void handleUploadSection('after', files)}
                  onUpdateMeta={(i, patch) => updateImageListItem('afterImages', i, patch)}
                  onMove={(i, dir) => moveImageListItem('afterImages', i, dir)}
                  onRemove={(i) => removeImageListItem('afterImages', i)}
                />

                <ImageListEditor
                  title="Project Gallery"
                  helper="Additional detail, framing, joinery, and finished space photographs. Reorder freely."
                  images={form.galleryImages}
                  uploading={uploadingSection === 'gallery'}
                  allowSetCover
                  onUploadFiles={(files) => void handleUploadSection('gallery', files)}
                  onUpdateMeta={(i, patch) => updateImageListItem('galleryImages', i, patch)}
                  onMove={(i, dir) => moveImageListItem('galleryImages', i, dir)}
                  onRemove={(i) => removeImageListItem('galleryImages', i)}
                  onSetCover={(img) => setForm((prev) => ({ ...prev, coverImage: img }))}
                />
              </div>

              {/* Section 4: Optional Verified Testimonial */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold border-b border-neutral-200 pb-2">
                  Customer Testimonial (Optional — Verified Only)
                </h3>
                <label className="flex items-start gap-2.5 text-sm text-neutral-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.testimonialVerified}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, testimonialVerified: e.target.checked }))
                    }
                    className="mt-1 accent-[#C2410C]"
                  />
                  <span>
                    I confirm this is a real, verified customer testimonial with permission to publish.
                    (Leave unchecked to omit testimonials completely.)
                  </span>
                </label>

                {form.testimonialVerified && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-neutral-50 border border-neutral-200 p-4">
                    <div className="md:col-span-2">
                      <label htmlFor="pf-t-quote" className="block text-xs font-semibold text-neutral-700 mb-1">
                        Client Quote *
                      </label>
                      <textarea
                        id="pf-t-quote"
                        rows={2}
                        maxLength={1000}
                        value={form.testimonialQuote}
                        onChange={(e) => setForm((prev) => ({ ...prev, testimonialQuote: e.target.value }))}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pf-t-author" className="block text-xs font-semibold text-neutral-700 mb-1">
                        Client Name *
                      </label>
                      <input
                        id="pf-t-author"
                        type="text"
                        maxLength={100}
                        value={form.testimonialAuthor}
                        onChange={(e) => setForm((prev) => ({ ...prev, testimonialAuthor: e.target.value }))}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pf-t-loc" className="block text-xs font-semibold text-neutral-700 mb-1">
                        Suburb (optional)
                      </label>
                      <input
                        id="pf-t-loc"
                        type="text"
                        maxLength={100}
                        value={form.testimonialLocation}
                        onChange={(e) => setForm((prev) => ({ ...prev, testimonialLocation: e.target.value }))}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 5: SEO & Publishing Controls */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold border-b border-neutral-200 pb-2">
                  SEO &amp; Publishing Settings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="pf-seo-title" className="block text-xs font-semibold text-neutral-700 mb-1">
                      SEO Title <span className="font-mono text-neutral-400">({form.seoTitle.length}/160)</span>
                    </label>
                    <input
                      id="pf-seo-title"
                      type="text"
                      maxLength={160}
                      value={form.seoTitle}
                      onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      placeholder={form.title ? `${form.title} | Dynamite Carpentry PTY Ltd` : 'Optional custom page title'}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[40px]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="pf-seo-desc" className="block text-xs font-semibold text-neutral-700 mb-1">
                      SEO Description <span className="font-mono text-neutral-400">({form.seoDescription.length}/320)</span>
                    </label>
                    <textarea
                      id="pf-seo-desc"
                      rows={2}
                      maxLength={320}
                      value={form.seoDescription}
                      onChange={(e) => setForm((prev) => ({ ...prev, seoDescription: e.target.value }))}
                      placeholder="Concise summary for search engines and social share previews."
                      className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="pf-status" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Publication Status
                    </label>
                    <select
                      id="pf-status"
                      value={form.status}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, status: e.target.value as PortfolioStatus }))
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white focus:border-[#151515] focus:outline-none min-h-[40px]"
                    >
                      <option value="draft">Draft (Hidden from public)</option>
                      <option value="published">Published (Live on website)</option>
                      <option value="archived">Archived (Hidden from public)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pf-order" className="block text-xs font-semibold text-neutral-700 mb-1">
                      Display Order (lower shows first)
                    </label>
                    <input
                      id="pf-order"
                      type="number"
                      min={0}
                      max={10000}
                      value={form.displayOrder}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) || 0 }))
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-300 focus:border-[#151515] focus:outline-none min-h-[40px] tabular-nums"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2.5 text-sm font-medium text-[#151515] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                        className="accent-[#C2410C]"
                      />
                      <span>Feature this project on the Homepage Featured Projects section (when Published)</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Footer Actions */}
            <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2.5 px-5 sm:px-6 py-4 bg-neutral-50 border-t border-neutral-200">
              <button
                type="button"
                disabled={saving || Boolean(uploadingSection)}
                onClick={() => void closeModal()}
                className="px-4 py-2.5 border border-neutral-300 bg-white text-sm font-medium text-neutral-700 hover:border-[#151515] disabled:opacity-50 min-h-[42px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || Boolean(uploadingSection)}
                onClick={() => void handleSave('draft')}
                className="px-4 py-2.5 border border-[#151515] bg-white text-[#151515] text-sm font-semibold hover:bg-neutral-100 disabled:opacity-50 min-h-[42px]"
              >
                {saving ? 'Saving…' : 'Save as Draft'}
              </button>
              <button
                type="button"
                disabled={saving || Boolean(uploadingSection)}
                onClick={() => void handleSave('published')}
                className="px-5 py-2.5 bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold disabled:opacity-50 min-h-[42px]"
              >
                {saving ? 'Saving…' : editingProject?.status === 'published' ? 'Save Published Changes' : 'Save & Publish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => !deleting && setConfirmDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-portfolio-title"
            className="w-full max-w-md bg-white border border-neutral-300 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-portfolio-title" className="font-display text-lg font-bold text-[#151515]">
              Delete Portfolio Project?
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">
              This will permanently delete <strong>{confirmDelete.title}</strong>, its private
              budget record, and all uploaded Firebase Storage photos associated with it. This
              action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 border border-neutral-300 text-sm font-medium text-[#151515] hover:border-[#151515]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-semibold disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
