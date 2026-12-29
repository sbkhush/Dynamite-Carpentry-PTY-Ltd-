export type UserRole = 'admin' | 'team_member' | 'subcontractor';

export type AccountStatus = 'pending_approval' | 'active' | 'suspended' | 'inactive';

export type EmploymentType =
  | 'Direct Employee'
  | 'Casual Worker'
  | 'Independent Subcontractor'
  | 'Project-Based Worker';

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
  'General Carpentry',
  'Internal Lock-Up',
  'External Lock-Up',
  'Fixing',
  'Fit-Off',
  'External Cladding',
  'Decking',
  'Pergola',
  'Kitchen Renovation',
  'Bathroom Renovation',
  'House Renovation',
  'House Extension',
  'Flooring',
  'Painting',
  'Plastering',
  'Electrical',
  'Plumbing',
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
  role: Exclude<UserRole, 'admin'>;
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
  siteAddress: string;
  category: ProjectCategory;
  description: string;
  startDate: string; // YYYY-MM-DD
  expectedCompletionDate: string; // YYYY-MM-DD
  priority: PriorityLevel;
  budget: number; // visible strictly to admins in UI; kept separate from public view
  status: ProjectStatus;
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
  type: 'task' | 'report' | 'project' | 'issue' | 'team' | 'enquiry';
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
  updatedAt?: unknown;
}
