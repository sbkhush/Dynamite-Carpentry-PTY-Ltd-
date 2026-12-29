import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Upload } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  createTask,
  listProjects,
  listTasks,
  listWorkspaceUsers,
  updateTaskAdmin,
  updateTaskWorker,
} from '../../lib/workspaceService';
import {
  PRIORITY_LEVELS,
  PriorityLevel,
  ProjectTask,
  TASK_STATUSES,
  TaskStatus,
  WorkspaceProject,
  WorkspaceUser,
} from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

export function TasksPage() {
  const { user, role } = useWorkspaceAuth();
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [users, setUsers] = useState<WorkspaceUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [showCreate, setShowCreate] = useState(false);

  const [actionModal, setActionModal] = useState<{ task: ProjectTask; mode: 'complete' | 'issue' | 'materials' } | null>(null);
  const [actionText, setActionText] = useState('');

  const [form, setForm] = useState({
    projectId: '',
    title: '',
    description: '',
    assignedUserId: '',
    startDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    priority: 'Medium' as PriorityLevel,
    specialInstructions: '',
    agreedScope: '',
  });

  const loadAll = useCallback(async () => {
    if (!user || !role) return;
    setLoading(true);
    setError(null);
    try {
      const [t, p] = await Promise.all([listTasks(role, user.uid), listProjects(role, user.uid)]);
      setTasks(t);
      setProjects(p);
      if (role === 'admin') {
        const u = await listWorkspaceUsers().catch(() => []);
        setUsers(u.filter((m) => m.accountStatus === 'active'));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === form.projectId);
    if (!proj) return;
    const assignee = users.find((u) => u.id === form.assignedUserId);
    setError(null);
    try {
      await createTask({
        projectId: proj.id,
        projectName: proj.name,
        projectCode: proj.projectCode,
        siteAddress: proj.siteAddress,
        title: form.title,
        description: form.description,
        assignedUserId: assignee?.id ?? '',
        assignedUserName: assignee?.fullName ?? '',
        assignedRole: assignee
          ? assignee.role === 'subcontractor'
            ? 'subcontractor'
            : 'team_member'
          : 'unassigned',
        startDate: form.startDate,
        dueDate: form.dueDate,
        priority: form.priority,
        specialInstructions: form.specialInstructions,
        agreedScope: form.agreedScope,
      });
      setShowCreate(false);
      setForm({ ...form, title: '', description: '', specialInstructions: '', agreedScope: '' });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create task.');
    }
  };

  const quickWorkerStatus = async (task: ProjectTask, status: TaskStatus) => {
    setError(null);
    try {
      await updateTaskWorker(task, { status });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status } : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task status.');
    }
  };

  const submitActionModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionModal) return;
    const { task, mode } = actionModal;
    setError(null);
    try {
      if (mode === 'complete') {
        await updateTaskWorker(task, { status: 'Completed', completionNotes: actionText });
      } else if (mode === 'issue') {
        await updateTaskWorker(task, { status: 'Blocked', issueNotes: actionText });
      } else {
        await updateTaskWorker(task, { status: task.status, materialsRequested: actionText });
      }
      setActionModal(null);
      setActionText('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save update.');
    }
  };

  const filtered = statusFilter === 'all' ? tasks : tasks.filter((t) => t.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">
            {role === 'admin' ? 'Task Assignments' : 'My Tasks'}
          </h1>
          <p className="text-sm text-neutral-600">
            {role === 'admin'
              ? 'Assign and review tasks for team members and subcontractors.'
              : 'Accept assignments, track progress, report issues, and submit completion notes.'}
          </p>
        </div>
        {role === 'admin' && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[42px]"
          >
            <Plus className="w-4 h-4" aria-hidden />
            <span>Assign Task</span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">
          {error}
        </div>
      )}

      {showCreate && role === 'admin' && (
        <form onSubmit={handleCreateTask} className="bg-white border border-neutral-200 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">New Task Assignment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Project *</label>
              <select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                <option value="">Select project…</option>
                {projects.filter((p) => !p.archived).map((p) => <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Task Name *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Assign Worker / Subcontractor</label>
              <select value={form.assignedUserId} onChange={(e) => setForm({ ...form, assignedUserId: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                <option value="">Unassigned</option>
                {users.filter((u) => u.role !== 'admin').map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.role === 'subcontractor' ? 'Subcontractor' : u.tradeCategory})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Due Date</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as PriorityLevel })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                {PRIORITY_LEVELS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Agreed Scope (optional for subcontractors)</label>
              <input value={form.agreedScope} onChange={(e) => setForm({ ...form, agreedScope: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Description / Instructions</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2 bg-[#151515] text-white text-sm font-semibold">Create Task</button>
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-neutral-300 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {(['all', ...TASK_STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-semibold border min-h-[36px] ${
              statusFilter === st ? 'bg-[#151515] text-white border-[#151515]' : 'bg-white border-neutral-300'
            }`}
          >
            {st === 'all' ? 'All Tasks' : st}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading tasks…</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-10 text-center text-sm text-neutral-600">
          No tasks found for this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((task) => (
            <article key={task.id} className="bg-white border border-neutral-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-[#C2410C] tabular-nums">
                    {task.projectCode} · {task.projectName}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#151515] mt-0.5">{task.title}</h2>
                  <p className="text-xs text-neutral-600 mt-1">
                    {task.siteAddress} · Assigned to: <strong>{task.assignedUserName || 'Unassigned'}</strong> · Due: <span className="font-mono tabular-nums">{task.dueDate || 'TBD'}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusTag value={task.priority} />
                  <StatusTag value={task.status} />
                </div>
              </div>

              {task.description && <p className="text-sm text-neutral-700 leading-relaxed">{task.description}</p>}
              {task.agreedScope && (
                <p className="text-xs bg-[#F5F5F3] border border-neutral-200 p-3">
                  <strong>Agreed Scope:</strong> {task.agreedScope}
                </p>
              )}
              {task.issueNotes && (
                <p className="text-xs bg-red-50 border border-red-200 p-3 text-red-900">
                  <strong>Issue Reported:</strong> {task.issueNotes}
                </p>
              )}
              {task.materialsRequested && (
                <p className="text-xs bg-amber-50 border border-amber-200 p-3 text-amber-900">
                  <strong>Materials Requested:</strong> {task.materialsRequested}
                </p>
              )}
              {task.completionNotes && (
                <p className="text-xs bg-emerald-50 border border-emerald-200 p-3 text-emerald-900">
                  <strong>Completion Report:</strong> {task.completionNotes}
                </p>
              )}

              {/* Action Buttons */}
              <div className="pt-3 border-t border-neutral-200 flex flex-wrap gap-2">
                {role !== 'admin' && task.status !== 'Approved' && (
                  <>
                    {task.status === 'Pending' && (
                      <button type="button" onClick={() => void quickWorkerStatus(task, 'Accepted')} className="px-4 py-2 bg-[#151515] text-white text-xs font-bold min-h-[40px]">
                        Accept Task
                      </button>
                    )}
                    {(task.status === 'Accepted' || task.status === 'Pending' || task.status === 'Blocked') && (
                      <button type="button" onClick={() => void quickWorkerStatus(task, 'In Progress')} className="px-4 py-2 bg-[#F58220] text-[#151515] text-xs font-bold min-h-[40px]">
                        Start Work
                      </button>
                    )}
                    {task.status === 'In Progress' && (
                      <button type="button" onClick={() => void quickWorkerStatus(task, 'Accepted')} className="px-4 py-2 border border-neutral-300 text-xs font-semibold min-h-[40px]">
                        Pause Work
                      </button>
                    )}
                    <button type="button" onClick={() => { setActionModal({ task, mode: 'issue' }); setActionText(task.issueNotes); }} className="px-4 py-2 border border-red-300 text-red-800 text-xs font-semibold min-h-[40px]">
                      Report Issue
                    </button>
                    <button type="button" onClick={() => { setActionModal({ task, mode: 'materials' }); setActionText(task.materialsRequested); }} className="px-4 py-2 border border-neutral-300 text-xs font-semibold min-h-[40px]">
                      Request Materials
                    </button>
                    <Link
                      to={`/workspace/documents?projectId=${encodeURIComponent(task.projectId)}&taskId=${encodeURIComponent(task.id)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-neutral-300 text-xs font-semibold min-h-[40px]"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden />
                      <span>Upload Photos</span>
                    </Link>
                    <button type="button" onClick={() => { setActionModal({ task, mode: 'complete' }); setActionText(task.completionNotes); }} className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold min-h-[40px]">
                      Mark Completed
                    </button>
                  </>
                )}

                {role === 'admin' && task.status === 'Completed' && (
                  <button
                    type="button"
                    onClick={() =>
                      void updateTaskAdmin(task.id, { status: 'Approved' }, task.assignedUserId, task.title).then(() => loadAll())
                    }
                    className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold min-h-[38px]"
                  >
                    Approve Completed Task
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {actionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setActionModal(null)}>
          <form onSubmit={submitActionModal} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white border border-neutral-200 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">
              {actionModal.mode === 'complete'
                ? 'Submit Completion Report'
                : actionModal.mode === 'issue'
                  ? 'Report Issue / Delay'
                  : 'Request Materials'}
            </h2>
            <p className="text-xs text-neutral-600">{actionModal.task.title}</p>
            <textarea
              required
              rows={4}
              value={actionText}
              onChange={(e) => setActionText(e.target.value)}
              placeholder={
                actionModal.mode === 'complete'
                  ? 'Describe completed work and confirm photos uploaded.'
                  : actionModal.mode === 'issue'
                    ? 'Explain the site issue, delay, or safety blocker.'
                    : 'List timber, hardware, or consumable quantities needed.'
              }
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActionModal(null)} className="px-4 py-2 border border-neutral-300 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-[#151515] text-white text-sm font-semibold">Submit</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
