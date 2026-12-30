import React, { useCallback, useEffect, useState } from 'react';
import { FileUp, Receipt } from 'lucide-react';
import { StatusBadge } from '../../components/workspace/StatusBadge';
import { formatCurrencyAUD } from '../../config/siteConfig';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  listSubcontractorInvoices,
  submitSubcontractorInvoice,
} from '../../lib/financeService';
import { listProjects } from '../../lib/workspaceService';
import { SubcontractorInvoice, WorkspaceProject } from '../../types/workspace';

export function SubcontractorInvoicesPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [invoices, setInvoices] = useState<SubcontractorInvoice[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!user || !role) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [invList, projList] = await Promise.all([
        listSubcontractorInvoices(role, user.uid),
        listProjects(role, user.uid),
      ]);
      setInvoices(invList);
      setProjects(projList);
      if (projList.length > 0 && !projectId) {
        setProjectId(projList[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your invoices.');
    } finally {
      setLoading(false);
    }
  }, [user, role, projectId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const project = projects.find((p) => p.id === projectId);
    if (!project) {
      setError('Select an assigned project before submitting an invoice.');
      return;
    }

    setSubmitting(true);
    try {
      await submitSubcontractorInvoice({
        invoiceNumber,
        subcontractorName: profile?.fullName || user?.email || 'Subcontractor',
        projectId: project.id,
        projectName: project.name,
        amount: Number(amount),
        description,
        submittedDate: new Date().toISOString().slice(0, 10),
        file,
      });
      setInvoiceNumber('');
      setAmount('');
      setDescription('');
      setFile(null);
      setSuccess('Invoice submitted for administrator review.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit invoice.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">My Invoices</h1>
        <p className="text-sm text-neutral-600 mt-0.5">
          Submit your invoices or completion claims for assigned jobs and track approval status.
          Only your own submissions are visible here.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="p-3.5 bg-green-50 border border-green-200 text-xs font-medium text-green-800">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-neutral-200 pb-3">
          <FileUp className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#151515]">Submit New Invoice</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Invoice Number *</label>
            <input
              type="text"
              required
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="e.g. SUB-1042"
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Assigned Project *</label>
            <select
              required
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white"
            >
              {projects.length === 0 ? (
                <option value="">No assigned projects</option>
              ) : (
                projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectCode} — {p.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Amount (AUD) *</label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Work Completed Description *</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summary of completed trade stage or callout"
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Attach PDF / Photo (optional)</label>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs text-neutral-600 file:mr-2 file:py-1.5 file:px-3 file:border file:border-neutral-300 file:bg-[#F5F5F3] file:text-xs file:font-semibold"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || projects.length === 0}
            className="px-5 py-2.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Invoice'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-neutral-200 overflow-x-auto">
        {loading ? (
          <p className="p-8 text-sm text-neutral-600">Loading submissions…</p>
        ) : invoices.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Receipt className="w-7 h-7 text-neutral-400 mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-neutral-800">No invoices submitted yet</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-left">
              <tr>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Invoice #</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Project</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Amount</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Status</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3.5 px-4 font-mono text-xs font-medium">{inv.invoiceNumber}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#151515]">{inv.projectName}</p>
                    <p className="text-xs text-neutral-500">{inv.submittedDate}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                    {formatCurrencyAUD(inv.amount)}
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge value={inv.status} /></td>
                  <td className="py-3.5 px-4 text-xs text-neutral-600">{inv.adminNotes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
