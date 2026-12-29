import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckSquare, ClipboardList, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  listActivityLogs,
  listDailyReports,
  listExpenses,
  listProjects,
  listTasks,
  listWorkspaceUsers,
} from '../../lib/workspaceService';
import {
  ActivityLog,
  DailyReport,
  ProjectExpense,
  ProjectTask,
  WorkspaceProject,
  WorkspaceUser,
} from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

const CHART_COLORS = ['#151515', '#F58220', '#525252', '#C2410C', '#A3A3A3', '#16A34A', '#DC2626', '#737373'];

export function WorkspaceDashboardPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [users, setUsers] = useState<WorkspaceUser[]>([]);
  const [expenses, setExpenses] = useState<ProjectExpense[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !role) return;
    setLoading(true);
    const loadAll = async () => {
      try {
        const [p, t, r] = await Promise.all([
          listProjects(role, user.uid),
          listTasks(role, user.uid),
          listDailyReports(role, user.uid),
        ]);
        setProjects(p);
        setTasks(t);
        setReports(r);

        if (role === 'admin') {
          const [u, e, l] = await Promise.all([
            listWorkspaceUsers().catch(() => []),
            listExpenses().catch(() => []),
            listActivityLogs(10).catch(() => []),
          ]);
          setUsers(u);
          setExpenses(e);
          setLogs(l);
        }
      } finally {
        setLoading(false);
      }
    };
    void loadAll();
  }, [user, role]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const pendingTasks = tasks.filter((t) => t.status === 'Pending');
  const activeTasks = tasks.filter((t) => t.status === 'In Progress' || t.status === 'Accepted');
  const completedTasks = tasks.filter((t) => t.status === 'Completed' || t.status === 'Approved');
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && t.dueDate < todayStr && t.status !== 'Completed' && t.status !== 'Approved'
  );
  const upcomingTasks = tasks
    .filter((t) => t.dueDate && t.dueDate >= todayStr && t.status !== 'Completed' && t.status !== 'Approved')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 bg-white border border-neutral-200 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white border border-neutral-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Worker / Subcontractor Mobile-First Dashboard
  if (role !== 'admin') {
    const todaysJobs = tasks.filter(
      (t) =>
        (t.startDate && t.startDate <= todayStr && (!t.dueDate || t.dueDate >= todayStr)) ||
        t.status === 'In Progress'
    );
    return (
      <div className="space-y-6">
        <div className="bg-[#151515] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#F58220] mb-1">
              {role === 'subcontractor' ? 'SUBCONTRACTOR PORTAL' : 'TEAM MEMBER DASHBOARD'}
            </p>
            <h1 className="font-display text-2xl font-bold">
              Welcome back, {profile?.fullName || user?.displayName || 'Team Member'}
            </h1>
            <p className="text-sm text-neutral-300 mt-1">
              Track your assigned jobs, log progress, and submit daily site reports.
            </p>
          </div>
          <Link
            to="/workspace/attendance"
            className="inline-flex items-center justify-center px-5 py-3 bg-[#F58220] text-[#151515] text-sm font-bold whitespace-nowrap min-h-[44px]"
          >
            Site Check-In
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Today's Jobs", val: todaysJobs.length },
            { label: 'Pending Tasks', val: pendingTasks.length },
            { label: 'Active Tasks', val: activeTasks.length },
            { label: 'Completed Tasks', val: completedTasks.length },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-neutral-200 p-5">
              <p className="text-xs text-neutral-500">{stat.label}</p>
              <p className="font-display text-3xl font-bold text-[#151515] mt-1 tabular-nums">
                {stat.val}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-neutral-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold">Upcoming Deadlines</h2>
              <Link to="/workspace/tasks" className="text-xs font-semibold text-[#C2410C] hover:underline">
                All Tasks →
              </Link>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="text-sm text-neutral-600">No upcoming task deadlines assigned yet.</p>
            ) : (
              <div className="divide-y divide-neutral-200">
                {upcomingTasks.map((t) => (
                  <Link
                    key={t.id}
                    to="/workspace/tasks"
                    className="py-3 flex items-center justify-between gap-4 hover:bg-neutral-50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#151515] truncate">{t.title}</p>
                      <p className="text-xs text-neutral-500 truncate">{t.projectName}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <StatusTag value={t.status} />
                      <p className="text-[11px] font-mono text-neutral-500 mt-1 tabular-nums">{t.dueDate}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-neutral-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold">My Assigned Projects</h2>
              <Link to="/workspace/projects" className="text-xs font-semibold text-[#C2410C] hover:underline">
                View All →
              </Link>
            </div>
            {projects.length === 0 ? (
              <p className="text-sm text-neutral-600">No projects have been assigned to you yet.</p>
            ) : (
              <div className="divide-y divide-neutral-200">
                {projects.slice(0, 5).map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#151515] truncate">{p.name}</p>
                      <p className="text-xs text-neutral-500 truncate">{p.siteAddress}</p>
                    </div>
                    <StatusTag value={p.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // Admin Business Overview Dashboard (100% live Firestore metrics)
  const activeProjects = projects.filter((p) => p.status === 'In Progress' || p.status === 'Assigned');
  const completedProjects = projects.filter((p) => p.status === 'Completed');
  const pendingProjects = projects.filter((p) => p.status === 'New' || p.status === 'Planning');
  const activeSubcontractors = users.filter((u) => u.role === 'subcontractor' && u.accountStatus === 'active');
  const pendingReports = reports.filter((r) => r.status === 'Submitted');
  const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const statusMap = new Map<string, number>();
  projects.forEach((p) => {
    statusMap.set(p.status, (statusMap.get(p.status) ?? 0) + 1);
  });
  const projectStatusData = Array.from(statusMap.entries()).map(([name, value]) => ({ name, value }));

  const taskStatusMap = new Map<string, number>();
  tasks.forEach((t) => {
    taskStatusMap.set(t.status, (taskStatusMap.get(t.status) ?? 0) + 1);
  });
  const taskChartData = Array.from(taskStatusMap.entries()).map(([name, count]) => ({ name, count }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#C2410C] mb-1">OPERATIONS OVERVIEW</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#151515]">
            Dynamite Workspace
          </h1>
          <p className="text-sm text-neutral-600">
            Live metrics calculated directly from stored Firestore records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/workspace/projects"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#151515] text-white text-xs font-semibold hover:bg-[#F58220] hover:text-[#151515] transition-colors min-h-[40px]"
          >
            <Briefcase className="w-4 h-4" aria-hidden />
            <span>Manage Projects</span>
          </Link>
          <Link
            to="/workspace/team"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-neutral-300 bg-white text-[#151515] text-xs font-semibold hover:border-[#151515] min-h-[40px]"
          >
            <Users className="w-4 h-4" aria-hidden />
            <span>Invite Team</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Projects', value: projects.length, to: '/workspace/projects' },
          { label: 'Active Projects', value: activeProjects.length, to: '/workspace/projects' },
          { label: 'Completed Projects', value: completedProjects.length, to: '/workspace/projects' },
          { label: 'Pending Projects', value: pendingProjects.length, to: '/workspace/projects' },
          { label: 'Total Team', value: users.length, to: '/workspace/team' },
          { label: 'Active Subcontractors', value: activeSubcontractors.length, to: '/workspace/team' },
          { label: 'Tasks In Progress', value: activeTasks.length, to: '/workspace/tasks' },
          { label: 'Overdue Tasks', value: overdueTasks.length, to: '/workspace/tasks' },
          { label: 'Pending Reports', value: pendingReports.length, to: '/workspace/reports' },
          { label: 'Recorded Expenses', value: `$${totalExpenses.toLocaleString('en-AU', { maximumFractionDigits: 0 })}`, to: '/workspace/expenses' },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="bg-white border border-neutral-200 p-4 hover:border-[#F58220] transition-colors"
          >
            <p className="text-xs text-neutral-500">{kpi.label}</p>
            <p className="font-display text-2xl font-bold text-[#151515] mt-1 tabular-nums">
              {kpi.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 p-6">
          <h2 className="font-display text-base font-bold text-[#151515] mb-4">
            Project Status Distribution
          </h2>
          {projectStatusData.length === 0 ? (
            <p className="text-sm text-neutral-500 py-14 text-center">
              Create your first project to populate this chart.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={84}
                    label
                  >
                    {projectStatusData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 p-6">
          <h2 className="font-display text-base font-bold text-[#151515] mb-4">
            Task Completion Overview
          </h2>
          {taskChartData.length === 0 ? (
            <p className="text-sm text-neutral-500 py-14 text-center">
              Assign tasks inside projects to populate this chart.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#F58220" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity & Pending Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#C2410C]" aria-hidden />
              <span>Pending Daily Reports</span>
            </h2>
            <Link to="/workspace/reports" className="text-xs font-semibold text-[#C2410C] hover:underline">
              Review All →
            </Link>
          </div>
          {pendingReports.length === 0 ? (
            <p className="text-sm text-neutral-500">All daily reports have been reviewed.</p>
          ) : (
            <div className="divide-y divide-neutral-200">
              {pendingReports.slice(0, 5).map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{r.projectName}</p>
                    <p className="text-xs text-neutral-500 truncate">
                      {r.authorName} · {r.workDate}
                    </p>
                  </div>
                  <StatusTag value={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#C2410C]" aria-hidden />
              <span>Recent Activity</span>
            </h2>
            <Link to="/workspace/activity" className="text-xs font-semibold text-[#C2410C] hover:underline inline-flex items-center gap-1">
              <span>Full Log</span>
              <ArrowRight className="w-3 h-3" aria-hidden />
            </Link>
          </div>
          {logs.length === 0 ? (
            <p className="text-sm text-neutral-500">No workspace actions recorded yet.</p>
          ) : (
            <div className="divide-y divide-neutral-200">
              {logs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2.5 text-sm">
                  <p className="text-[#151515]">{log.summary}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{log.actorName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
