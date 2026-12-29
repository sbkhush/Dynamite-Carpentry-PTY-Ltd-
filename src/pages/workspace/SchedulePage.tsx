import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { listProjects, listTasks } from '../../lib/workspaceService';
import { ProjectTask, WorkspaceProject } from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

type CalendarView = 'daily' | 'weekly' | 'monthly';

export function SchedulePage() {
  const { user, role } = useWorkspaceAuth();
  const [view, setView] = useState<CalendarView>('weekly');
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !role) return;
    setLoading(true);
    void Promise.all([listTasks(role, user.uid), listProjects(role, user.uid)])
      .then(([t, p]) => {
        setTasks(t);
        setProjects(p);
      })
      .finally(() => setLoading(false));
  }, [user, role]);

  const baseDate = new Date(`${selectedDate}T00:00:00`);
  const inRange = (due: string, start: string) => {
    if (!due && !start) return false;
    const dStr = due || start;
    const d = new Date(`${dStr}T00:00:00`);
    const diffDays = (d.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24);
    if (view === 'daily') return dStr === selectedDate;
    if (view === 'weekly') return diffDays >= -1 && diffDays <= 6;
    return d.getMonth() === baseDate.getMonth() && d.getFullYear() === baseDate.getFullYear();
  };

  const visibleTasks = tasks
    .filter((t) => inRange(t.dueDate, t.startDate))
    .sort((a, b) => (a.dueDate || a.startDate).localeCompare(b.dueDate || b.startDate));

  // Simple scheduling conflict detector: same worker with 2+ open tasks due same date
  const conflictCounts = new Map<string, number>();
  visibleTasks.forEach((t) => {
    if (!t.assignedUserId || !t.dueDate || t.status === 'Completed' || t.status === 'Approved') return;
    const key = `${t.assignedUserId}|${t.dueDate}`;
    conflictCounts.set(key, (conflictCounts.get(key) ?? 0) + 1);
  });
  const conflicts = Array.from(conflictCounts.entries()).filter(([, c]) => c > 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Schedule</h1>
          <p className="text-sm text-neutral-600">View deadlines, milestones, and overlapping crew assignments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-300 text-sm min-h-[40px]"
          />
          <div className="flex border border-neutral-300 bg-white">
            {(['daily', 'weekly', 'monthly'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3 py-2 text-xs font-semibold capitalize min-h-[40px] ${
                  view === v ? 'bg-[#151515] text-white' : 'text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {conflicts.length > 0 && (
        <div role="alert" className="p-4 bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-2.5 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden />
          <p>
            <strong>{conflicts.length} potential scheduling conflict(s):</strong> one or more workers have multiple open tasks due on the same date.
          </p>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Loading schedule…</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-neutral-200 p-6">
            <h2 className="font-display text-base font-bold mb-4 capitalize">
              {view} Task Schedule ({visibleTasks.length})
            </h2>
            {visibleTasks.length === 0 ? (
              <p className="text-sm text-neutral-500 py-8 text-center">No scheduled tasks in this window.</p>
            ) : (
              <div className="divide-y divide-neutral-200">
                {visibleTasks.map((t) => {
                  const hasConflict = Boolean(
                    t.assignedUserId && t.dueDate && (conflictCounts.get(`${t.assignedUserId}|${t.dueDate}`) ?? 0) > 1
                  );
                  return (
                    <div key={t.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#151515]">{t.title}</p>
                        <p className="text-xs text-neutral-600">
                          {t.projectName} · {t.assignedUserName || 'Unassigned'}
                        </p>
                        {hasConflict && (
                          <p className="text-[11px] font-semibold text-amber-800 mt-0.5">
                            Schedule conflict on {t.dueDate}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-neutral-600 tabular-nums">
                          {t.dueDate || t.startDate}
                        </span>
                        <StatusTag value={t.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-neutral-200 p-6">
            <h2 className="font-display text-base font-bold mb-4">Project Milestones</h2>
            {projects.length === 0 ? (
              <p className="text-sm text-neutral-500">No active project milestones.</p>
            ) : (
              <div className="divide-y divide-neutral-200">
                {projects
                  .filter((p) => !p.archived)
                  .slice(0, 8)
                  .map((p) => (
                    <div key={p.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold truncate">{p.name}</p>
                        <StatusTag value={p.status} />
                      </div>
                      <p className="font-mono text-xs text-neutral-500 tabular-nums">
                        {p.startDate || 'TBD'} → {p.expectedCompletionDate || 'TBD'}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
