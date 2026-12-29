import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  addExpense,
  deleteExpense,
  listExpenses,
  listProjects,
} from '../../lib/workspaceService';
import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  ProjectExpense,
  WorkspaceProject,
} from '../../types/workspace';

export function ExpensesPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [expenses, setExpenses] = useState<ProjectExpense[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    projectId: '',
    category: 'Material Purchases' as ExpenseCategory,
    description: '',
    amount: 0,
    expenseDate: new Date().toISOString().slice(0, 10),
    receiptUrl: '',
  });

  const loadAll = useCallback(async () => {
    if (!user || role !== 'admin') return;
    const [e, p] = await Promise.all([listExpenses(), listProjects('admin', user.uid)]);
    setExpenses(e);
    setProjects(p);
  }, [user, role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8">
        <h1 className="font-display text-xl font-bold">Financial Records Restricted</h1>
        <p className="text-sm text-neutral-600 mt-1">Only authorized administrators can view or record project expenses.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === form.projectId);
    if (!proj) return;
    setError(null);
    try {
      await addExpense({
        projectId: proj.id,
        projectName: proj.name,
        category: form.category,
        description: form.description,
        amount: form.amount,
        expenseDate: form.expenseDate,
        receiptUrl: form.receiptUrl,
        enteredByName: profile?.fullName || user?.displayName || 'Admin',
      });
      setShowForm(false);
      setForm({ ...form, description: '', amount: 0, receiptUrl: '' });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record expense.');
    }
  };

  const spendByProject = new Map<string, number>();
  expenses.forEach((ex) => {
    spendByProject.set(ex.projectId, (spendByProject.get(ex.projectId) ?? 0) + Number(ex.amount || 0));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Project Expenses</h1>
          <p className="text-sm text-neutral-600">Track material, subcontractor, equipment, and transport costs against project budgets.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden />
          <span>Record Expense</span>
        </button>
      </div>

      {error && <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">{error}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Project *</label>
              <select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                <option value="">Select project…</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Amount (AUD) *</label>
              <input required type="number" min={0} step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="w-full px-3 py-2 border border-neutral-300 tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Date *</label>
              <input required type="date" value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Description *</label>
              <input required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Spotted gum decking boards — supplier invoice" className="w-full px-3 py-2 border border-neutral-300" />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2 bg-[#151515] text-white text-sm font-semibold">Save Expense</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-neutral-300 text-sm">Cancel</button>
          </div>
        </form>
      )}

      {/* Budget vs Actual Summary */}
      {projects.length > 0 && (
        <div className="bg-white border border-neutral-200 overflow-hidden">
          <div className="p-4 border-b border-neutral-200">
            <h2 className="font-display text-base font-bold">Budget vs Recorded Expenses</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-xs text-neutral-600">
                <tr>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4 text-right">Budget</th>
                  <th className="py-3 px-4 text-right">Expenses</th>
                  <th className="py-3 px-4 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {projects.filter((p) => !p.archived).map((p) => {
                  const spent = spendByProject.get(p.id) ?? 0;
                  const rem = Number(p.budget || 0) - spent;
                  return (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-semibold">{p.projectCode} — {p.name}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">${Number(p.budget || 0).toLocaleString('en-AU', { minimumFractionDigits: 2 })}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">${spent.toLocaleString('en-AU', { minimumFractionDigits: 2 })}</td>
                      <td className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${rem < 0 ? 'text-red-700' : 'text-emerald-800'}`}>
                        ${rem.toLocaleString('en-AU', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expense Ledger */}
      <div className="bg-white border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200">
          <h2 className="font-display text-base font-bold">Recorded Expenses ({expenses.length})</h2>
        </div>
        {expenses.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No expenses recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-xs text-neutral-600">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">{ex.expenseDate}</td>
                    <td className="py-3 px-4">{ex.projectName}</td>
                    <td className="py-3 px-4 text-xs">{ex.category}</td>
                    <td className="py-3 px-4">{ex.description}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      ${Number(ex.amount).toLocaleString('en-AU', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button type="button" onClick={() => void deleteExpense(ex.id).then(() => loadAll())} className="text-red-700 inline-flex items-center">
                        <Trash2 className="w-4 h-4" aria-label="Delete expense" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
