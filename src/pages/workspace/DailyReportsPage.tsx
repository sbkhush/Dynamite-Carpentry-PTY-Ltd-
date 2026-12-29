import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  listDailyReports,
  listProjects,
  listTasks,
  reviewDailyReport,
  submitDailyReport,
} from '../../lib/workspaceService';
import {
  DailyReport,
  ProjectTask,
  REPORT_STATUSES,
  ReportStatus,
  WorkspaceProject,
} from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

export function DailyReportsPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [reviewing, setReviewing] = useState<DailyReport | null>(null);
  const [reviewStatus, setReviewStatus] = useState<ReportStatus>('Approved');
  const [reviewFeedback, setReviewFeedback] = useState('');

  const [form, setForm] = useState({
    projectId: '',
    taskId: '',
    workDate: new Date().toISOString().slice(0, 10),
    startTime: '07:00',
    endTime: '15:30',
    workCompleted: '',
    workRemaining: '',
    issuesEncountered: '',
    materialsRequired: '',
    notes: '',
    beforePhotoCount: 0,
    afterPhotoCount: 0,
  });

  const loadAll = useCallback(async () => {
    if (!user || !role) return;
    setLoading(true);
    setError(null);
    try {
      const [r, p, t] = await Promise.all([
        listDailyReports(role, user.uid),
        listProjects(role, user.uid),
        listTasks(role, user.uid),
      ]);
      setReports(r);
      setProjects(p);
      setTasks(t);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load daily reports.');
    } finally {
      setLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === form.projectId);
    if (!proj) return;
    const task = tasks.find((t) => t.id === form.taskId);
    setError(null);
    try {
      await submitDailyReport({
        ...form,
        projectId: proj.id,
        projectName: proj.name,
        taskId: task?.id ?? '',
        taskName: task?.title ?? '',
        authorName: profile?.fullName || user?.displayName || user?.email || 'Worker',
      });
      setShowForm(false);
      setForm({
        ...form,
        workCompleted: '',
        workRemaining: '',
        issuesEncountered: '',
        materialsRequired: '',
        notes: '',
        beforePhotoCount: 0,
        afterPhotoCount: 0,
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report.');
    }
  };

  const handleReviewSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewing) return;
    setError(null);
    try {
      await reviewDailyReport(reviewing, reviewStatus, reviewFeedback);
      setReviewing(null);
      setReviewFeedback('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Daily Work Reports</h1>
          <p className="text-sm text-neutral-600">Track completed work, remaining scope, materials needed, and site issues.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden />
          <span>Submit Daily Report</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">New Daily Report</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Project *</label>
              <select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                <option value="">Select project…</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Task (optional)</label>
              <select value={form.taskId} onChange={(e) => setForm({ ...form, taskId: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                <option value="">General site work</option>
                {tasks.filter((t) => !form.projectId || t.projectId === form.projectId).map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Work Date *</label>
              <input type="date" required value={form.workDate} onChange={(e) => setForm({ ...form, workDate: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Start Time</label>
              <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">End Time</label>
              <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Before Photos</label>
                <input type="number" min={0} max={100} value={form.beforePhotoCount} onChange={(e) => setForm({ ...form, beforePhotoCount: Number(e.target.value) })} className="w-full px-3 py-2 border border-neutral-300 tabular-nums" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">After Photos</label>
                <input type="number" min={0} max={100} value={form.afterPhotoCount} onChange={(e) => setForm({ ...form, afterPhotoCount: Number(e.target.value) })} className="w-full px-3 py-2 border border-neutral-300 tabular-nums" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Work Completed Today *</label>
            <textarea required minLength={3} rows={3} value={form.workCompleted} onChange={(e) => setForm({ ...form, workCompleted: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Work Remaining</label>
              <textarea rows={2} value={form.workRemaining} onChange={(e) => setForm({ ...form, workRemaining: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Issues Encountered</label>
              <textarea rows={2} value={form.issuesEncountered} onChange={(e) => setForm({ ...form, issuesEncountered: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Materials Required</label>
              <input value={form.materialsRequired} onChange={(e) => setForm({ ...form, materialsRequired: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Notes</label>
              <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>
          <p className="text-xs text-neutral-500">Upload corresponding before/after photographs in the Photos &amp; Docs tab under the same project.</p>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 bg-[#151515] text-white text-sm font-semibold">Submit Report</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 border border-neutral-300 text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Loading reports…</p>
      ) : reports.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-10 text-center text-sm text-neutral-600">
          No daily work reports submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <article key={r.id} className="bg-white border border-neutral-200 p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-[#C2410C] tabular-nums">{r.workDate} · {r.startTime}–{r.endTime}</p>
                  <h2 className="font-display text-lg font-bold text-[#151515]">{r.projectName}</h2>
                  <p className="text-xs text-neutral-600">By {r.authorName}{r.taskName ? ` · Task: ${r.taskName}` : ''}</p>
                </div>
                <StatusTag value={r.status} />
              </div>
              <div className="text-sm text-neutral-800 space-y-2">
                <p><strong>Completed:</strong> {r.workCompleted}</p>
                {r.workRemaining && <p><strong>Remaining:</strong> {r.workRemaining}</p>}
                {r.issuesEncountered && <p className="text-red-800"><strong>Issues:</strong> {r.issuesEncountered}</p>}
                {r.materialsRequired && <p><strong>Materials Needed:</strong> {r.materialsRequired}</p>}
                {r.notes && <p className="text-neutral-600"><strong>Notes:</strong> {r.notes}</p>}
                {r.adminFeedback && (
                  <p className="p-3 bg-[#F5F5F3] border border-neutral-200 text-xs">
                    <strong>Admin Feedback:</strong> {r.adminFeedback}
                  </p>
                )}
              </div>
              {role === 'admin' && (
                <div className="pt-3 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => { setReviewing(r); setReviewStatus(r.status === 'Submitted' ? 'Approved' : r.status); setReviewFeedback(r.adminFeedback); }}
                    className="px-3.5 py-1.5 border border-neutral-300 text-xs font-semibold hover:border-[#151515]"
                  >
                    Review / Update Status
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {reviewing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setReviewing(null)}>
          <form onSubmit={handleReviewSave} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white border border-neutral-200 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Review Daily Report</h2>
            <p className="text-xs text-neutral-600">{reviewing.projectName} — {reviewing.authorName} ({reviewing.workDate})</p>
            <div>
              <label className="block text-xs font-semibold mb-1">Status</label>
              <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value as ReportStatus)} className="w-full px-3 py-2 border border-neutral-300 bg-white text-sm">
                {REPORT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Feedback / Revision Note</label>
              <textarea rows={3} value={reviewFeedback} onChange={(e) => setReviewFeedback(e.target.value)} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewing(null)} className="px-4 py-2 border border-neutral-300 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-[#151515] text-white text-sm font-semibold">Save Review</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
