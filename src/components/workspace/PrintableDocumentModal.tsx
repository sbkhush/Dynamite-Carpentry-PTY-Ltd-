import { Printer, X } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { formatCurrencyAUD, SITE_CONFIG } from '../../config/siteConfig';
import { LineItem } from '../../types/workspace';

export interface PrintableDocumentData {
  docType: 'QUOTATION' | 'TAX INVOICE';
  docNumber: string;
  issueDate: string;
  secondaryDateLabel?: string;
  secondaryDateValue?: string;
  status: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  siteAddress?: string;
  title?: string;
  lineItems: LineItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  amountPaid?: number;
  notes?: string;
  exclusions?: string;
  paymentDetails?: string;
  abn?: string;
  licenceNumber?: string;
}

interface PrintableDocumentModalProps {
  document: PrintableDocumentData;
  onClose: () => void;
}

export function PrintableDocumentModal({ document: doc, onClose }: PrintableDocumentModalProps) {
  const balanceDue =
    doc.docType === 'TAX INVOICE' && doc.amountPaid !== undefined
      ? Math.max(0, doc.totalAmount - doc.amountPaid)
      : doc.totalAmount;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${doc.docType} ${doc.docNumber}`}
        className="w-full max-w-3xl bg-white text-[#0D0D0D] border border-[#E2E0D9] max-h-[92vh] overflow-y-auto print-only-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar (hidden when printing) */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-3 bg-[#0D0D0D] text-white no-print">
          <p className="text-xs font-mono uppercase tracking-wider">
            {doc.docType} Preview · {doc.docNumber}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C2410C] text-white text-xs font-semibold hover:bg-[#9A3412] transition-colors"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="inline-flex items-center justify-center w-8 h-8 border border-white/25 hover:border-white"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Branded A4 Sheet Content */}
        <div className="p-8 sm:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b-2 border-[#0D0D0D]">
            <div className="space-y-3">
              <BrandLogo
                variant="dark"
                size="md"
                showLegalName
                subtitle={SITE_CONFIG.tagline}
              />
              <div className="text-xs text-neutral-600 leading-relaxed space-y-0.5">
                <p>{SITE_CONFIG.address}</p>
                <p>Phone: {SITE_CONFIG.phoneDisplay} · Email: {SITE_CONFIG.email}</p>
                {(doc.abn || doc.licenceNumber) && (
                  <p>
                    {doc.abn ? `ABN: ${doc.abn}` : ''}
                    {doc.abn && doc.licenceNumber ? ' · ' : ''}
                    {doc.licenceNumber ? `Licence: ${doc.licenceNumber}` : ''}
                  </p>
                )}
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="font-display text-2xl font-bold tracking-tight text-[#C2410C]">
                {doc.docType}
              </p>
              <p className="font-mono text-sm font-semibold text-[#0D0D0D] tabular-nums">
                {doc.docNumber}
              </p>
              <p className="text-xs text-neutral-600 tabular-nums">
                Date: {doc.issueDate || '—'}
              </p>
              {doc.secondaryDateLabel && doc.secondaryDateValue && (
                <p className="text-xs text-neutral-600 tabular-nums">
                  {doc.secondaryDateLabel}: {doc.secondaryDateValue}
                </p>
              )}
              <p className="text-xs font-mono uppercase tracking-wider text-neutral-700 pt-1">
                Status: {doc.status}
              </p>
            </div>
          </div>

          {/* Client / Project Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#F5F4F0] p-5 border border-[#E2E0D9]">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                Prepared For
              </p>
              <p className="font-display text-base font-bold text-[#0D0D0D]">{doc.customerName}</p>
              {doc.customerPhone && (
                <p className="text-xs text-neutral-700 tabular-nums">{doc.customerPhone}</p>
              )}
              {doc.customerEmail && (
                <p className="text-xs text-neutral-700 break-all">{doc.customerEmail}</p>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                Site &amp; Scope
              </p>
              {doc.title && <p className="text-sm font-semibold text-[#0D0D0D]">{doc.title}</p>}
              <p className="text-xs text-neutral-700">{doc.siteAddress || 'To be confirmed'}</p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#0D0D0D] text-left">
                  <th className="py-2.5 pr-4 font-display text-xs uppercase tracking-wider text-neutral-600">
                    Description
                  </th>
                  <th className="py-2.5 px-3 text-right font-display text-xs uppercase tracking-wider text-neutral-600 w-20">
                    Qty
                  </th>
                  <th className="py-2.5 px-3 text-right font-display text-xs uppercase tracking-wider text-neutral-600 w-28">
                    Unit Price
                  </th>
                  <th className="py-2.5 pl-3 text-right font-display text-xs uppercase tracking-wider text-neutral-600 w-32">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E0D9]">
                {doc.lineItems.map((item, idx) => (
                  <tr key={`${item.description}-${idx}`}>
                    <td className="py-3 pr-4 text-neutral-900">{item.description}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-neutral-700">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-neutral-700">
                      {formatCurrencyAUD(item.unitPrice)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums font-medium text-[#0D0D0D]">
                      {formatCurrencyAUD(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-2 text-sm">
              <div className="flex justify-between py-1 text-neutral-700">
                <span>Subtotal (ex. GST)</span>
                <span className="font-mono tabular-nums">{formatCurrencyAUD(doc.subtotal)}</span>
              </div>
              <div className="flex justify-between py-1 text-neutral-700 border-b border-[#E2E0D9]">
                <span>GST (10%)</span>
                <span className="font-mono tabular-nums">{formatCurrencyAUD(doc.gstAmount)}</span>
              </div>
              <div className="flex justify-between py-2 text-base font-bold text-[#0D0D0D]">
                <span>Total (AUD)</span>
                <span className="font-mono tabular-nums">{formatCurrencyAUD(doc.totalAmount)}</span>
              </div>
              {doc.docType === 'TAX INVOICE' && doc.amountPaid !== undefined && (
                <>
                  <div className="flex justify-between py-1 text-neutral-700">
                    <span>Payments Received</span>
                    <span className="font-mono tabular-nums text-[#15803D]">
                      −{formatCurrencyAUD(doc.amountPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t-2 border-[#0D0D0D] text-base font-bold text-[#C2410C]">
                    <span>Balance Due</span>
                    <span className="font-mono tabular-nums">{formatCurrencyAUD(balanceDue)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Notes / Exclusions / Payment Details */}
          {(doc.notes || doc.exclusions || doc.paymentDetails) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E2E0D9] text-xs text-neutral-700 leading-relaxed">
              {doc.notes && (
                <div>
                  <p className="font-display font-bold text-[#0D0D0D] uppercase tracking-wider mb-1">
                    Notes &amp; Inclusions
                  </p>
                  <p className="whitespace-pre-line">{doc.notes}</p>
                </div>
              )}
              {doc.exclusions && (
                <div>
                  <p className="font-display font-bold text-[#0D0D0D] uppercase tracking-wider mb-1">
                    Exclusions
                  </p>
                  <p className="whitespace-pre-line">{doc.exclusions}</p>
                </div>
              )}
              {doc.paymentDetails && (
                <div className="sm:col-span-2 bg-[#F5F4F0] p-4 border border-[#E2E0D9]">
                  <p className="font-display font-bold text-[#0D0D0D] uppercase tracking-wider mb-1">
                    Payment Instructions
                  </p>
                  <p className="whitespace-pre-line">{doc.paymentDetails}</p>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="pt-6 border-t border-[#E2E0D9] flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-neutral-500">
            <p>{SITE_CONFIG.companyName} · {SITE_CONFIG.tagline}</p>
            <p>{SITE_CONFIG.phoneDisplay} · {SITE_CONFIG.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
