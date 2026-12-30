import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, Phone } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SeoHead } from '../components/SeoHead';
import {
  buildQuoteMailtoUrl,
  buildQuoteWhatsAppMessage,
  buildWhatsAppUrl,
  SITE_CONFIG,
} from '../config/siteConfig';
import { submitQuoteRequest } from '../lib/quoteService';
import {
  BUDGET_OPTIONS,
  BudgetOption,
  CONTACT_METHOD_OPTIONS,
  ContactMethodOption,
  FIELD_LIMITS,
  PRIMARY_SERVICE_OPTIONS,
  QuoteFormErrors,
  QuoteFormInput,
  SERVICE_OPTIONS,
  ServiceOption,
  TIMEFRAME_OPTIONS,
  TimeframeOption,
  validateQuoteForm,
} from '../lib/validation';

interface Receipt {
  referenceCode: string;
  submitted: QuoteFormInput;
}

export function QuotePage() {
  const [searchParams] = useSearchParams();
  const requestedService = searchParams.get('service');
  const initialService: ServiceOption = SERVICE_OPTIONS.includes(requestedService as ServiceOption)
    ? (requestedService as ServiceOption)
    : 'Carpentry';

  const [form, setForm] = useState<QuoteFormInput>({
    name: '',
    phone: '',
    email: '',
    suburb: '',
    service: initialService,
    timeframe: 'Within 1 to 3 months',
    budgetRange: 'Unsure — advise on quote',
    contactMethod: 'Phone',
    description: '',
    website: '',
  });

  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    if (requestedService && SERVICE_OPTIONS.includes(requestedService as ServiceOption)) {
      setForm((prev) => ({ ...prev, service: requestedService as ServiceOption }));
    }
  }, [requestedService]);

  const updateField = <K extends keyof QuoteFormInput>(key: K, value: QuoteFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateQuoteForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const fieldEl = document.getElementById(`quote-${firstKey}`);
      fieldEl?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitQuoteRequest(form);
      setReceipt({
        referenceCode: result.referenceCode,
        submitted: { ...form },
      });
      setErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Unable to submit quote request.';
      let friendly = raw;
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.error && String(parsed.error).includes('Missing or insufficient permissions')) {
          friendly =
            'Quote storage permissions are awaiting deployment. Please try WhatsApp or Phone below so we receive your request immediately.';
        } else if (parsed?.error) {
          friendly = String(parsed.error);
        }
      } catch {
        // non-JSON validation error
      }
      setSubmitError(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  const inputBaseClass = (hasError: boolean) =>
    `w-full px-4 py-3 bg-white text-[#141414] text-sm border transition-colors min-h-[44px] ${
      hasError
        ? 'border-red-700 focus-visible:outline-red-700'
        : 'border-[#CFCBC2] hover:border-[#0D0D0D] focus-visible:outline-[#C2410C]'
    }`;

  if (receipt) {
    const waText = buildQuoteWhatsAppMessage({
      referenceCode: receipt.referenceCode,
      name: receipt.submitted.name,
      phone: receipt.submitted.phone,
      suburb: receipt.submitted.suburb,
      service: receipt.submitted.service,
      timeframe: receipt.submitted.timeframe,
      budgetRange: receipt.submitted.budgetRange,
      description: receipt.submitted.description,
    });

    return (
      <>
        <SeoHead
          title="Quote Request Received"
          description="Your carpentry quote inquiry has been recorded by Dynamite Carpentry PTY Ltd."
          path="/quote"
        />
        <section className="py-20 lg:py-28 bg-[#F5F4F0] min-h-[70vh]">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
            <div className="bg-white border border-[#E2E0D9] p-8 sm:p-10">
              <div className="flex items-start gap-3 mb-6">
                <CheckCircle2 className="w-7 h-7 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-[#15803D] mb-1">Inquiry Saved</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                    Thank you, {receipt.submitted.name}
                  </h1>
                </div>
              </div>

              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed mb-6">
                Your quote request has been recorded. Keep your reference number handy if you call,
                email, or send site photos via WhatsApp.
              </p>

              <div className="bg-[#F5F4F0] border border-[#E2E0D9] p-5 mb-8 space-y-2 text-sm">
                <div className="flex flex-wrap justify-between gap-2 pb-2 border-b border-[#E2E0D9]">
                  <span className="text-neutral-600">Reference Code</span>
                  <span className="font-mono font-semibold text-[#0D0D0D] tabular-nums">
                    {receipt.referenceCode}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-neutral-600">Service</span>
                  <span className="font-medium text-[#0D0D0D]">{receipt.submitted.service}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-neutral-600">Suburb</span>
                  <span className="font-medium text-[#0D0D0D]">{receipt.submitted.suburb}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-neutral-600">Preferred Reply</span>
                  <span className="font-medium text-[#0D0D0D]">{receipt.submitted.contactMethod}</span>
                </div>
              </div>

              <div className="mb-6 pb-5 border-b border-[#E2E0D9] flex items-center justify-between gap-4">
                <BrandLogo variant="dark" size="sm" subtitle={SITE_CONFIG.tagline} />
                <span className="text-xs font-mono text-neutral-500 text-right">
                  {SITE_CONFIG.phoneDisplay}<br />Werribee, VIC
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-6 no-print">
                <a
                  href={buildWhatsAppUrl(waText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors min-h-[44px]"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send Photos via WhatsApp</span>
                </a>
                <a
                  href={buildQuoteMailtoUrl({
                    referenceCode: receipt.referenceCode,
                    name: receipt.submitted.name,
                    service: receipt.submitted.service,
                    suburb: receipt.submitted.suburb,
                    description: receipt.submitted.description,
                  })}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#0D0D0D] text-[#0D0D0D] text-sm font-semibold hover:bg-[#0D0D0D] hover:text-white transition-colors min-h-[44px]"
                >
                  <span>Email Copy</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#CFCBC2] text-neutral-800 text-sm font-medium hover:border-[#0D0D0D] transition-colors min-h-[44px]"
                >
                  <span>Print Receipt</span>
                </button>
              </div>

              <div className="pt-5 border-t border-[#E2E0D9] flex flex-wrap gap-5 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setForm({
                      name: '',
                      phone: '',
                      email: '',
                      suburb: '',
                      service: initialService,
                      timeframe: 'Within 1 to 3 months',
                      budgetRange: 'Unsure — advise on quote',
                      contactMethod: 'Phone',
                      description: '',
                      website: '',
                    });
                  }}
                  className="font-semibold text-[#C2410C] hover:text-[#9A3412]"
                >
                  Submit Another Request
                </button>
                <Link to="/" className="font-medium text-neutral-700 hover:text-[#0D0D0D]">
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Request a Carpentry Quote"
        description="Submit your project details online for structural framing, hardwood decking, pergolas, exterior cladding, or interior joinery quotes."
        path="/quote"
      />

      <section className="bg-[#0D0D0D] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#FB923C] mb-3">Request a Quote</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.08] max-w-3xl mb-4">
            Tell us about your carpentry project
          </h1>
          <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">
            Share your suburb, service type, and rough scope below. After submitting, you can also
            forward your reference summary and site photos via WhatsApp.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F5F4F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-8 bg-white border border-[#E2E0D9] p-6 sm:p-8 lg:p-10 space-y-6"
            >
              {/* Accessible error banner */}
              {submitError && (
                <div
                  role="alert"
                  className="p-4 bg-red-50 border border-red-200 text-red-900 flex items-start gap-3 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                  <div className="space-y-2">
                    <p className="font-semibold">Unable to save your quote online</p>
                    <p>{submitError}</p>
                    <a
                      href={buildWhatsAppUrl(
                        buildQuoteWhatsAppMessage({
                          name: form.name || 'Website Visitor',
                          phone: form.phone || 'Not provided',
                          suburb: form.suburb || 'Not provided',
                          service: form.service,
                          timeframe: form.timeframe,
                          budgetRange: form.budgetRange,
                          description: form.description || 'Requesting a carpentry quote',
                        })
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold underline text-red-900"
                    >
                      <span>Send this inquiry via WhatsApp instead</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Honeypot field hidden from assistive tech and sighted users */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="quote-website">Website</label>
                <input
                  id="quote-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="quote-name" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Full Name <span className="text-[#C2410C]">*</span>
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.name.max}
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'error-name' : undefined}
                    className={inputBaseClass(Boolean(errors.name))}
                    placeholder="e.g. Jordan Mitchell"
                  />
                  {errors.name && (
                    <p id="error-name" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="quote-phone" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Phone Number <span className="text-[#C2410C]">*</span>
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    required
                    maxLength={FIELD_LIMITS.phone.max}
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'error-phone' : undefined}
                    className={inputBaseClass(Boolean(errors.phone))}
                    placeholder="e.g. 0490 076 650"
                  />
                  {errors.phone && (
                    <p id="error-phone" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="quote-email" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Email Address <span className="text-[#C2410C]">*</span>
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    required
                    maxLength={FIELD_LIMITS.email.max}
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'error-email' : undefined}
                    className={inputBaseClass(Boolean(errors.email))}
                    placeholder="you@example.com"
                  />
                  {errors.email && (
                    <p id="error-email" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="quote-suburb" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Suburb / Postcode <span className="text-[#C2410C]">*</span>
                  </label>
                  <input
                    id="quote-suburb"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.suburb.max}
                    autoComplete="address-level2"
                    value={form.suburb}
                    onChange={(e) => updateField('suburb', e.target.value)}
                    aria-invalid={Boolean(errors.suburb)}
                    aria-describedby={errors.suburb ? 'error-suburb' : undefined}
                    className={inputBaseClass(Boolean(errors.suburb))}
                    placeholder="e.g. Suburb Name, 2000"
                  />
                  {errors.suburb && (
                    <p id="error-suburb" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.suburb}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="quote-service" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Primary Service <span className="text-[#C2410C]">*</span>
                  </label>
                  <select
                    id="quote-service"
                    value={form.service}
                    onChange={(e) => updateField('service', e.target.value as ServiceOption)}
                    className={inputBaseClass(Boolean(errors.service))}
                  >
                    {PRIMARY_SERVICE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {(form.service.includes('Electrical') || form.service.includes('Plumbing')) && (
                    <p className="mt-1.5 text-xs text-[#9A3412]">
                      Coordinated through appropriately licensed independent subcontractors.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="quote-timeframe" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Target Timeframe
                  </label>
                  <select
                    id="quote-timeframe"
                    value={form.timeframe}
                    onChange={(e) => updateField('timeframe', e.target.value as TimeframeOption)}
                    className={inputBaseClass(Boolean(errors.timeframe))}
                  >
                    {TIMEFRAME_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="quote-budgetRange" className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Indicative Budget
                  </label>
                  <select
                    id="quote-budgetRange"
                    value={form.budgetRange}
                    onChange={(e) => updateField('budgetRange', e.target.value as BudgetOption)}
                    className={inputBaseClass(Boolean(errors.budgetRange))}
                  >
                    {BUDGET_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                    Preferred Reply Method
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {CONTACT_METHOD_OPTIONS.map((method) => {
                      const active = form.contactMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField('contactMethod', method as ContactMethodOption)}
                          className={`py-2.5 text-sm font-medium border transition-colors min-h-[44px] ${
                            active
                              ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                              : 'bg-white text-neutral-700 border-[#CFCBC2] hover:border-[#0D0D0D]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="quote-description" className="block text-sm font-semibold text-[#0D0D0D]">
                    Project Description &amp; Rough Dimensions <span className="text-[#C2410C]">*</span>
                  </label>
                  <span className="text-xs font-mono text-neutral-500 tabular-nums">
                    {form.description.length}/{FIELD_LIMITS.description.max}
                  </span>
                </div>
                <textarea
                  id="quote-description"
                  rows={5}
                  required
                  maxLength={FIELD_LIMITS.description.max}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? 'error-description' : undefined}
                  className={inputBaseClass(Boolean(errors.description))}
                  placeholder="Include approximate length/width, timber preferences, whether plans are approved, and any site access notes."
                />
                {errors.description && (
                  <p id="error-description" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                    {errors.description}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] disabled:opacity-60 disabled:cursor-not-allowed transition-colors min-h-[48px]"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{submitting ? 'Submitting Quote…' : 'Submit Quote Request'}</span>
                </button>
                <p className="text-xs text-neutral-600 max-w-xs">
                  By submitting, you agree to our{' '}
                  <Link to="/privacy" className="underline hover:text-[#0D0D0D]">
                    Privacy Policy
                  </Link>
                  . Details are used only to respond to your inquiry.
                </p>
              </div>
            </form>

            {/* Right-column direct contact & scoping checklist */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-[#0D0D0D] text-white p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-xl font-bold">Need a quicker answer?</h2>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Reach out directly if you are coordinating an active build schedule or want to
                  share site photos immediately.
                </p>
                <div className="space-y-3">
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-white text-[#0D0D0D] text-sm font-semibold hover:bg-neutral-200 transition-colors min-h-[44px]"
                  >
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{SITE_CONFIG.phoneDisplay}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 border border-white/30 text-white text-sm font-semibold hover:border-white hover:bg-white/10 transition-colors min-h-[44px]"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="bg-white border border-[#E2E0D9] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0D0D0D]">
                  Helpful details to include
                </h2>
                <ul className="space-y-2.5 text-sm text-neutral-700 leading-relaxed list-disc pl-5">
                  <li>Approximate deck, wall, or pergola dimensions</li>
                  <li>Preferred timber species or composite material</li>
                  <li>Supply-and-install or labour-only preference</li>
                  <li>Side access constraints, slopes, or upper-level work</li>
                  <li>Whether architectural plans or engineering exist</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
