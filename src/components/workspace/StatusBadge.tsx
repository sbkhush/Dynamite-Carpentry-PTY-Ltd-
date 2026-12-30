const STATUS_STYLES: Record<string, string> = {
  // Projects
  New: 'bg-neutral-100 text-neutral-800 border-neutral-300',
  Planning: 'bg-neutral-100 text-neutral-800 border-neutral-300',
  Assigned: 'bg-amber-50 text-amber-900 border-amber-300',
  'In Progress': 'bg-orange-50 text-orange-900 border-orange-300',
  'On Hold': 'bg-neutral-200 text-neutral-800 border-neutral-400',
  'Under Review': 'bg-sky-50 text-sky-900 border-sky-300',
  Completed: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  Cancelled: 'bg-red-50 text-red-900 border-red-300',
  // Tasks
  Pending: 'bg-neutral-100 text-neutral-800 border-neutral-300',
  Accepted: 'bg-sky-50 text-sky-900 border-sky-300',
  Blocked: 'bg-red-50 text-red-900 border-red-300',
  Approved: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  // Reports
  Submitted: 'bg-amber-50 text-amber-900 border-amber-300',
  Reviewed: 'bg-sky-50 text-sky-900 border-sky-300',
  'Requires Update': 'bg-red-50 text-red-900 border-red-300',
  // Priorities
  Low: 'bg-neutral-100 text-neutral-700 border-neutral-300',
  Medium: 'bg-sky-50 text-sky-900 border-sky-200',
  High: 'bg-orange-50 text-orange-900 border-orange-300',
  Urgent: 'bg-red-600 text-white border-red-700',
  // Accounts
  active: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  pending_approval: 'bg-amber-50 text-amber-900 border-amber-300',
  suspended: 'bg-red-50 text-red-900 border-red-300',
  inactive: 'bg-neutral-200 text-neutral-700 border-neutral-300',
  checked_in: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  checked_out: 'bg-neutral-100 text-neutral-800 border-neutral-300',
  // Quotations & Invoices
  Draft: 'bg-neutral-100 text-neutral-700 border-neutral-300',
  Sent: 'bg-sky-50 text-sky-900 border-sky-300',
  Issued: 'bg-sky-50 text-sky-900 border-sky-300',
  'Part Paid': 'bg-amber-50 text-amber-900 border-amber-300',
  Paid: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  Overdue: 'bg-red-50 text-red-900 border-red-300',
  Void: 'bg-neutral-200 text-neutral-600 border-neutral-400',
  Converted: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  Declined: 'bg-red-50 text-red-900 border-red-300',
  Rejected: 'bg-red-50 text-red-900 border-red-300',
  // Portfolio
  draft: 'bg-neutral-100 text-neutral-800 border-neutral-300',
  published: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  archived: 'bg-amber-50 text-amber-900 border-amber-300',
};

export function StatusTag({ value }: { value: string }) {
  const cls = STATUS_STYLES[value] ?? 'bg-neutral-100 text-neutral-800 border-neutral-300';
  const label = value.replace(/_/g, ' ');
  return (
    <span className={`inline-block px-2 py-0.5 text-[11px] font-semibold border whitespace-nowrap capitalize ${cls}`}>
      {label}
    </span>
  );
}

export const StatusBadge = StatusTag;
