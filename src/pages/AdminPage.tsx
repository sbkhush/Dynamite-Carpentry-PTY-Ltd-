import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider, User } from 'firebase/auth';
import { LogOut, MessageSquare, Phone, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { auth } from '../lib/firebase';
import {
  checkIsCurrentUserAdmin,
  deleteQuoteRequestAdmin,
  listQuoteRequests,
  QuoteRecord,
  updateQuoteRequestAdmin,
} from '../lib/quoteService';
import { QUOTE_STATUS_OPTIONS, QuoteStatus } from '../lib/validation';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/siteConfig';

const googleProvider = new GoogleAuthProvider();

export function AdminPage() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState('');
  const [draftStatus, setDraftStatus] = useState<QuoteStatus>('new');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const adminOk = await checkIsCurrentUserAdmin();
      setIsAdmin(adminOk);
      if (!adminOk) {
        setQuotes([]);
        return;
      }
      const data = await listQuoteRequests(50);
      setQuotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load quote requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void loadQuotes();
      } else {
        setIsAdmin(false);
        setQuotes([]);
      }
    });
    return unsub;
  }, [loadQuotes]);

  const handleSignIn = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    setError(null);
    await signOut(auth);
  };

  const selectQuote = (q: QuoteRecord) => {
    setSelectedId(q.id);
    setDraftStatus(q.status);
    setDraftNotes(q.adminNotes);
    setSaveFeedback(null);
    setConfirmDeleteId(null);
  };

  const selectedQuote = quotes.find((q) => q.id === selectedId) ?? null;

  const handleSaveUpdate = async () => {
    if (!selectedQuote) return;
    setSaving(true);
    setSaveFeedback(null);
    setError(null);
    try {
      await updateQuoteRequestAdmin(selectedQuote.id, draftStatus, draftNotes);
      setQuotes((prev) =>
        prev.map((q) =>
          q.id === selectedQuote.id ? { ...q, status: draftStatus, adminNotes: draftNotes } : q
        )
      );
      setSaveFeedback('Changes saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update quote.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      await deleteQuoteRequestAdmin(id);
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      setSelectedId(null);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete quote.');
    } finally {
      setSaving(false);
    }
  };

  const filteredQuotes =
    statusFilter === 'all' ? quotes : quotes.filter((q) => q.status === statusFilter);

  return (
    <>
      <SeoHead
        title="Admin Quote Portal"
        description="Restricted administrator portal for managing incoming Dynamite Carpentry PTY Ltd quote requests."
        path="/admin"
      />

      <section className="bg-[#0D0D0D] text-white py-12 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#FB923C] mb-1">Restricted Area</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">Quote Management</h1>
          </div>
          {user && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-neutral-300">{user.email}</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 border border-white/25 text-white text-xs font-semibold hover:border-white transition-colors min-h-[40px]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#F5F4F0] min-h-[65vh]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {!authReady ? (
            <p className="text-sm text-neutral-600">Checking authentication state…</p>
          ) : !user ? (
            <div className="max-w-md bg-white border border-[#E2E0D9] p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#0D0D0D]">
                Administrator Sign-In
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Sign in with an authorized Google account to view and manage customer quote
                requests stored in Firestore.
              </p>
              {error && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full px-5 py-3 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
              >
                Sign in with Google
              </button>
              <div className="pt-4 border-t border-[#E2E0D9] text-xs text-neutral-600">
                Before going live, update placeholder phone, WhatsApp, and email values in{' '}
                <code className="font-mono text-[#0D0D0D]">src/config/siteConfig.ts</code>.
              </div>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg bg-white border border-[#E2E0D9] p-8 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0D0D0D]">
                    Access Restricted
                  </h2>
                  <p className="text-sm text-neutral-700 mt-1 leading-relaxed">
                    Your account ({user.email}) is not registered as an administrator for{' '}
                    {SITE_CONFIG.companyName}. Add your UID under the{' '}
                    <code className="font-mono">/admins/</code> collection in Firebase Console if
                    access is required.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div role="group" aria-label="Filter quote requests by status" className="flex flex-wrap gap-2">
                  {(['all', ...QUOTE_STATUS_OPTIONS] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={statusFilter === status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3.5 py-2 text-xs font-semibold capitalize border transition-colors min-h-[40px] ${
                        statusFilter === status
                          ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                          : 'bg-white text-neutral-700 border-[#D7D4CB] hover:border-[#0D0D0D]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void loadQuotes()}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#D7D4CB] text-xs font-semibold text-[#0D0D0D] hover:border-[#0D0D0D] min-h-[40px]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>

              {error && (
                <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-[#E2E0D9] divide-y divide-[#E2E0D9]">
                  {loading && quotes.length === 0 ? (
                    <p className="p-6 text-sm text-neutral-600">Loading inquiries…</p>
                  ) : filteredQuotes.length === 0 ? (
                    <p className="p-6 text-sm text-neutral-600">
                      No quote requests match this filter yet.
                    </p>
                  ) : (
                    filteredQuotes.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => selectQuote(q)}
                        className={`w-full text-left p-5 transition-colors hover:bg-[#F5F4F0] ${
                          selectedId === q.id ? 'bg-[#F5F4F0]' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 mb-1">
                          <span className="font-mono text-xs text-neutral-600 tabular-nums">
                            {q.referenceCode}
                          </span>
                          <span className="text-xs font-semibold capitalize text-[#C2410C]">
                            {q.status}
                          </span>
                        </div>
                        <p className="font-display text-sm font-bold text-[#0D0D0D]">{q.name}</p>
                        <p className="text-xs text-neutral-600 mt-0.5">
                          {q.service} · {q.suburb}
                        </p>
                      </button>
                    ))
                  )}
                </div>

                <div className="lg:col-span-7 bg-white border border-[#E2E0D9] p-6 sm:p-8">
                  {!selectedQuote ? (
                    <p className="text-sm text-neutral-600">
                      Select an inquiry from the list to view full scope details and update status.
                    </p>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E0D9]">
                        <div>
                          <p className="font-mono text-xs text-[#C2410C] tabular-nums mb-1">
                            {selectedQuote.referenceCode}
                          </p>
                          <h2 className="font-display text-2xl font-bold text-[#0D0D0D]">
                            {selectedQuote.name}
                          </h2>
                          <p className="text-sm text-neutral-600 mt-1">
                            {selectedQuote.service} · {selectedQuote.suburb}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`tel:${selectedQuote.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D7D4CB] text-xs font-semibold text-[#0D0D0D] hover:border-[#0D0D0D] min-h-[40px]"
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Call</span>
                          </a>
                          <a
                            href={buildWhatsAppUrl(
                              `Hi ${selectedQuote.name}, thanks for your quote request (${selectedQuote.referenceCode}) with Dynamite Carpentry PTY Ltd regarding ${selectedQuote.service}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D7D4CB] text-xs font-semibold text-[#0D0D0D] hover:border-[#0D0D0D] min-h-[40px]"
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-neutral-500 text-xs">Phone</dt>
                          <dd className="font-mono tabular-nums text-[#0D0D0D] mt-0.5">{selectedQuote.phone}</dd>
                        </div>
                        <div>
                          <dt className="text-neutral-500 text-xs">Email</dt>
                          <dd className="text-[#0D0D0D] mt-0.5 break-all">{selectedQuote.email}</dd>
                        </div>
                        <div>
                          <dt className="text-neutral-500 text-xs">Timeframe</dt>
                          <dd className="text-[#0D0D0D] mt-0.5">{selectedQuote.timeframe}</dd>
                        </div>
                        <div>
                          <dt className="text-neutral-500 text-xs">Budget Band</dt>
                          <dd className="text-[#0D0D0D] mt-0.5">{selectedQuote.budgetRange}</dd>
                        </div>
                        <div>
                          <dt className="text-neutral-500 text-xs">Preferred Contact</dt>
                          <dd className="text-[#0D0D0D] mt-0.5">{selectedQuote.contactMethod}</dd>
                        </div>
                      </dl>

                      <div className="pt-4 border-t border-[#E2E0D9]">
                        <h3 className="text-xs font-semibold text-neutral-600 mb-2">
                          Client Scope Description
                        </h3>
                        <p className="text-sm text-neutral-800 whitespace-pre-wrap leading-relaxed">
                          {selectedQuote.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E2E0D9] space-y-4">
                        <div>
                          <label htmlFor="admin-status" className="block text-xs font-semibold text-[#0D0D0D] mb-1.5">
                            Workflow Status
                          </label>
                          <select
                            id="admin-status"
                            value={draftStatus}
                            onChange={(e) => setDraftStatus(e.target.value as QuoteStatus)}
                            className="w-full sm:w-56 px-3.5 py-2.5 border border-[#CFCBC2] text-sm capitalize bg-white min-h-[44px]"
                          >
                            {QUOTE_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="admin-notes" className="block text-xs font-semibold text-[#0D0D0D] mb-1.5">
                            Internal Notes
                          </label>
                          <textarea
                            id="admin-notes"
                            rows={3}
                            maxLength={1000}
                            value={draftNotes}
                            onChange={(e) => setDraftNotes(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-[#CFCBC2] text-sm bg-white"
                            placeholder="Record site measure date, timber allowances, or follow-up details."
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => void handleSaveUpdate()}
                              disabled={saving}
                              className="px-5 py-2.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] disabled:opacity-60 min-h-[44px]"
                            >
                              {saving ? 'Saving…' : 'Save Update'}
                            </button>
                            {saveFeedback && (
                              <span className="text-xs font-medium text-[#15803D]">{saveFeedback}</span>
                            )}
                          </div>

                          {confirmDeleteId === selectedQuote.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleDelete(selectedQuote.id)}
                                disabled={saving}
                                className="px-3.5 py-2 bg-red-700 text-white text-xs font-semibold min-h-[40px]"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-3.5 py-2 border border-[#D7D4CB] text-xs font-medium min-h-[40px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(selectedQuote.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline min-h-[40px]"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delete Inquiry</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
