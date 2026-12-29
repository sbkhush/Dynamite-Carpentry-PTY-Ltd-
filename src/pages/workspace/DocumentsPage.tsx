import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Trash2, Upload } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  deleteDocumentMeta,
  listDocuments,
  listProjects,
  uploadProjectFile,
} from '../../lib/workspaceService';
import {
  DOCUMENT_CATEGORIES,
  DocumentCategory,
  ProjectDocument,
  WorkspaceProject,
} from '../../types/workspace';

export function DocumentsPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [searchParams] = useSearchParams();
  const [docs, setDocs] = useState<ProjectDocument[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [projectId, setProjectId] = useState(searchParams.get('projectId') ?? '');
  const [taskId] = useState(searchParams.get('taskId') ?? '');
  const [category, setCategory] = useState<DocumentCategory>('progress');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!user || !role) return;
    const [d, p] = await Promise.all([listDocuments(role, user.uid), listProjects(role, user.uid)]);
    setDocs(d);
    setProjects(p);
  }, [user, role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const availableCategories = role === 'admin'
    ? DOCUMENT_CATEGORIES
    : DOCUMENT_CATEGORIES.filter((c) => c !== 'receipts');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Select an image (JPG, PNG, WebP) or PDF document to upload.');
      return;
    }
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) {
      setError('Select a project first.');
      return;
    }
    setUploading(true);
    setError(null);
    setSuccess(null);
    try {
      await uploadProjectFile({
        file: selectedFile,
        projectId: proj.id,
        projectName: proj.name,
        taskId,
        category,
        uploadedByName: profile?.fullName || user?.displayName || user?.email || 'Member',
        visibleToUids: [...proj.assignedMemberIds, ...proj.assignedSubcontractorIds],
      });
      setSelectedFile(null);
      setSuccess('File uploaded to Firebase Storage and linked to the project.');
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setError(
        msg.includes('storage/unauthorized') || msg.includes('storage/')
          ? `${msg} (Ensure storage.rules are deployed to your Firebase Storage bucket.)`
          : msg
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">Photos &amp; Documents</h1>
        <p className="text-sm text-neutral-600">
          Upload site photos, before/after shots, drawings, and completion records (JPG, PNG, WebP, or PDF up to 10 MB).
        </p>
      </div>

      {error && <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">{error}</div>}
      {success && <div className="p-4 bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">{success}</div>}

      <form onSubmit={handleUpload} className="bg-white border border-neutral-200 p-6 space-y-4">
        <h2 className="font-display text-base font-bold flex items-center gap-2">
          <Upload className="w-4 h-4 text-[#C2410C]" aria-hidden />
          <span>Upload Project File</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Project *</label>
            <select required value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2 border border-neutral-300 bg-white min-h-[42px]">
              <option value="">Select project…</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)} className="w-full px-3 py-2 border border-neutral-300 bg-white capitalize min-h-[42px]">
              {availableCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">File (JPG, PNG, WebP, PDF) *</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs py-2"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold disabled:opacity-60 min-h-[42px]"
        >
          {uploading ? 'Uploading…' : 'Upload File'}
        </button>
      </form>

      <div className="bg-white border border-neutral-200">
        <div className="p-4 border-b border-neutral-200">
          <h2 className="font-display text-base font-bold">Stored Files ({docs.length})</h2>
        </div>
        {docs.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No project photos or documents uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {docs.map((item) => {
              const isImg = item.fileType.startsWith('image/');
              return (
                <article key={item.id} className="border border-neutral-200 bg-[#F5F5F3] flex flex-col">
                  {isImg ? (
                    <img
                      src={item.downloadUrl}
                      alt={item.fileName}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover bg-neutral-900"
                    />
                  ) : (
                    <div className="aspect-[4/3] bg-[#151515] text-white flex items-center justify-center p-4 text-xs font-mono text-center break-all">
                      PDF · {item.fileName}
                    </div>
                  )}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between bg-white">
                    <div>
                      <p className="text-[11px] font-mono text-[#C2410C] capitalize">{item.category} · {item.projectName}</p>
                      <p className="text-xs font-semibold text-[#151515] truncate mt-0.5">{item.fileName}</p>
                      <p className="text-[11px] text-neutral-500">By {item.uploadedByName}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                      <a href={item.downloadUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#151515] hover:text-[#C2410C]">
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden />
                        <span>Open</span>
                      </a>
                      {role === 'admin' && (
                        <button type="button" onClick={() => void deleteDocumentMeta(item.id).then(() => loadAll())} className="text-xs text-red-700 inline-flex items-center gap-1">
                          <Trash2 className="w-3.5 h-3.5" aria-hidden />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
