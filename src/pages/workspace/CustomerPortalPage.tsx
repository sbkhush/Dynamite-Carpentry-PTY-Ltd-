import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, LogOut, MessageSquare, Phone, Printer } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { SeoHead } from '../../components/SeoHead';
import {
  PrintableDocumentData,
  PrintableDocumentModal,
} from '../../components/workspace/PrintableDocumentModal';
import { StatusBadge } from '../../components/workspace/StatusBadge';
import { buildWhatsAppUrl, formatCurrencyAUD, SITE_CONFIG } from '../../config/siteConfig';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  listCustomerProjects,
  listInvoicePayments,
  listProjectInvoices,
  listProjectQuotes,
} from '../../lib/financeService';
import {
  InvoicePayment,
  ProjectInvoice,
  ProjectQuote,
  WORKFLOW_STAGES,
  WorkspaceProject,
} from '../../types/workspace';

export function CustomerPortalPage() {
  const { authReady, user, authError, signIn, signOutUser } = useWorkspaceAuth();
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [quotes, setQuotes] = useState<ProjectQuote[]>([]);
  const [invoices, setInvoices] = useState<ProjectInvoice[]>([]);
  const [payments, setPayments] = useState<InvoicePayment[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PrintableDocumentData | null>(null);

  const loadCustomerData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [pList, qList, invList, payList] = await Promise.all([
        listCustomerProjects(user.uid),
        listProjectQuotes('customer', user.uid),
        listProjectInvoices('customer', user.uid),
        listInvoicePayments('customer', user.uid),
      ]);
      setProjects(pList);
      setQuotes(qList);
      setInvoices(invList);
      setPayments(payList);
    } catch {
      // Unlinked customer accounts receive empty arrays gracefully
      setProjects([]);
      setQuotes([]);
      setInvoices([]);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadCustomerData();
    }
  }, [user, loadCustomerData]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-6">
        <p className="text-sm text-neutral-700">Loading Customer Portal…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <SeoHead
          title={`Customer Portal | ${SITE_CONFIG.companyName}`}
          description="Track your Dynamite Carpentry PTY Ltd project stage, approved quotations, invoices, and payment history."
          path="/portal"
        />
        <div className="min-h-screen bg-[#0D0D0D] text-white flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-md bg-white text-[#0D0D0D] border border-neutral-200 p-8 space-y-6">
            <BrandLogo variant="dark" size="md" subtitle="Customer Portal" />
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold">Track your build progress</h1>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Sign in with the Google email linked to your project to view live workflow stages,
                issued quotations, tax invoices, and recorded payments.
              </p>
            </div>
            {authError && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={() => void signIn()}
              className="w-full px-5 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
            >
              Sign in with Google
            </button>
            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
              <Link to="/" className="hover:text-[#0D0D0D]">← Back to Website</Link>
              <a href={SITE_CONFIG.phoneHref} className="font-mono tabular-nums hover:text-[#C2410C]">
                {SITE_CONFIG.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0D0D0D]">
      <header className="bg-[#0D0D0D] text-white h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
        <Link to="/">
          <BrandLogo variant="light" size="sm" subtitle="Customer Portal" />
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-xs text-neutral-300 truncate max-w-[200px]">
            {user.email}
          </span>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/25 text-xs font-semibold hover:border-white"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {loading ? (
          <p className="text-sm text-neutral-600">Loading your project records…</p>
        ) : projects.length === 0 && quotes.length === 0 && invoices.length === 0 ? (
          <div className="bg-white border border-[#E2E0D9] p-8 sm:p-10 space-y-5 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-wider text-[#C2410C]">
              Customer Portal Ready
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              No projects are currently linked to {user.email}
            </h1>
            <p className="text-sm text-neutral-700 leading-relaxed">
              This read-only client portal shows only projects, quotations, and invoices explicitly
              linked to your verified account by Dynamite Carpentry PTY Ltd. Call or WhatsApp us to
              request access to your active project.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D0D0D] text-white text-sm font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>{SITE_CONFIG.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  `Hello Dynamite Carpentry PTY Ltd, please link my email (${user.email}) to my Customer Portal project.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#C2410C] text-white text-sm font-semibold"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Request Portal Link</span>
              </a>
            </div>
          </div>
        ) : (
          <>
            {projects.map((proj) => {
              const stageIdx = proj.workflowStage
                ? WORKFLOW_STAGES.indexOf(proj.workflowStage)
                : 5;
              return (
                <section key={proj.id} className="bg-white border border-[#E2E0D9] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-[#C2410C]">{proj.projectCode}</p>
                      <h1 className="font-display text-2xl font-bold">{proj.name}</h1>
                      <p className="text-sm text-neutral-600">{proj.siteAddress}</p>
                    </div>
                    <StatusBadge value={proj.status} />
                  </div>

                  {/* 12-stage visual progress bar */}
                  <div className="space-y-2">
                    <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                      Current Stage: {proj.workflowStage || 'Project Creation'}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                      {WORKFLOW_STAGES.map((stage, i) => {
                        const done = i <= stageIdx;
                        return (
                          <div
                            key={stage}
                            className={`px-2.5 py-2 text-[11px] border flex items-center gap-1.5 ${
                              done
                                ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                                : 'bg-[#F5F4F0] text-neutral-500 border-[#E2E0D9]'
                            }`}
                          >
                            {done && <Check className="w-3 h-3 text-[#FB923C] shrink-0" aria-hidden="true" />}
                            <span className="truncate">{stage}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            })}

            {quotes.length > 0 && (
              <section className="bg-white border border-[#E2E0D9] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-bold">Quotations</h2>
                <div className="divide-y divide-[#E2E0D9]">
                  {quotes.map((q) => (
                    <div key={q.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm">{q.quoteNumber} — {q.title}</p>
                        <p className="text-xs text-neutral-500 font-mono tabular-nums">
                          {formatCurrencyAUD(q.totalAmount)} · {q.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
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
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-300 text-xs font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View PDF</span>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {invoices.length > 0 && (
              <section className="bg-white border border-[#E2E0D9] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-bold">Tax Invoices</h2>
                <div className="divide-y divide-[#E2E0D9]">
                  {invoices.map((inv) => {
                    const paid = payments
                      .filter((p) => p.invoiceId === inv.id)
                      .reduce((s, p) => s + p.amount, 0);
                    return (
                      <div key={inv.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-sm">{inv.invoiceNumber} — {inv.projectName}</p>
                          <p className="text-xs text-neutral-500 font-mono tabular-nums">
                            Total {formatCurrencyAUD(inv.totalAmount)} · Paid {formatCurrencyAUD(paid)} · {inv.status}
                          </p>
                        </div>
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
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-300 text-xs font-semibold"
                        >
                          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View PDF</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {previewDoc && (
        <PrintableDocumentModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
      )}
    </div>
  );
}
