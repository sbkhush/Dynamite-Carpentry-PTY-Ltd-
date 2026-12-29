import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { listExpenses, listProjects, listTasks } from '../../lib/workspaceService';
import { ProjectExpense, ProjectTask, WorkspaceProject } from '../../types/workspace';

const COLORS = ['#151515', '#F58220', '#C2410C', '#525252', '#16A34A', '#DC2626', '#737373'];

export function AnalyticsPage() {
  const { user, role } = useWorkspaceAuth();
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [expenses, setExpenses] = useState<ProjectExpense[]>([]);

  useEffect(() => {
    if (!user || role !== 'admin') return;
    void Promise.all([listProjects('admin', user.uid), listTasks('admin', user.uid), listExpenses()]).then(
      ([p, t, e]) => {
        setProjects(p);
        setTasks(t);
        setExpenses(e);
      }
    );
  }, [user, role]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8">
        <h1 className="font-display text-xl font-bold">Access Restricted</h1>
        <p className="text-sm text-neutral-600 mt-1">Only administrators can access business reports.</p>
      </div>
    );
  }

  const byStatus = new Map<string, number>();
  projects.forEach((p) => byStatus.set(p.status, (byStatus.get(p.status) ?? 0) + 1));
  const statusData = Array.from(byStatus.entries()).map(([name, value]) => ({ name, value }));

  const byMonth = new Map<string, number>();
  projects
    .filter((p) => p.status === 'Completed' && p.expectedCompletionDate)
    .forEach((p) => {
      const m = p.expectedCompletionDate.slice(0, 7);
      byMonth.set(m, (byMonth.get(m) ?? 0) + 1);
    });
  const monthlyData = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, completed]) => ({ month, completed }));

  const taskMap = new Map<string, number>();
  tasks.forEach((t) => taskMap.set(t.status, (taskMap.get(t.status) ?? 0) + 1));
  const taskData = Array.from(taskMap.entries()).map(([name, count]) => ({ name, count }));

  const expMap = new Map<string, number>();
  expenses.forEach((e) => expMap.set(e.category, (expMap.get(e.category) ?? 0) + Number(e.amount || 0)));
  const expData = Array.from(expMap.entries()).map(([category, amount]) => ({ category, amount }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">Operational Reports</h1>
        <p className="text-sm text-neutral-600">All charts reflect actual stored Firebase records — zero sample placeholders.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 p-6">
          <h2 className="font-display text-base font-bold mb-4">Project Status Distribution</h2>
          {statusData.length === 0 ? <p className="text-sm text-neutral-500 py-14 text-center">No projects recorded yet.</p> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={84} label>
                    {statusData.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 p-6">
          <h2 className="font-display text-base font-bold mb-4">Monthly Project Completion</h2>
          {monthlyData.length === 0 ? <p className="text-sm text-neutral-500 py-14 text-center">No completed projects with dates yet.</p> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="completed" stroke="#151515" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 p-6">
          <h2 className="font-display text-base font-bold mb-4">Task Completion Breakdown</h2>
          {taskData.length === 0 ? <p className="text-sm text-neutral-500 py-14 text-center">No tasks created yet.</p> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskData}>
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

        <div className="bg-white border border-neutral-200 p-6">
          <h2 className="font-display text-base font-bold mb-4">Project Expenses by Category</h2>
          {expData.length === 0 ? <p className="text-sm text-neutral-500 py-14 text-center">No expenses recorded yet.</p> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#151515" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
