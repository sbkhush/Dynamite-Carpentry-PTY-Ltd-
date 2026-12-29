import React, { useCallback, useEffect, useState } from 'react';
import { Archive, Plus, Trash2 } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  createProject,
  deleteProject,
  listProjects,
  listWorkspaceUsers,
  updateProject,
} from '../../lib/workspaceService';
import {
  PRIORITY_LEVELS,
  PriorityLevel,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  ProjectCategory,
  ProjectStatus,
  WorkspaceProject,
  WorkspaceUser,
} from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

export function ProjectsPage() {
  const { user, role } = useWorkspaceAuth();
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [users, setUsers] = useState<WorkspaceUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<WorkspaceProject | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [form, setForm] = useState({
    projectCode: `PRJ-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900 + 100))}`,
    name: '',
    customerName: '',
    customerPhone: '',
    siteAddress: '',
    category: 'General Carpentry' as ProjectCategory,
    description: '',
    startDate: '',
    expectedCompletionDate: '',
    priority: 'Medium' as PriorityLevel,
    budget: 0,
    status: 'New' as ProjectStatus,
    assignedMemberIds: [] as string[],
    assignedSubcontractorIds: [] as string[],
    specialInstructions: '',
  });

  const loadAll = useCallback(async () => {
    if (!user || !role) return;
    setLoading(true);
    setError(null);
    try {
      const p = await listProjects(role, user.uid);
      setProjects(p);
      if (role === 'admin') {
        const u = await listWorkspaceUsers().catch(() => []);
        setUsers(u.filter((m) => m.accountStatus === 'active'));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      projectCode: `PRJ-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900 + 100))}`,
      name: '',
      customerName: '',
      customerPhone: '',
      siteAddress: '',
      category: 'General Carpentry',
      description: '',
      startDate: new Date().toISOString().slice(0, 10),
      expectedCompletionDate: '',
      priority: 'Medium',
      budget: 0,
      status: 'New',
      assignedMemberIds: [],
      assignedSubcontractorIds: [],
      specialInstructions: '',
    });
    setShowForm(true);
  };

  const openEdit = (p: WorkspaceProject) => {
    setEditing(p);
    setForm({
      projectCode: p.projectCode,
      name: p.name,
      customerName: p.customerName,
      customerPhone: p.customerPhone,
      siteAddress: p.siteAddress,
      category: p.category,
      description: p.description,
      startDate: p.startDate,
      expectedCompletionDate: p.expectedCompletionDate,
      priority: p.priority,
      budget: p.budget,
      status: p.status,
      assignedMemberIds: p.assignedMemberIds,
      assignedSubcontractorIds: p.assignedSubcontractorIds,
      specialInstructions: p.specialInstructions,
    });
    setShowForm(true);
  };

  const toggleMember = (uid: string, listKey: 'assignedMemberIds' | 'assignedSubcontractorIds') => {
    setForm((prev) => ({
      ...prev,
      [listKey]: prev[listKey].includes(uid)
        ? prev[listKey].filter((id) => id !== uid)
        : [...prev[listKey], uid],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateProject(editing.id, {
          ...form,
          archived: editing.archived,
          sourceEnquiryId: editing.sourceEnquiryId,
        });
      } else {
        await createProject(form);
      }
      setShowForm(false);
      setEditing(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const teamMembers = users.filter((u) => u.role === 'team_member');
  const subcontractors = users.filter((u) => u.role === 'subcontractor');

  const filtered = projects.filter((p) => {
    if (!showArchived && p.archived) return false;
    if (showArchived && !p.archived) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.projectCode.toLowerCase().includes(q) ||
      p.siteAddress.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">
            {role === 'admin' ? 'Projects' : 'My Assigned Projects'}
          </h1>
          <p className="text-sm text-neutral-600">
            {role === 'admin'
              ? 'Create, assign, and track carpentry projects across sites.'
              : 'View job instructions, site locations, and timelines for assigned projects.'}
          </p>
        </div>
        {role === 'admin' && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[42px]"
          >
            <Plus className="w-4 h-4" aria-hidden />
            <span>New Project</span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-neutral-200 p-4 flex flex-col md:flex-row md:items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search project code, name, suburb…"
          className="flex-1 px-3 py-2 border border-neutral-300 text-sm min-h-[40px]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
          className="px-3 py-2 border border-neutral-300 text-sm bg-white min-h-[40px]"
        >
          <option value="all">All Statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {role === 'admin' && (
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`px-3.5 py-2 text-xs font-semibold border min-h-[40px] ${
              showArchived ? 'bg-[#151515] text-white border-[#151515]' : 'bg-white border-neutral-300'
            }`}
          >
            {showArchived ? 'Showing Archived' : 'View Archived'}
          </button>
        )}
      </div>

      {/* Create / Edit Project Modal */}
      {showForm && role === 'admin' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowForm(false)}>
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl bg-white border border-neutral-200 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="font-display text-xl font-bold">{editing ? 'Edit Project' : 'Create New Project'}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Project ID *</label>
                <input required value={form.projectCode} onChange={(e) => setForm({ ...form, projectCode: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 font-mono" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Project Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Customer Name *</label>
                <input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Customer Phone</label>
                <input value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  {PROJECT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold mb-1">Site Address *</label>
                <input required value={form.siteAddress} onChange={(e) => setForm({ ...form, siteAddress: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Expected Completion</label>
                <input type="date" value={form.expectedCompletionDate} onChange={(e) => setForm({ ...form, expectedCompletionDate: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as PriorityLevel })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  {PRIORITY_LEVELS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Budget Estimate (AUD)</label>
                <input type="number" min={0} step="100" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} className="w-full px-3 py-2 border border-neutral-300 tabular-nums" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description / Scope</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Special Site Instructions</label>
              <textarea rows={2} value={form.specialInstructions} onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold mb-2">Assign Team Members</p>
                {teamMembers.length === 0 ? (
                  <p className="text-xs text-neutral-500">No active team members yet.</p>
                ) : (
                  <div className="border border-neutral-200 p-2 space-y-1 max-h-36 overflow-y-auto">
                    {teamMembers.map((m) => (
                      <label key={m.id} className="flex items-center gap-2 text-xs cursor-pointer py-1">
                        <input
                          type="checkbox"
                          checked={form.assignedMemberIds.includes(m.id)}
                          onChange={() => toggleMember(m.id, 'assignedMemberIds')}
                        />
                        <span>{m.fullName} ({m.tradeCategory})</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold mb-2">Assign Subcontractors</p>
                {subcontractors.length === 0 ? (
                  <p className="text-xs text-neutral-500">No active subcontractors yet.</p>
                ) : (
                  <div className="border border-neutral-200 p-2 space-y-1 max-h-36 overflow-y-auto">
                    {subcontractors.map((m) => (
                      <label key={m.id} className="flex items-center gap-2 text-xs cursor-pointer py-1">
                        <input
                          type="checkbox"
                          checked={form.assignedSubcontractorIds.includes(m.id)}
                          onChange={() => toggleMember(m.id, 'assignedSubcontractorIds')}
                        />
                        <span>{m.fullName} ({m.tradeCategory})</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-neutral-300 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 bg-[#151515] text-white text-sm font-semibold">
                {saving ? 'Saving…' : editing ? 'Update Project' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Project List */}
      {loading ? (
        <p className="text-sm text-neutral-500">Loading projects…</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-10 text-center space-y-2">
          <p className="font-display font-bold text-[#151515]">No projects found</p>
          <p className="text-sm text-neutral-600">
            {role === 'admin' ? 'Create your first project or convert a customer enquiry.' : 'Assigned projects will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((p) => (
            <article key={p.id} className="bg-white border border-neutral-200 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#C2410C] tabular-nums">{p.projectCode} · {p.category}</p>
                    <h2 className="font-display text-lg font-bold text-[#151515] mt-0.5">{p.name}</h2>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusTag value={p.status} />
                    <StatusTag value={p.priority} />
                  </div>
                </div>
                <p className="text-xs text-neutral-600"><strong>Site:</strong> {p.siteAddress}</p>
                {p.description && <p className="text-sm text-neutral-700 leading-relaxed">{p.description}</p>}
                {p.specialInstructions && (
                  <p className="text-xs bg-[#F5F5F3] border border-neutral-200 p-3 text-neutral-800">
                    <strong>Instructions:</strong> {p.specialInstructions}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-600 pt-1">
                  <span className="tabular-nums">Start: {p.startDate || 'TBD'}</span>
                  <span className="tabular-nums">Due: {p.expectedCompletionDate || 'TBD'}</span>
                  {role === 'admin' && (
                    <span className="font-mono text-[#151515] tabular-nums">
                      Budget: ${Number(p.budget || 0).toLocaleString('en-AU')}
                    </span>
                  )}
                </div>
              </div>

              {role === 'admin' && (
                <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(p)} className="px-3 py-1.5 border border-neutral-300 text-xs font-semibold hover:border-[#151515]">
                      Edit / Assign
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void updateProject(p.id, { ...p, archived: !p.archived }).then(() => loadAll())
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-300 text-xs font-medium"
                    >
                      <Archive className="w-3.5 h-3.5" aria-hidden />
                      <span>{p.archived ? 'Restore' : 'Archive'}</span>
                    </button>
                  </div>
                  {confirmDelete === p.id ? (
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => void deleteProject(p.id).then(() => { setConfirmDelete(null); void loadAll(); })} className="px-2.5 py-1 bg-red-700 text-white text-xs font-semibold">
                        Confirm
                      </button>
                      <button type="button" onClick={() => setConfirmDelete(null)} className="px-2.5 py-1 border text-xs">Cancel</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(p.id)} className="text-xs text-red-700 inline-flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" aria-hidden />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
