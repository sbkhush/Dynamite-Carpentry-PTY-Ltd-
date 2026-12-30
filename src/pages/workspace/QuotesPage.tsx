import React, { useCallback, useEffect, useState } from 'react';
import { FileText, Plus, Printer, Trash2 } from 'lucide-react';
import {
  PrintableDocumentData,
  PrintableDocumentModal,
} from '../../components/workspace/PrintableDocumentModal';
import { StatusBadge } from '../../components/workspace/StatusBadge';
import { formatCurrencyAUD, SITE_CONFIG } from '../../config/siteConfig';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  createProjectInvoice,
  createProjectQuote,
  deleteProjectQuote,
  listProjectQuotes,
  updateQuoteStatus,
} from '../../lib/financeService';
import { listProjects } from '../../lib/workspaceService';
import { generateReferenceCode } from '../../lib/validation';
import {
  calculateDocumentTotals,
  LineItem,
  ProjectQuote,
  QUOTE_DOC_STATUSES,
  QuoteDocStatus,
  WorkspaceProject,
} from '../../types/workspace';

export function QuotesPage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [quotes, setQuotes] = useState<ProjectQuote[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PrintableDocumentData | null>(null);

  // Builder form state
  const [quoteNumber, setQuoteNumber] = useState(() => generateReferenceCode('QT'));
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [includeGst, setIncludeGst] = useState(true);
  const [notes, setNotes] = useState('Quote includes carpentry labour and specified materials.');
  const [exclusions, setExclusions] = useState(
    'Electrical and plumbing works by appropriately licensed independent subcontractors unless itemised above. Council permits excluded unless specified.'
  );
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: '', quantity: 1, unitPrice: 0 },
  ]);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!user || role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [qList, pList] = await Promise.all([
        listProjectQuotes('admin', user.uid),
        listProjects('admin', user.uid),
      ]);
      setQuotes(qList);
      setProjects(pList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load quotations.');
    } finally {
      setLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8 text-sm text-neutral-700">
        Formal quotations are restricted to administrator accounts.
      </div>
    );
  }

  const previewTotals = calculateDocumentTotals(lineItems, includeGst);

  const updateLineItem = (idx: number, field: keyof LineItem, value: string | number) => {
    setLineItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !title.trim()) {
      setError('Customer name and quote title are required.');
      return;
    }
    const validItems = lineItems.filter((l) => l.description.trim() && l.quantity > 0);
    if (validItems.length === 0) {
      setError('Add at least one line item with description and quantity.');
      return;
    }

    setSaving(true);
    try {
      await createProjectQuote({
        quoteNumber,
        projectId,
        customerName,
        customerEmail,
        customerPhone,
        siteAddress,
        title,
        lineItems: validItems,
        includeGst,
        validUntil,
        notes,
        exclusions,
        status: 'Draft',
        actorName: profile?.fullName || user?.email || 'Admin',
      });
      setShowBuilder(false);
      setQuoteNumber(generateReferenceCode('QT'));
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setSiteAddress('');
      setProjectId('');
      setTitle('');
      setLineItems([{ description: '', quantity: 1, unitPrice: 0 }]);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save quotation.');
    } finally {
      setSaving(false);
    }
  };

  const handleConvertToInvoice = async (q: ProjectQuote) => {
    if (!q.projectId) {
      setError('Link this quotation to a project first before creating a Tax Invoice.');
      return;
    }
    const proj = projects.find((p) => p.id === q.projectId);
    setError(null);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const due = new Date();
      due.setDate(due.getDate() + 14);
      await createProjectInvoice({
        invoiceNumber: generateReferenceCode('INV'),
        projectId: q.projectId,
        projectName: proj?.name || q.title,
        quoteId: q.id,
        customerName: q.customerName,
        customerEmail: q.customerEmail,
        customerPhone: q.customerPhone,
        customerUid: q.customerUid,
        siteAddress: q.siteAddress,
        lineItems: q.lineItems,
        includeGst: q.gstAmount > 0,
        issueDate: today,
        dueDate: due.toISOString().slice(0, 10),
        notes: q.notes,
        status: 'Issued',
        actorName: profile?.fullName || user?.email || 'Admin',
      });
      await updateQuoteStatus(q.id, 'Converted', profile?.fullName || 'Admin', q.projectId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert quotation to invoice.');
    }
  };

  const openPrintPreview = (q: ProjectQuote) => {
    setPreviewDoc({
      docType: 'QUOTATION',
      docNumber: q.quoteNumber,
      issueDate: new Date().toISOString().slice(0, 10),
      secondaryDateLabel: 'Valid Until',
      secondaryDateValue: q.validUntil,
      status: q.status,
      customerName: q.customerName,
      customerEmail: q.customerEmail,
      customerPhone: q.customerPhone,
      siteAddress: q.siteAddress,
      title: q.title,
      lineItems: q.lineItems,
      subtotal: q.subtotal,
      gstAmount: q.gstAmount,
      totalAmount: q.totalAmount,
      notes: q.notes,
      exclusions: q.exclusions,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Quotations</h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Build GST-compliant customer quotations, print PDFs, and convert approved quotes to invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowBuilder((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showBuilder ? 'Close Builder' : 'New Quotation'}</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      {/* Quote Builder */}
      {showBuilder && (
        <form onSubmit={handleSaveQuote} className="bg-white border border-neutral-200 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
            <h2 className="font-display text-lg font-bold text-[#151515]">Create Written Quotation</h2>
            <span className="font-mono text-xs text-neutral-600">{quoteNumber}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Quote Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Rear Spotted Gum Deck"
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Link to Project</label>
              <select
                value={projectId}
                onChange={(e) => {
                  const id = e.target.value;
                  setProjectId(id);
                  const found = projects.find((p) => p.id === id);
                  if (found) {
                    if (!customerName) setCustomerName(found.customerName);
                    if (!customerPhone) setCustomerPhone(found.customerPhone);
                    if (!siteAddress) setSiteAddress(found.siteAddress);
                    if (!title) setTitle(found.name);
                  }
                }}
                className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white"
              >
                <option value="">Standalone quote (link later)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectCode} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Customer Phone</label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Customer Email</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Valid Until</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Site Address</label>
              <input
                type="text"
                value={siteAddress}
                onChange={(e) => setSiteAddress(e.target.value)}
                placeholder={SITE_CONFIG.address}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-600">
                Line Items
              </h3>
              <button
                type="button"
                onClick={() => setLineItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0 }])}
                className="text-xs font-semibold text-[#C2410C] hover:text-[#9A3412]"
              >
                + Add Line Item
              </button>
            </div>
            <div className="space-y-2">
              {lineItems.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    required
                    placeholder="Scope description (labour / material)"
                    value={item.description}
                    onChange={(e) => updateLineItem(idx, 'description', e.target.value)}
                    className="col-span-12 sm:col-span-6 px-3 py-2 border border-neutral-300 text-sm"
                  />
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => updateLineItem(idx, 'quantity', Number(e.target.value))}
                    aria-label="Quantity"
                    className="col-span-4 sm:col-span-2 px-3 py-2 border border-neutral-300 text-sm font-mono tabular-nums"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateLineItem(idx, 'unitPrice', Number(e.target.value))}
                    aria-label="Unit Price"
                    placeholder="Unit $"
                    className="col-span-6 sm:col-span-3 px-3 py-2 border border-neutral-300 text-sm font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    disabled={lineItems.length === 1}
                    onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove line item"
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center h-9 text-neutral-400 hover:text-red-700 disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-neutral-200">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeGst}
                  onChange={(e) => setIncludeGst(e.target.checked)}
                  className="accent-[#C2410C]"
                />
                <span>Include 10% GST</span>
              </label>
              <div className="flex items-center gap-6 text-sm font-mono tabular-nums">
                <span className="text-neutral-600">Sub: {formatCurrencyAUD(previewTotals.subtotal)}</span>
                <span className="text-neutral-600">GST: {formatCurrencyAUD(previewTotals.gstAmount)}</span>
                <span className="font-bold text-[#0D0D0D]">
                  Total: {formatCurrencyAUD(previewTotals.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Notes &amp; Inclusions</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Exclusions</label>
              <textarea
                rows={3}
                value={exclusions}
                onChange={(e) => setExclusions(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowBuilder(false)}
              className="px-4 py-2.5 border border-neutral-300 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#151515] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Quotation'}
            </button>
          </div>
        </form>
      )}

      {/* Quotations Table */}
      <div className="bg-white border border-neutral-200 overflow-x-auto">
        {loading ? (
          <p className="p-8 text-sm text-neutral-600">Loading quotations…</p>
        ) : quotes.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <FileText className="w-7 h-7 text-neutral-400 mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-neutral-800">No quotations created yet</p>
            <p className="text-xs text-neutral-500">
              Click “New Quotation” above to create a branded quote with GST calculation and PDF printing.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-left">
              <tr>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Quote #</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Title / Customer</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Total (AUD)</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600">Status</th>
                <th className="py-3 px-4 text-xs font-mono uppercase tracking-wider text-neutral-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-[#F5F5F3]/60">
                  <td className="py-3.5 px-4 font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                    {q.quoteNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#151515]">{q.title}</p>
                    <p className="text-xs text-neutral-600">{q.customerName}{q.siteAddress ? ` · ${q.siteAddress}` : ''}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                    {formatCurrencyAUD(q.totalAmount)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <StatusBadge value={q.status} />
                      <select
                        aria-label={`Change status for ${q.quoteNumber}`}
                        value={q.status}
                        onChange={async (e) => {
                          await updateQuoteStatus(q.id, e.target.value as QuoteDocStatus, profile?.fullName || 'Admin');
                          await loadData();
                        }}
                        className="text-xs border border-neutral-300 px-1.5 py-1 bg-white"
                      >
                        {QUOTE_DOC_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openPrintPreview(q)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-neutral-300 text-xs font-medium hover:border-[#0D0D0D]"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>PDF</span>
                    </button>
                    {q.status === 'Approved' && (
                      <button
                        type="button"
                        onClick={() => void handleConvertToInvoice(q)}
                        className="px-2.5 py-1.5 bg-[#C2410C] text-white text-xs font-semibold hover:bg-[#9A3412]"
                      >
                        Create Invoice
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete quote ${q.quoteNumber}`}
                      onClick={async () => {
                        await deleteProjectQuote(q.id);
                        await loadData();
                      }}
                      className="p-1.5 text-neutral-400 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {previewDoc && (
        <PrintableDocumentModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
      )}
    </div>
  );
}
