import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import {
  ActivityLog,
  AttendanceRecord,
  CompanyProfile,
  DailyReport,
  DocumentCategory,
  EnquiryStatus,
  PriorityLevel,
  ProjectCategory,
  ProjectDocument,
  ProjectExpense,
  ProjectStatus,
  ProjectTask,
  ReportStatus,
  TaskStatus,
  TeamInvitation,
  WorkspaceNotification,
  WorkspaceProject,
  WorkspaceUser,
  ExpenseCategory,
  TradeCategory,
  EmploymentType,
  AvailabilityStatus,
  AccountStatus,
  UserRole,
} from '../types/workspace';

function cleanStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function generateSecureToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function logActivity(
  actorName: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await addDoc(collection(db, 'activityLogs'), {
      actorUid: uid,
      actorName: cleanStr(actorName || auth.currentUser?.email || 'User', 120),
      action: cleanStr(action, 80),
      entityType: cleanStr(entityType, 60),
      entityId: cleanStr(entityId, 128),
      summary: cleanStr(summary, 400),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log skipped:', err);
  }
}

export async function sendNotification(params: {
  recipientUid: string;
  title: string;
  message: string;
  type: WorkspaceNotification['type'];
  relatedId?: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !params.recipientUid) return;
  try {
    await addDoc(collection(db, 'notifications'), {
      recipientUid: params.recipientUid,
      title: cleanStr(params.title, 140),
      message: cleanStr(params.message, 600),
      type: params.type,
      relatedId: cleanStr(params.relatedId ?? '', 128),
      read: false,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Notification send failed:', err);
  }
}

// ---------- Company Settings ----------
export async function getCompanyProfile(): Promise<CompanyProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'companySettings', 'profile'));
    if (!snap.exists()) return null;
    return snap.data() as CompanyProfile;
  } catch {
    return null;
  }
}

export async function saveCompanyProfile(profile: Omit<CompanyProfile, 'updatedAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'companySettings', 'profile'), {
      ...profile,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'companySettings/profile');
  }
}

// ---------- Users & Team ----------
export async function listWorkspaceUsers(): Promise<WorkspaceUser[]> {
  try {
    const q = query(collection(db, 'users'), orderBy('fullName', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkspaceUser, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function createOrUpdateUserProfile(
  uid: string,
  data: {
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
  },
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        email: cleanStr(data.email.toLowerCase(), 150),
        fullName: cleanStr(data.fullName, 100),
        phone: cleanStr(data.phone, 24),
        photoUrl: cleanStr(data.photoUrl, 600),
        role: data.role,
        employmentType: data.employmentType,
        tradeCategory: data.tradeCategory,
        skills: data.skills.slice(0, 20),
        availability: data.availability,
        accountStatus: data.accountStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        fullName: cleanStr(data.fullName, 100),
        phone: cleanStr(data.phone, 24),
        photoUrl: cleanStr(data.photoUrl, 600),
        role: data.role,
        employmentType: data.employmentType,
        tradeCategory: data.tradeCategory,
        skills: data.skills.slice(0, 20),
        availability: data.availability,
        accountStatus: data.accountStatus,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function updateOwnProfile(
  uid: string,
  patch: {
    fullName: string;
    phone: string;
    photoUrl: string;
    availability: AvailabilityStatus;
    skills: string[];
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: cleanStr(patch.fullName, 100),
      phone: cleanStr(patch.phone, 24),
      photoUrl: cleanStr(patch.photoUrl, 600),
      availability: patch.availability,
      skills: patch.skills.slice(0, 20),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

// ---------- Team Invitations ----------
export async function listInvitations(): Promise<TeamInvitation[]> {
  try {
    const q = query(collection(db, 'teamInvitations'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeamInvitation, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'teamInvitations');
  }
}

export async function createTeamInvitation(input: {
  email: string;
  fullName: string;
  phone: string;
  role: Exclude<UserRole, 'admin' | 'customer'>;
  employmentType: EmploymentType;
  tradeCategory: TradeCategory;
  skills: string[];
}): Promise<TeamInvitation> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  const token = generateSecureToken();
  const payload = {
    token,
    email: cleanStr(input.email.toLowerCase(), 150),
    fullName: cleanStr(input.fullName, 100),
    phone: cleanStr(input.phone, 24),
    role: input.role,
    employmentType: input.employmentType,
    tradeCategory: input.tradeCategory,
    skills: input.skills.slice(0, 20),
    status: 'pending' as const,
    invitedByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const refDoc = await addDoc(collection(db, 'teamInvitations'), payload);
    await logActivity(auth.currentUser?.displayName || 'Admin', 'invited_member', 'teamInvitation', refDoc.id, `Invited ${payload.fullName} (${payload.role})`);
    return { id: refDoc.id, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'teamInvitations');
  }
}

export async function findPendingInvitationByEmail(email: string): Promise<TeamInvitation | null> {
  try {
    const q = query(
      collection(db, 'teamInvitations'),
      where('email', '==', email.toLowerCase()),
      limit(10)
    );
    const snap = await getDocs(q);
    const match = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TeamInvitation, 'id'>) }))
      .find((inv) => inv.status === 'pending');
    return match ?? null;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'teamInvitations');
  }
}

export async function acceptInvitation(invite: TeamInvitation, uid: string, photoUrl: string): Promise<void> {
  try {
    await setDoc(doc(db, 'users', uid), {
      email: invite.email.toLowerCase(),
      fullName: invite.fullName,
      phone: invite.phone,
      photoUrl: cleanStr(photoUrl, 600),
      role: invite.role,
      employmentType: invite.employmentType,
      tradeCategory: invite.tradeCategory,
      skills: invite.skills.slice(0, 20),
      availability: 'Available',
      accountStatus: 'pending_approval',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'teamInvitations', invite.id), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
    await sendNotification({
      recipientUid: invite.invitedByUid,
      title: 'Team registration awaiting approval',
      message: `${invite.fullName} accepted their invitation and is waiting for account approval.`,
      type: 'team',
      relatedId: uid,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'teamInvitations');
  }
}

export async function revokeInvitation(inviteId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'teamInvitations', inviteId), {
      status: 'revoked',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `teamInvitations/${inviteId}`);
  }
}

// ---------- Projects ----------
export async function listProjects(role: UserRole, uid: string): Promise<WorkspaceProject[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkspaceProject, 'id'>) }));
    }
    const field = role === 'subcontractor' ? 'assignedSubcontractorIds' : 'assignedMemberIds';
    const q = query(
      collection(db, 'projects'),
      where(field, 'array-contains', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkspaceProject, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'projects');
  }
}

export async function createProject(input: {
  projectCode: string;
  name: string;
  customerName: string;
  customerPhone: string;
  siteAddress: string;
  category: ProjectCategory;
  description: string;
  startDate: string;
  expectedCompletionDate: string;
  priority: PriorityLevel;
  budget: number;
  status: ProjectStatus;
  assignedMemberIds: string[];
  assignedSubcontractorIds: string[];
  specialInstructions: string;
  sourceEnquiryId?: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  try {
    const docRef = await addDoc(collection(db, 'projects'), {
      projectCode: cleanStr(input.projectCode, 40),
      name: cleanStr(input.name, 160),
      customerName: cleanStr(input.customerName, 120),
      customerPhone: cleanStr(input.customerPhone, 30),
      siteAddress: cleanStr(input.siteAddress, 240),
      category: input.category,
      description: cleanStr(input.description, 3000),
      startDate: input.startDate,
      expectedCompletionDate: input.expectedCompletionDate,
      priority: input.priority,
      budget: Number.isFinite(input.budget) && input.budget >= 0 ? input.budget : 0,
      status: input.status,
      assignedMemberIds: input.assignedMemberIds.slice(0, 50),
      assignedSubcontractorIds: input.assignedSubcontractorIds.slice(0, 50),
      specialInstructions: cleanStr(input.specialInstructions, 2000),
      archived: false,
      sourceEnquiryId: cleanStr(input.sourceEnquiryId ?? '', 128),
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(auth.currentUser?.displayName || 'Admin', 'created_project', 'project', docRef.id, `Created project ${input.projectCode}: ${input.name}`);
    const notifyTargets = [...input.assignedMemberIds, ...input.assignedSubcontractorIds];
    await Promise.all(
      notifyTargets.slice(0, 10).map((targetUid) =>
        sendNotification({
          recipientUid: targetUid,
          title: `Assigned to project: ${input.name}`,
          message: `Site: ${input.siteAddress}. Check your workspace for schedule and task instructions.`,
          type: 'project',
          relatedId: docRef.id,
        })
      )
    );
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'projects');
  }
}

export async function updateProject(
  projectId: string,
  patch: Omit<WorkspaceProject, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      projectCode: cleanStr(patch.projectCode, 40),
      name: cleanStr(patch.name, 160),
      customerName: cleanStr(patch.customerName, 120),
      customerPhone: cleanStr(patch.customerPhone, 30),
      siteAddress: cleanStr(patch.siteAddress, 240),
      category: patch.category,
      description: cleanStr(patch.description, 3000),
      startDate: patch.startDate,
      expectedCompletionDate: patch.expectedCompletionDate,
      priority: patch.priority,
      budget: Number.isFinite(patch.budget) && patch.budget >= 0 ? patch.budget : 0,
      status: patch.status,
      assignedMemberIds: patch.assignedMemberIds.slice(0, 50),
      assignedSubcontractorIds: patch.assignedSubcontractorIds.slice(0, 50),
      specialInstructions: cleanStr(patch.specialInstructions, 2000),
      archived: patch.archived,
      sourceEnquiryId: cleanStr(patch.sourceEnquiryId, 128),
      updatedAt: serverTimestamp(),
    });
    await logActivity(auth.currentUser?.displayName || 'Admin', 'updated_project', 'project', projectId, `Updated project ${patch.projectCode} (${patch.status})`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `projects/${projectId}`);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
    await logActivity(auth.currentUser?.displayName || 'Admin', 'deleted_project', 'project', projectId, `Deleted project ${projectId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
  }
}

// ---------- Tasks ----------
export async function listTasks(role: UserRole, uid: string): Promise<ProjectTask[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'), limit(150));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectTask, 'id'>) }));
    }
    const q = query(
      collection(db, 'tasks'),
      where('assignedUserId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectTask, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'tasks');
  }
}

export async function createTask(input: {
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
  specialInstructions: string;
  agreedScope?: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  try {
    const docRef = await addDoc(collection(db, 'tasks'), {
      projectId: input.projectId,
      projectName: cleanStr(input.projectName, 160),
      projectCode: cleanStr(input.projectCode, 40),
      siteAddress: cleanStr(input.siteAddress, 240),
      title: cleanStr(input.title, 160),
      description: cleanStr(input.description, 2000),
      assignedUserId: input.assignedUserId,
      assignedUserName: cleanStr(input.assignedUserName, 120),
      assignedRole: input.assignedRole,
      startDate: input.startDate,
      dueDate: input.dueDate,
      priority: input.priority,
      status: 'Pending' as TaskStatus,
      specialInstructions: cleanStr(input.specialInstructions, 2000),
      completionNotes: '',
      issueNotes: '',
      materialsRequested: '',
      agreedScope: cleanStr(input.agreedScope ?? '', 2000),
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (input.assignedUserId) {
      await sendNotification({
        recipientUid: input.assignedUserId,
        title: `New task: ${input.title}`,
        message: `${input.projectName} · Due ${input.dueDate || 'TBD'}`,
        type: 'task',
        relatedId: docRef.id,
      });
    }
    await logActivity(auth.currentUser?.displayName || 'Admin', 'created_task', 'task', docRef.id, `Assigned "${input.title}" to ${input.assignedUserName || 'Unassigned'}`);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'tasks');
  }
}

export async function updateTaskWorker(
  task: ProjectTask,
  patch: {
    status: TaskStatus;
    completionNotes?: string;
    issueNotes?: string;
    materialsRequested?: string;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'tasks', task.id), {
      status: patch.status,
      completionNotes: cleanStr(patch.completionNotes ?? task.completionNotes, 2000),
      issueNotes: cleanStr(patch.issueNotes ?? task.issueNotes, 2000),
      materialsRequested: cleanStr(patch.materialsRequested ?? task.materialsRequested, 1000),
      updatedAt: serverTimestamp(),
    });
    if (patch.status === 'Blocked' || patch.status === 'Completed') {
      await sendNotification({
        recipientUid: task.createdByUid,
        title: patch.status === 'Blocked' ? `Issue reported: ${task.title}` : `Task completed: ${task.title}`,
        message: `${task.assignedUserName || 'Worker'} updated "${task.title}" on ${task.projectName}.`,
        type: patch.status === 'Blocked' ? 'issue' : 'task',
        relatedId: task.id,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `tasks/${task.id}`);
  }
}

export async function updateTaskAdmin(
  taskId: string,
  patch: Partial<Pick<ProjectTask, 'status' | 'assignedUserId' | 'assignedUserName' | 'assignedRole' | 'dueDate' | 'startDate' | 'priority' | 'title' | 'description' | 'specialInstructions' | 'agreedScope'>>,
  notifyUid?: string,
  taskTitle?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'tasks', taskId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
    if (notifyUid && taskTitle) {
      await sendNotification({
        recipientUid: notifyUid,
        title: `Task updated: ${taskTitle}`,
        message: patch.status === 'Approved' ? 'Your completed task has been approved.' : 'Your task assignment or schedule was updated.',
        type: 'task',
        relatedId: taskId,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `tasks/${taskId}`);
  }
}

// ---------- Daily Reports ----------
export async function listDailyReports(role: UserRole, uid: string): Promise<DailyReport[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'dailyReports'), orderBy('createdAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DailyReport, 'id'>) }));
    }
    const q = query(collection(db, 'dailyReports'), where('authorId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DailyReport, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'dailyReports');
  }
}

export async function submitDailyReport(input: {
  projectId: string;
  projectName: string;
  taskId: string;
  taskName: string;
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
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  try {
    const docRef = await addDoc(collection(db, 'dailyReports'), {
      ...input,
      authorId: uid,
      status: 'Submitted' as ReportStatus,
      adminFeedback: '',
      workCompleted: cleanStr(input.workCompleted, 2500),
      workRemaining: cleanStr(input.workRemaining, 2000),
      issuesEncountered: cleanStr(input.issuesEncountered, 2000),
      materialsRequired: cleanStr(input.materialsRequired, 1500),
      notes: cleanStr(input.notes, 1500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(input.authorName, 'submitted_report', 'dailyReport', docRef.id, `Submitted daily report for ${input.projectName} (${input.workDate})`);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'dailyReports');
  }
}

export async function reviewDailyReport(
  report: DailyReport,
  status: ReportStatus,
  adminFeedback: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'dailyReports', report.id), {
      status,
      adminFeedback: cleanStr(adminFeedback, 1000),
      updatedAt: serverTimestamp(),
    });
    await sendNotification({
      recipientUid: report.authorId,
      title: `Daily report ${status.toLowerCase()}`,
      message: `${report.projectName} (${report.workDate})${adminFeedback ? `: ${adminFeedback}` : ''}`,
      type: 'report',
      relatedId: report.id,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `dailyReports/${report.id}`);
  }
}

// ---------- Attendance ----------
export async function listAttendance(role: UserRole, uid: string): Promise<AttendanceRecord[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'attendance'), orderBy('createdAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }));
    }
    const q = query(collection(db, 'attendance'), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'attendance');
  }
}

export async function checkInToSite(input: {
  userName: string;
  projectId: string;
  projectName: string;
  gpsShared: boolean;
  latitude: number | null;
  longitude: number | null;
  notes: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  const now = new Date();
  const checkInDate = now.toISOString().slice(0, 10);
  const checkInTime = now.toTimeString().slice(0, 5);
  try {
    const docRef = await addDoc(collection(db, 'attendance'), {
      userId: uid,
      userName: cleanStr(input.userName, 120),
      projectId: input.projectId,
      projectName: cleanStr(input.projectName, 160),
      checkInDate,
      checkInTime,
      checkOutTime: '',
      gpsShared: input.gpsShared,
      latitude: input.latitude,
      longitude: input.longitude,
      notes: cleanStr(input.notes, 600),
      status: 'checked_in',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'attendance');
  }
}

export async function checkOutFromSite(recordId: string, notes: string): Promise<void> {
  const checkOutTime = new Date().toTimeString().slice(0, 5);
  try {
    await updateDoc(doc(db, 'attendance', recordId), {
      checkOutTime,
      notes: cleanStr(notes, 600),
      status: 'checked_out',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `attendance/${recordId}`);
  }
}

// ---------- Expenses (Admin-only) ----------
export async function listExpenses(): Promise<ProjectExpense[]> {
  try {
    const q = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectExpense, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'expenses');
  }
}

export async function addExpense(input: {
  projectId: string;
  projectName: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  receiptUrl: string;
  enteredByName: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  try {
    const docRef = await addDoc(collection(db, 'expenses'), {
      ...input,
      description: cleanStr(input.description, 500),
      amount: Math.max(0, Number(input.amount) || 0),
      receiptUrl: cleanStr(input.receiptUrl, 800),
      enteredByUid: uid,
      enteredByName: cleanStr(input.enteredByName, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(input.enteredByName, 'recorded_expense', 'expense', docRef.id, `Recorded $${input.amount.toFixed(2)} (${input.category}) for ${input.projectName}`);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'expenses');
  }
}

export async function deleteExpense(expenseId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'expenses', expenseId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `expenses/${expenseId}`);
  }
}

// ---------- Documents & Photos (Firebase Storage + Firestore metadata) ----------
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function uploadProjectFile(params: {
  file: File;
  projectId: string;
  projectName: string;
  taskId?: string;
  category: DocumentCategory;
  uploadedByName: string;
  visibleToUids: string[];
}): Promise<ProjectDocument> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  if (!ALLOWED_MIME_TYPES.has(params.file.type)) {
    throw new Error('Only JPG, PNG, WebP images and PDF documents are supported.');
  }
  if (params.file.size <= 0 || params.file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File must be under 10 MB.');
  }

  const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
  const storagePath = `projects/${params.projectId}/${params.category}/${Date.now()}_${safeName}`;
  const fileRef = ref(storage, storagePath);

  await uploadBytes(fileRef, params.file, { contentType: params.file.type });
  const downloadUrl = await getDownloadURL(fileRef);

  const visible = Array.from(new Set([uid, ...params.visibleToUids])).slice(0, 50);
  try {
    const docRef = await addDoc(collection(db, 'documents'), {
      projectId: params.projectId,
      projectName: cleanStr(params.projectName, 160),
      taskId: cleanStr(params.taskId ?? '', 128),
      category: params.category,
      fileName: cleanStr(params.file.name, 200),
      fileType: params.file.type,
      fileSize: params.file.size,
      storagePath,
      downloadUrl,
      uploadedByUid: uid,
      uploadedByName: cleanStr(params.uploadedByName, 120),
      visibleToUids: visible,
      createdAt: serverTimestamp(),
    });
    await logActivity(params.uploadedByName, 'uploaded_document', 'document', docRef.id, `Uploaded ${params.file.name} to ${params.projectName}`);
    return {
      id: docRef.id,
      projectId: params.projectId,
      projectName: params.projectName,
      taskId: params.taskId ?? '',
      category: params.category,
      fileName: params.file.name,
      fileType: params.file.type,
      fileSize: params.file.size,
      storagePath,
      downloadUrl,
      uploadedByUid: uid,
      uploadedByName: params.uploadedByName,
      visibleToUids: visible,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'documents');
  }
}

export async function listDocuments(role: UserRole, uid: string): Promise<ProjectDocument[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'documents'), orderBy('createdAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectDocument, 'id'>) }));
    }
    const q = query(
      collection(db, 'documents'),
      where('visibleToUids', 'array-contains', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectDocument, 'id'>) }))
      .filter((docItem) => docItem.category !== 'receipts');
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'documents');
  }
}

export async function deleteDocumentMeta(docId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'documents', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `documents/${docId}`);
  }
}

// ---------- Notifications ----------
export async function listMyNotifications(uid: string): Promise<WorkspaceNotification[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkspaceNotification, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'notifications');
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', id), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
  }
}

// ---------- Enquiries (quoteRequests) ----------
export async function updateEnquiryPipeline(
  id: string,
  status: EnquiryStatus,
  adminNotes: string,
  convertedProjectId?: string
): Promise<void> {
  try {
    const patch: Record<string, unknown> = {
      status,
      adminNotes: cleanStr(adminNotes, 1000),
      updatedAt: serverTimestamp(),
    };
    if (convertedProjectId !== undefined) {
      patch.convertedProjectId = cleanStr(convertedProjectId, 128);
    }
    await updateDoc(doc(db, 'quoteRequests', id), patch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `quoteRequests/${id}`);
  }
}

// ---------- Activity Logs ----------
export async function listActivityLogs(maxItems = 30): Promise<ActivityLog[]> {
  try {
    const q = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'activityLogs');
  }
}
