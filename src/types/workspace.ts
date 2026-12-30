export type UserRole = 'admin' | 'team_member' | 'subcontractor' | 'customer';

export type AccountStatus = 'pending_approval' | 'active' | 'suspended' | 'inactive';

export type EmploymentType =
  | 'Direct Employee'
  | 'Casual Worker'
  | 'Independent Subcontractor'
  | 'Project-Based Worker'
  | 'Client';

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  'Direct Employee',
  'Casual Worker',
  'Independent Subcontractor',
  'Project-Based Worker',
];

export type TradeCategory =
  | 'Carpenter'
  | 'Carpenter Assistant'
  | 'Site Supervisor'
  | 'Project Coordinator'
  | 'Electrician'
  | 'Plumber'
  | 'Painter'
  | 'Plasterer'
  | 'Flooring Installer'
  | 'Tiler'
  | 'General Labourer'
  | 'Other';

export const TRADE_CATEGORIES: TradeCategory[] = [
  'Carpenter',
  'Carpenter Assistant',
  'Site Supervisor',
  'Project Coordinator',
  'Electrician',
  'Plumber',
  'Painter',
  'Plasterer',
  'Flooring Installer',
  'Tiler',
  'General Labourer',
  'Other',
];

export const PROJECT_CATEGORIES = [
  'Carpentry',
  'Internal Lock-Up',
  'Fixing',
  'External Lock-Up',
  'External Cladding',
  'Fit-Off',
  'Decking',
  'Pergola',
  'House Renovation',
  'House Extension',
  'Bathroom Renovation',
  'Kitchen Renovation',
  'Wardrobes',
  'Sliding Doors',
  'Flooring',
  'Painting',
  'Plastering',
  'Electrical',
  'Plumbing',
  'General Carpentry',
  'Other',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_STATUSES = [
  'New',
  'Planning',
  'Assigned',
  'In Progress',
  'On Hold',
  'Under Review',
  'Completed',
  'Cancelled',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const WORKFLOW_STAGES = [
  'Enquiry',
  'Review',
  'Site Inspection',
  'Quotation',
  'Customer Approval',
  'Project Creation',
  'Team Assignment',
  'Work in Progress',
  'Quality Check',
  'Completion',
  'Invoice',
  'Payment Tracking',
] as const;

export type WorkflowStage = (typeof WORKFLOW_STAGES)[number];

export const PRIORITY_LEVELS = ['Low', 'Medium', 'High', 'Urgent'] as const;
export type PriorityLevel = (typeof PRIORITY_LEVELS)[number];

export const TASK_STATUSES = [
  'Pending',
  'Accepted',
  'In Progress',
  'Blocked',
  'Completed',
  'Approved',
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const REPORT_STATUSES = [
  'Submitted',
  'Reviewed',
  'Approved',
  'Requires Update',
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const EXPENSE_CATEGORIES = [
  'Material Purchases',
  'Labour Expenses',
  'Subcontractor Costs',
  'Equipment Costs',
  'Transport Costs',
  'Other Project Expenses',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const DOCUMENT_CATEGORIES = [
  'site',
  'before',
  'after',
  'progress',
  'completion',
  'documents',
  'drawings',
  'receipts',
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const ENQUIRY_STATUSES = [
  'new',
  'contacted',
  'Site Visit Required',
  'Quotation Pending',
  'Quotation Sent',
  'Approved',
  'Converted to Project',
  'Not Proceeding',
  'quoted',
  'closed',
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const AVAILABILITY_OPTIONS = ['Available', 'On Site', 'Limited', 'Unavailable'] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_OPTIONS)[number];

export const QUOTE_DOC_STATUSES = ['Draft', 'Sent', 'Approved', 'Declined', 'Converted'] as const;
export type QuoteDocStatus = (typeof QUOTE_DOC_STATUSES)[number];

export const INVOICE_STATUSES = ['Draft', 'Issued', 'Part Paid', 'Paid', 'Overdue', 'Void'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const PAYMENT_METHODS = ['Bank Transfer', 'Card', 'Cash', 'Cheque', 'Other'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const SUB_INVOICE_STATUSES = ['Submitted', 'Under Review', 'Approved', 'Rejected', 'Paid'] as const;
export type SubInvoiceStatus = (typeof SUB_INVOICE_STATUSES)[number];

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface WorkspaceUser {
  id: string; // matches Auth UID
  email: string;
  fullName: string;
  phone: string;
  photoUrl: string;
  role: UserRole;
  employmentType: EmploymentType;
  tradeCategory: TradeCategory;
  skills: string[];
  availability: AvailabilityStatus;
  accountStatus: AccountStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeamInvitation {
  id: string;
  token: string;
  email: string;
  fullName: string;
  phone: string;
  role: Exclude<UserRole, 'admin' | 'customer'>;
  employmentType: EmploymentType;
  tradeCategory: TradeCategory;
  skills: string[];
  status: 'pending' | 'accepted' | 'revoked';
  invitedByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WorkspaceProject {
  id: string;
  projectCode: string;
  name: string;
  customerName: string;
  customerPhone: string;
  customerUid?: string;
  siteAddress: string;
  category: ProjectCategory;
  description: string;
  startDate: string; // YYYY-MM-DD
  expectedCompletionDate: string; // YYYY-MM-DD
  priority: PriorityLevel;
  budget: number; // visible strictly to admins in UI; kept separate from public view
  status: ProjectStatus;
  workflowStage?: WorkflowStage;
  assignedMemberIds: string[];
  assignedSubcontractorIds: string[];
  specialInstructions: string;
  archived: boolean;
  sourceEnquiryId: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  projectName: string;
  projectCode: string;
  siteAddress: string;
  title: string;
  description: string;
  assignedUserId: string;
  assignedUserName: string;
  assignedRole: 'team_member' | 'subcontractor' | 'unassigned';
  startDate: string;
  dueDate: string;
  priority: PriorityLevel;
  status: TaskStatus;
  specialInstructions: string;
  completionNotes: string;
  issueNotes: string;
  materialsRequested: string;
  agreedScope: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DailyReport {
  id: string;
  projectId: string;
  projectName: string;
  taskId: string;
  taskName: string;
  authorId: string;
  authorName: string;
  workDate: string;
  startTime: string;
  endTime: string;
  workCompleted: string;
  workRemaining: string;
  issuesEncountered: string;
  materialsRequired: string;
  notes: string;
  beforePhotoCount: number;
  afterPhotoCount: number;
  status: ReportStatus;
  adminFeedback: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  projectId: string;
  projectName: string;
  checkInDate: string;
  checkInTime: string;
  checkOutTime: string;
  gpsShared: boolean;
  latitude: number | null;
  longitude: number | null;
  notes: string;
  status: 'checked_in' | 'checked_out';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectExpense {
  id: string;
  projectId: string;
  projectName: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  receiptUrl: string;
  enteredByUid: string;
  enteredByName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectQuote {
  id: string;
  quoteNumber: string;
  enquiryId: string;
  projectId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerUid: string;
  siteAddress: string;
  title: string;
  lineItems: LineItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  validUntil: string;
  notes: string;
  exclusions: string;
  status: QuoteDocStatus;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectInvoice {
  id: string;
  invoiceNumber: string;
  projectId: string;
  projectName: string;
  quoteId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerUid: string;
  siteAddress: string;
  lineItems: LineItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  issueDate: string;
  dueDate: string;
  notes: string;
  paymentDetails: string;
  status: InvoiceStatus;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InvoicePayment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  projectId: string;
  projectName: string;
  customerUid: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  reference: string;
  notes: string;
  recordedByUid: string;
  createdAt?: unknown;
}

export interface SubcontractorInvoice {
  id: string;
  invoiceNumber: string;
  subcontractorUid: string;
  subcontractorName: string;
  projectId: string;
  projectName: string;
  amount: number;
  description: string;
  submittedDate: string;
  attachmentUrl: string;
  attachmentPath: string;
  status: SubInvoiceStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  projectName: string;
  taskId: string;
  category: DocumentCategory;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  uploadedByUid: string;
  uploadedByName: string;
  visibleToUids: string[];
  createdAt?: unknown;
}

export interface WorkspaceNotification {
  id: string;
  recipientUid: string;
  title: string;
  message: string;
  type: 'task' | 'report' | 'project' | 'issue' | 'team' | 'enquiry' | 'finance';
  relatedId: string;
  read: boolean;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt?: unknown;
}

export interface CompanyProfile {
  companyName: string;
  abn: string;
  licenceNumber: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  serviceArea: string;
  businessHours: string;
  bankDetails?: string;
  updatedAt?: unknown;
}

/** Pure financial calculation helper (single source of truth, testable in QA) */
export function calculateDocumentTotals(lineItems: LineItem[], includeGst = true): {
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
} {
  const subtotal =
    Math.round(
      lineItems.reduce((sum, item) => {
        const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
        const price = Number.isFinite(item.unitPrice) && item.unitPrice >= 0 ? item.unitPrice : 0;
        return sum + qty * price;
      }, 0) * 100
    ) / 100;
  const gstAmount = includeGst ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
  const totalAmount = Math.round((subtotal + gstAmount) * 100) / 100;
  return { subtotal, gstAmount, totalAmount };
}

export function calculateProjectProfitability(params: {
  quotedAmount: number;
  approvedAmount: number;
  materialExpenses: number;
  labourExpenses: number;
  subcontractorCosts: number;
  otherExpenses: number;
  paymentsReceived: number;
}) {
  const totalCosts =
    Math.round(
      (params.materialExpenses +
        params.labourExpenses +
        params.subcontractorCosts +
        params.otherExpenses) *
        100
    ) / 100;
  const revenueBase = params.approvedAmount > 0 ? params.approvedAmount : params.quotedAmount;
  const grossMargin = Math.round((revenueBase - totalCosts) * 100) / 100;
  const marginPercent = revenueBase > 0 ? Math.round((grossMargin / revenueBase) * 1000) / 10 : 0;
  const outstandingBalance =
    Math.round(Math.max(0, revenueBase - params.paymentsReceived) * 100) / 100;

  return {
    totalCosts,
    revenueBase,
    grossMargin,
    marginPercent,
    outstandingBalance,
  };
}
