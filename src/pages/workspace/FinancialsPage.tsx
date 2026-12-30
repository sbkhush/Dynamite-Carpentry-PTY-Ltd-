import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ExternalLink, Plus, Printer, Trash2 } from 'lucide-react';
import {
  PrintableDocumentData,
  PrintableDocumentModal,
} from '../../components/workspace/PrintableDocumentModal';
import { StatusBadge } from '../../components/workspace/StatusBadge';
import { formatCurrencyAUD } from '../../config/siteConfig';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  createProjectInvoice,
  deleteProjectInvoice,
  listInvoicePayments,
  listProjectInvoices,
  listProjectQuotes,
  listSubcontractorInvoices,
  recordInvoicePayment,
  reviewSubcontractorInvoice,
} from '../../lib/financeService';
import {
  addExpense,
  deleteExpense,
  listExpenses,
  listProjects,
} from '../../lib/workspaceService';
import { generateReferenceCode } from '../../lib/validation';
import {
  calculateProjectProfitability,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  InvoicePayment,
  PAYMENT_METHODS,
  PaymentMethod,
  ProjectExpense,
  ProjectInvoice,
  ProjectQuote,
  SUB_INVOICE_STATUSES,
  SubcontractorInvoice,
  SubInvoiceStatus,
  WorkspaceProject,
} from '../../types/workspace';

type TabKey = 'overview' | 'expenses' | 'invoices' | 'subcontractors';

export function FinancialsPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [tab, setTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [quotes, setQuotes] = useState<ProjectQuote[]>([]);
  const [invoices, setInvoices] = useState<ProjectInvoice[]>([]);
  const [payments, setPayments] = useState<InvoicePayment[]>([]);
  const [expenses, setExpenses] = useState<ProjectExpense[]>([]);
  const [subInvoices, setSubInvoices] = useState<SubcontractorInvoice[]>([]);

  const [previewDoc, setPreviewDoc] = useState<PrintableDocumentData | null>(null);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<ProjectInvoice | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Bank Transfer');
  const [payRef, setPayRef] = useState('');

  // Quick Expense form
  const [expProjectId, setExpProjectId] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Material Purchases');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Quick Invoice form
  const [invProjectId, setInvProjectId] = useState('');
  const [invDesc, setInvDesc] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invDueDate, setInvDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });

  const loadData = useCallback(async () => {
    if (!user || role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [pList, qList, invList, payList, expList, subList] = await Promise.all([
        listProjects('admin', user.uid),
        listProjectQuotes('admin', user.uid),
        listProjectInvoices('admin', user.uid),
        listInvoicePayments('admin', user.uid),
        listExpenses(),
        listSubcontractorInvoices('admin', user.uid),
      ]);
      setProjects(pList);
      setQuotes(qList);
      setInvoices(invList);
      setPayments(payList);
      setExpenses(expList);
      setSubInvoices(subList);
      if (pList.length > 0 && !expProjectId) setExpProjectId(pList[0].id);
      if (pList.length > 0 && !invProjectId) setInvProjectId(pList[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load financial records.');
    } finally {
      setLoading(false);
    }
  }, [user, role, expProjectId, invProjectId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const paidByInvoice = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of payments) {
      map.set(p.invoiceId, (map.get(p.invoiceId) ?? 0) + p.amount);
    }
    return map;
  }, [payments]);

  const totals = useMemo(() => {
    const quotedAmount = quotes.reduce((s, q) => s + q.totalAmount, 0);
    const approvedAmount =
      invoices.filter((i) => i.status !== 'Void').reduce((s, i) => s + i.totalAmount, 0) ||
      projects.reduce((s, p) => s + (p.budget || 0), 0);

    let materialExpenses = 0;
    let labourExpenses = 0;
    let subcontractorCosts = 0;
    let otherExpenses = 0;
    for (const e of expenses) {
      if (e.category === 'Material Purchases') materialExpenses += e.amount;
      else if (e.category === 'Labour Expenses') labourExpenses += e.amount;
      else if (e.category === 'Subcontractor Costs') subcontractorCosts += e.amount;
      else otherExpenses += e.amount;
    }

    const paymentsReceived = payments.reduce((s, p) => s + p.amount, 0);
    const profitability = calculateProjectProfitability({
      quotedAmount,
      approvedAmount,
      materialExpenses,
      labourExpenses,
      subcontractorCosts,
      otherExpenses,
      paymentsReceived,
    });

    return {
      quotedAmount,
      approvedAmount,
      materialExpenses,
      labourExpenses,
      subcontractorCosts,
      otherExpenses,
      paymentsReceived,
      ...profitability,
    };
  }, [quotes, invoices, projects, expenses, payments]);

  const chartData = useMemo(() => {
    return projects.slice(0, 8).map((proj) => {
      const pInv = invoices
        .filter((i) => i.projectId === proj.id && i.status !== 'Void')
        .reduce((s, i) => s + i.totalAmount, 0);
      const pExp = expenses
        .filter((e) => e.projectId === proj.id)
        .reduce((s, e) => s + e.amount, 0);
      return {
        name: proj.projectCode,
        Revenue: Math.round((pInv || proj.budget || 0) * 100) / 100,
        Costs: Math.round(pExp * 100) / 100,
      };
    });
  }, [projects, invoices, expenses]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8 text-sm text-neutral-700">
        Company financial management is strictly restricted to administrator accounts.
      </div>
    );
  }

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.id === expProjectId);
    if (!project) return;
    setError(null);
    try {
      await addExpense({
        projectId: project.id,
        projectName: project.name,
        category: expCategory,
        description: expDesc,
        amount: Number(expAmount),
        expenseDate: expDate,
        receiptUrl: '',
        enteredByName: profile?.fullName || user?.email || 'Admin',
      });
      setExpDesc('');
      setExpAmount('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save expense.');
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.id === invProjectId);
    if (!project) return;
    setError(null);
    try {
      await createProjectInvoice({
        invoiceNumber: generateReferenceCode('INV'),
        projectId: project.id,
        projectName: project.name,
        customerName: project.customerName,
        customerPhone: project.customerPhone,
        customerUid: project.customerUid || '',
        siteAddress: project.siteAddress,
        lineItems: [{ description: invDesc, quantity: 1, unitPrice: Number(invAmount) }],
        includeGst: true,
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: invDueDate,
        status: 'Issued',
        actorName: profile?.fullName || user?.email || 'Admin',
      });
      setInvDesc('');
      setInvAmount('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create invoice.');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice) return;
    setError(null);
    try {
      await recordInvoicePayment({
        invoice: paymentModalInvoice,
        amount: Number(payAmount),
        paymentDate: new Date().toISOString().slice(0, 10),
        method: payMethod,
        reference: payRef,
        notes: '',
        existingPaidTotal: paidByInvoice.get(paymentModalInvoice.id) ?? 0,
        actorName: profile?.fullName || user?.email || 'Admin',
      });
      setPaymentModalInvoice(null);
      setPayAmount('');
      setPayRef('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record payment.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Financial Management</h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Track revenue, material/labour/subcontractor costs, margins, customer invoices, and payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 border border-neutral-300 bg-white p-1" role="tablist">
          {([
            { id: 'overview', label: 'Profitability' },
            { id: 'expenses', label: 'Expenses' },
            { id: 'invoices', label: 'Invoices & Payments' },
            { id: 'subcontractors', label: 'Sub Invoices' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#151515] text-white'
                  : 'text-neutral-700 hover:bg-[#F5F5F3]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="bg-white border border-neutral-200 p-8 text-sm text-neutral-600">
          Loading financial records…
        </p>
      ) : (
        <>
          {/* Overview / Profitability Tab */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 p-5">
                  <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">Approved / Invoiced</p>
                  <p className="font-display text-2xl font-bold text-[#151515] mt-2 tabular-nums">
                    {formatCurrencyAUD(totals.approvedAmount)}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    Quoted: {formatCurrencyAUD(totals.quotedAmount)}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 p-5">
                  <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">Total Costs</p>
                  <p className="font-display text-2xl font-bold text-[#151515] mt-2 tabular-nums">
                    {formatCurrencyAUD(totals.totalCosts)}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    Mat: {formatCurrencyAUD(totals.materialExpenses)} · Lab: {formatCurrencyAUD(totals.labourExpenses)}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 p-5">
                  <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">Payments Received</p>
                  <p className="font-display text-2xl font-bold text-[#15803D] mt-2 tabular-nums">
                    {formatCurrencyAUD(totals.paymentsReceived)}
                  </p>
                  <p className="text-xs text-[#C2410C] mt-1 tabular-nums font-medium">
                    Outstanding: {formatCurrencyAUD(totals.outstandingBalance)}
                  </p>
                </div>
                <div className="bg-[#151515] text-white p-5">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#FB923C]">Gross Margin</p>
                  <p className="font-display text-2xl font-bold mt-2 tabular-nums">
                    {formatCurrencyAUD(totals.grossMargin)}
                  </p>
                  <p className="text-xs text-neutral-300 mt-1 tabular-nums">
                    Margin: {totals.marginPercent}%
                  </p>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 p-6">
                <h2 className="font-display text-base font-bold text-[#151515] mb-4">
                  Revenue vs Recorded Costs by Project
                </h2>
                {chartData.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-8 text-center">
                    Create projects and record expenses or invoices to populate margin comparisons.
                  </p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(val: unknown) => formatCurrencyAUD(Number(val))} />
                        <Legend />
                        <Bar dataKey="Revenue" fill="#151515" />
                        <Bar dataKey="Costs" fill="#C2410C" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Expenses Tab */}
          {tab === 'expenses' && (
            <div className="space-y-6">
              <form onSubmit={handleAddExpense} className="bg-white border border-neutral-200 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Project</label>
                  <select
                    required
                    value={expProjectId}
                    onChange={(e) => setExpProjectId(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Category</label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm"
                  />
                </div>
                <div className="lg:col-span-5">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
                  <input
                    type="text"
                    required
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="e.g. Spotted gum decking timber order / Carpenter labour 2 days"
                    className="w-full px-3 py-2 border border-neutral-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={projects.length === 0}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] h-[38px]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add Expense</span>
                </button>
              </form>

              <div className="bg-white border border-neutral-200 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-left">
                    <tr>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Date</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Project</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Category</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Description</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Amount</th>
                      <th className="py-3 px-4 w-12" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {expenses.map((e) => (
                      <tr key={e.id}>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums">{e.expenseDate}</td>
                        <td className="py-3 px-4 font-medium">{e.projectName}</td>
                        <td className="py-3 px-4 text-xs text-neutral-600">{e.category}</td>
                        <td className="py-3 px-4 text-xs text-neutral-700">{e.description}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatCurrencyAUD(e.amount)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            aria-label="Delete expense"
                            onClick={async () => {
                              await deleteExpense(e.id);
                              await loadData();
                            }}
                            className="text-neutral-400 hover:text-red-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Customer Invoices & Payments Tab */}
          {tab === 'invoices' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateInvoice} className="bg-white border border-neutral-200 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Project</label>
                  <select
                    required
                    value={invProjectId}
                    onChange={(e) => setInvProjectId(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Invoice Line Description</label>
                  <input
                    type="text"
                    required
                    value={invDesc}
                    onChange={(e) => setInvDesc(e.target.value)}
                    placeholder="e.g. Lockup stage progress claim (ex. GST)"
                    className="w-full px-3 py-2 border border-neutral-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Subtotal ex. GST ($)</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={invAmount}
                    onChange={(e) => setInvAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={invDueDate}
                    onChange={(e) => setInvDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={projects.length === 0}
                  className="sm:col-span-2 lg:col-span-5 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#151515] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Issue Tax Invoice (+10% GST)</span>
                </button>
              </form>

              <div className="bg-white border border-neutral-200 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-left">
                    <tr>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Invoice #</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Project / Client</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Total</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Paid</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Status</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {invoices.map((inv) => {
                      const paid = paidByInvoice.get(inv.id) ?? 0;
                      const balance = Math.max(0, inv.totalAmount - paid);
                      return (
                        <tr key={inv.id}>
                          <td className="py-3.5 px-4 font-mono text-xs font-medium">{inv.invoiceNumber}</td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#151515]">{inv.projectName}</p>
                            <p className="text-xs text-neutral-500">{inv.customerName} · Due {inv.dueDate || '—'}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                            {formatCurrencyAUD(inv.totalAmount)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#15803D]">
                            {formatCurrencyAUD(paid)}
                          </td>
                          <td className="py-3.5 px-4"><StatusBadge value={inv.status} /></td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewDoc({
                                  docType: 'TAX INVOICE',
                                  docNumber: inv.invoiceNumber,
                                  issueDate: inv.issueDate,
                                  secondaryDateLabel: 'Due Date',
                                  secondaryDateValue: inv.dueDate,
                                  status: inv.status,
                                  customerName: inv.customerName,
                                  customerEmail: inv.customerEmail,
                                  customerPhone: inv.customerPhone,
                                  siteAddress: inv.siteAddress,
                                  title: inv.projectName,
                                  lineItems: inv.lineItems,
                                  subtotal: inv.subtotal,
                                  gstAmount: inv.gstAmount,
                                  totalAmount: inv.totalAmount,
                                  amountPaid: paid,
                                  notes: inv.notes,
                                  paymentDetails: inv.paymentDetails,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-neutral-300 text-xs font-medium"
                            >
                              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>PDF</span>
                            </button>
                            {balance > 0.01 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPaymentModalInvoice(inv);
                                  setPayAmount(balance.toFixed(2));
                                }}
                                className="px-2.5 py-1.5 bg-[#C2410C] text-white text-xs font-semibold hover:bg-[#9A3412]"
                              >
                                Record Payment
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label="Delete invoice"
                              onClick={async () => {
                                await deleteProjectInvoice(inv.id);
                                await loadData();
                              }}
                              className="p-1.5 text-neutral-400 hover:text-red-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Subcontractor Invoices Review Tab */}
          {tab === 'subcontractors' && (
            <div className="bg-white border border-neutral-200 overflow-x-auto">
              {subInvoices.length === 0 ? (
                <p className="p-10 text-center text-sm text-neutral-500">
                  No subcontractor invoices submitted yet.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-left">
                    <tr>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Invoice #</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Subcontractor / Project</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Amount</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Status</th>
                      <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">File</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {subInvoices.map((si) => (
                      <tr key={si.id}>
                        <td className="py-3.5 px-4 font-mono text-xs font-medium">{si.invoiceNumber}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#151515]">{si.subcontractorName}</p>
                          <p className="text-xs text-neutral-500">{si.projectName} · {si.description}</p>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatCurrencyAUD(si.amount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <StatusBadge value={si.status} />
                            <select
                              value={si.status}
                              onChange={async (e) => {
                                await reviewSubcontractorInvoice(
                                  si,
                                  e.target.value as SubInvoiceStatus,
                                  si.adminNotes,
                                  profile?.fullName || 'Admin'
                                );
                                await loadData();
                              }}
                              className="text-xs border border-neutral-300 px-1.5 py-1 bg-white"
                            >
                              {SUB_INVOICE_STATUSES.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {si.attachmentUrl ? (
                            <a
                              href={si.attachmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C]"
                            >
                              <span>Open</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-xs text-neutral-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

      {/* Payment Modal */}
      {paymentModalInvoice && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setPaymentModalInvoice(null)}
        >
          <form
            onSubmit={handleRecordPayment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-neutral-200 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#151515]">
              Record Payment · {paymentModalInvoice.invoiceNumber}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Amount (AUD)</label>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Reference</label>
              <input
                type="text"
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="e.g. EFT Receipt #12345"
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalInvoice(null)}
                className="px-4 py-2 border border-neutral-300 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412]"
              >
                Save Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {previewDoc && (
        <PrintableDocumentModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
      )}
    </div>
  );
}
