import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, MessageSquare, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { listQuoteRequests, QuoteRecord } from '../../lib/quoteService';
import { createProject, updateEnquiryPipeline } from '../../lib/workspaceService';
import { ENQUIRY_STATUSES, EnquiryStatus, ProjectCategory } from '../../types/workspace';
import { buildWhatsAppUrl } from '../../config/siteConfig';
import { StatusTag } from '../../components/workspace/StatusBadge';

function mapServiceToCategory(service: string): ProjectCategory {
  if (service.includes('Decking')) return 'Decking';
  if (service.includes('Pergola')) return 'Pergola';
  if (service.includes('Cladding')) return 'External Cladding';
  if (service.includes('Joinery')) return 'Fit-Off';
  if (service.includes('Renovation')) return 'House Renovation';
  return 'General Carpentry';
}

export function EnquiriesPage() {
  const { role } = useWorkspaceAuth();
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState<QuoteRecord[]>([]);
  const [selected, setSelected] = useState<QuoteRecord | null>(null);
  const [status, setStatus] = useState<EnquiryStatus>('new');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (role !== 'admin') return;
    try {
      const data = await listQuoteRequests(100);
      setEnquiries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customer enquiries.');
    }
  }, [role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8">
        <h1 className="font-display text-xl font-bold">Access Restricted</h1>
        <p className="text-sm text-neutral-600 mt-1">Only administrators can view customer enquiries.</p>
      </div>
    );
  }

  const selectRow = (item: QuoteRecord) => {
    setSelected(item);
    setStatus(item.status as EnquiryStatus);
    setNotes(item.adminNotes);
    setMsg(null);
    setError(null);
  };

  const handleSave = async () => {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      await updateEnquiryPipeline(selected.id, status, notes);
      setMsg('Enquiry status updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleConvertToProject = async () => {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      const projectId = await createProject({
        projectCode: selected.referenceCode,
        name: `${selected.service} — ${selected.name}`,
        customerName: selected.name,
        customerPhone: selected.phone,
        siteAddress: selected.suburb,
        category: mapServiceToCategory(selected.service),
        description: selected.description,
        startDate: new Date().toISOString().slice(0, 10),
        expectedCompletionDate: '',
        priority: 'Medium',
        budget: 0,
        status: 'Planning',
        assignedMemberIds: [],
        assignedSubcontractorIds: [],
        specialInstructions: `Converted from website enquiry ${selected.referenceCode}. Preferred contact: ${selected.contactMethod}.`,
        sourceEnquiryId: selected.id,
      });
      await updateEnquiryPipeline(selected.id, 'Converted to Project', notes || 'Converted to active project.', projectId);
      setMsg('Enquiry converted to project! Redirecting to Projects…');
      setTimeout(() => navigate('/workspace/projects'), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">Customer Enquiries</h1>
        <p className="text-sm text-neutral-600">Review public website quote requests and convert approved leads directly into projects.</p>
      </div>

      {error && <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">{error}</div>}
      {msg && <div className="p-4 bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-neutral-200 divide-y divide-neutral-200">
          {enquiries.length === 0 ? (
            <p className="p-6 text-sm text-neutral-500">No public enquiries submitted yet.</p>
          ) : (
            enquiries.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => selectRow(q)}
                className={`w-full text-left p-4 hover:bg-neutral-50 ${selected?.id === q.id ? 'bg-[#F5F5F3]' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs text-neutral-500">{q.referenceCode}</span>
                  <StatusTag value={q.status} />
                </div>
                <p className="text-sm font-bold text-[#151515]">{q.name}</p>
                <p className="text-xs text-neutral-600">{q.service} · {q.suburb}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-neutral-200 p-6">
          {!selected ? (
            <p className="text-sm text-neutral-500">Select an enquiry to review details or convert it into a project.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-neutral-200">
                <div>
                  <p className="font-mono text-xs text-[#C2410C]">{selected.referenceCode}</p>
                  <h2 className="font-display text-xl font-bold">{selected.name}</h2>
                  <p className="text-xs text-neutral-600">{selected.service} · {selected.suburb}</p>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${selected.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-300 text-xs font-semibold">
                    <Phone className="w-3.5 h-3.5" aria-hidden />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(`Hi ${selected.name}, regarding your carpentry enquiry (${selected.referenceCode}).`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-300 text-xs font-semibold"
                  >
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <p><span className="text-neutral-500 text-xs block">Phone</span>{selected.phone}</p>
                <p><span className="text-neutral-500 text-xs block">Email</span>{selected.email}</p>
                <p><span className="text-neutral-500 text-xs block">Timeframe</span>{selected.timeframe}</p>
                <p><span className="text-neutral-500 text-xs block">Budget Band</span>{selected.budgetRange}</p>
              </div>
              <p className="text-sm text-neutral-800 whitespace-pre-wrap bg-[#F5F5F3] border border-neutral-200 p-4">
                {selected.description}
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Enquiry Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as EnquiryStatus)} className="w-full sm:w-64 px-3 py-2 border border-neutral-300 bg-white text-sm">
                    {ENQUIRY_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Internal Notes</label>
                  <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" disabled={busy} onClick={() => void handleSave()} className="px-5 py-2.5 bg-[#151515] text-white text-sm font-semibold min-h-[42px]">
                    Save Status
                  </button>
                  {selected.status !== 'Converted to Project' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleConvertToProject()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[42px]"
                    >
                      <span>Convert to Project</span>
                      <ArrowRight className="w-4 h-4" aria-hidden />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
