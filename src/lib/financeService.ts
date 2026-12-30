import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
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
import { logActivity, sendNotification } from './workspaceService';
import {
  calculateDocumentTotals,
  InvoicePayment,
  InvoiceStatus,
  LineItem,
  PaymentMethod,
  ProjectInvoice,
  ProjectQuote,
  QuoteDocStatus,
  SubcontractorInvoice,
  SubInvoiceStatus,
  UserRole,
  WorkspaceProject,
} from '../types/workspace';

function cleanStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function sanitizeLineItems(items: LineItem[]): LineItem[] {
  return items
    .map((item) => ({
      description: cleanStr(item.description, 240),
      quantity: Math.max(0, Number(item.quantity) || 0),
      unitPrice: Math.max(0, Number(item.unitPrice) || 0),
    }))
    .filter((item) => item.description.length > 0 && item.quantity > 0)
    .slice(0, 100);
}

// ---------- Formal Quotations ----------
export async function listProjectQuotes(role: UserRole, uid: string): Promise<ProjectQuote[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'quotes'), orderBy('createdAt', 'desc'), limit(150));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectQuote, 'id'>) }));
    }
    if (role === 'customer') {
      const q = query(
        collection(db, 'quotes'),
        where('customerUid', '==', uid),
        limit(50)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectQuote, 'id'>) }))
        .filter((qt) => qt.status !== 'Draft');
    }
    return [];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'quotes');
  }
}

export async function createProjectQuote(input: {
  quoteNumber: string;
  enquiryId?: string;
  projectId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerUid?: string;
  siteAddress?: string;
  title: string;
  lineItems: LineItem[];
  includeGst: boolean;
  validUntil?: string;
  notes?: string;
  exclusions?: string;
  status?: QuoteDocStatus;
  actorName: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  const items = sanitizeLineItems(input.lineItems);
  const totals = calculateDocumentTotals(items, input.includeGst);

  try {
    const refDoc = await addDoc(collection(db, 'quotes'), {
      quoteNumber: cleanStr(input.quoteNumber, 40),
      enquiryId: cleanStr(input.enquiryId ?? '', 128),
      projectId: cleanStr(input.projectId ?? '', 128),
      customerName: cleanStr(input.customerName, 120),
      customerEmail: cleanStr(input.customerEmail ?? '', 150),
      customerPhone: cleanStr(input.customerPhone ?? '', 30),
      customerUid: cleanStr(input.customerUid ?? '', 128),
      siteAddress: cleanStr(input.siteAddress ?? '', 240),
      title: cleanStr(input.title, 160),
      lineItems: items,
      subtotal: totals.subtotal,
      gstAmount: totals.gstAmount,
      totalAmount: totals.totalAmount,
      validUntil: cleanStr(input.validUntil ?? '', 20),
      notes: cleanStr(input.notes ?? '', 2000),
      exclusions: cleanStr(input.exclusions ?? '', 2000),
      status: input.status ?? 'Draft',
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      input.actorName,
      'created_quote',
      'quote',
      refDoc.id,
      `Created quotation ${input.quoteNumber} for ${input.customerName} ($${totals.totalAmount.toFixed(2)})`
    );
    return refDoc.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'quotes');
  }
}

export async function updateQuoteStatus(
  quoteId: string,
  status: QuoteDocStatus,
  actorName: string,
  projectId?: string
): Promise<void> {
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (projectId !== undefined) patch.projectId = cleanStr(projectId, 128);
    await updateDoc(doc(db, 'quotes', quoteId), patch);
    await logActivity(actorName, 'updated_quote', 'quote', quoteId, `Updated quote status to ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `quotes/${quoteId}`);
  }
}

export async function deleteProjectQuote(quoteId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quotes', quoteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `quotes/${quoteId}`);
  }
}

// ---------- Customer Tax Invoices ----------
export async function listProjectInvoices(role: UserRole, uid: string): Promise<ProjectInvoice[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'), limit(150));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectInvoice, 'id'>) }));
    }
    if (role === 'customer') {
      const q = query(
        collection(db, 'invoices'),
        where('customerUid', '==', uid),
        limit(50)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectInvoice, 'id'>) }))
        .filter((inv) => inv.status !== 'Draft' && inv.status !== 'Void');
    }
    return [];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'invoices');
  }
}

export async function createProjectInvoice(input: {
  invoiceNumber: string;
  projectId: string;
  projectName: string;
  quoteId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerUid?: string;
  siteAddress?: string;
  lineItems: LineItem[];
  includeGst: boolean;
  issueDate: string;
  dueDate?: string;
  notes?: string;
  paymentDetails?: string;
  status?: InvoiceStatus;
  actorName: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  const items = sanitizeLineItems(input.lineItems);
  const totals = calculateDocumentTotals(items, input.includeGst);

  try {
    const refDoc = await addDoc(collection(db, 'invoices'), {
      invoiceNumber: cleanStr(input.invoiceNumber, 40),
      projectId: input.projectId,
      projectName: cleanStr(input.projectName, 160),
      quoteId: cleanStr(input.quoteId ?? '', 128),
      customerName: cleanStr(input.customerName, 120),
      customerEmail: cleanStr(input.customerEmail ?? '', 150),
      customerPhone: cleanStr(input.customerPhone ?? '', 30),
      customerUid: cleanStr(input.customerUid ?? '', 128),
      siteAddress: cleanStr(input.siteAddress ?? '', 240),
      lineItems: items,
      subtotal: totals.subtotal,
      gstAmount: totals.gstAmount,
      totalAmount: totals.totalAmount,
      issueDate: cleanStr(input.issueDate, 20),
      dueDate: cleanStr(input.dueDate ?? '', 20),
      notes: cleanStr(input.notes ?? '', 2000),
      paymentDetails: cleanStr(
        input.paymentDetails ?? 'Direct Bank Transfer (enter business BSB & account in Company Settings).',
        1000
      ),
      status: input.status ?? 'Issued',
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      input.actorName,
      'created_invoice',
      'invoice',
      refDoc.id,
      `Created invoice ${input.invoiceNumber} for ${input.projectName} ($${totals.totalAmount.toFixed(2)})`
    );
    return refDoc.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'invoices');
  }
}

export async function updateInvoiceStatus(invoiceId: string, status: InvoiceStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'invoices', invoiceId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `invoices/${invoiceId}`);
  }
}

export async function deleteProjectInvoice(invoiceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'invoices', invoiceId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `invoices/${invoiceId}`);
  }
}

// ---------- Invoice Payments ----------
export async function listInvoicePayments(role: UserRole, uid: string): Promise<InvoicePayment[]> {
  try {
    if (role === 'admin') {
      const q = query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(200));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InvoicePayment, 'id'>) }));
    }
    if (role === 'customer') {
      const q = query(collection(db, 'payments'), where('customerUid', '==', uid), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InvoicePayment, 'id'>) }));
    }
    return [];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'payments');
  }
}

export async function recordInvoicePayment(input: {
  invoice: ProjectInvoice;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  reference: string;
  notes: string;
  existingPaidTotal: number;
  actorName: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');
  const safeAmount = Math.round(Math.max(0, Number(input.amount) || 0) * 100) / 100;
  if (safeAmount <= 0) throw new Error('Payment amount must be greater than zero.');

  try {
    const refDoc = await addDoc(collection(db, 'payments'), {
      invoiceId: input.invoice.id,
      invoiceNumber: input.invoice.invoiceNumber,
      projectId: input.invoice.projectId,
      projectName: input.invoice.projectName,
      customerUid: input.invoice.customerUid ?? '',
      amount: safeAmount,
      paymentDate: cleanStr(input.paymentDate, 20),
      method: input.method,
      reference: cleanStr(input.reference, 120),
      notes: cleanStr(input.notes, 600),
      recordedByUid: uid,
      createdAt: serverTimestamp(),
    });

    const newTotalPaid = input.existingPaidTotal + safeAmount;
    const nextStatus: InvoiceStatus =
      newTotalPaid >= input.invoice.totalAmount - 0.01 ? 'Paid' : 'Part Paid';
    await updateInvoiceStatus(input.invoice.id, nextStatus);

    await logActivity(
      input.actorName,
      'recorded_payment',
      'payment',
      refDoc.id,
      `Recorded $${safeAmount.toFixed(2)} (${input.method}) against ${input.invoice.invoiceNumber}`
    );
    return refDoc.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'payments');
  }
}

// ---------- Subcontractor Invoices ----------
export async function listSubcontractorInvoices(
  role: UserRole,
  uid: string
): Promise<SubcontractorInvoice[]> {
  try {
    if (role === 'admin') {
      const q = query(
        collection(db, 'subcontractorInvoices'),
        orderBy('createdAt', 'desc'),
        limit(150)
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SubcontractorInvoice, 'id'>),
      }));
    }
    const q = query(
      collection(db, 'subcontractorInvoices'),
      where('subcontractorUid', '==', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SubcontractorInvoice, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'subcontractorInvoices');
  }
}

export async function submitSubcontractorInvoice(input: {
  invoiceNumber: string;
  subcontractorName: string;
  projectId: string;
  projectName: string;
  amount: number;
  description: string;
  submittedDate: string;
  file?: File | null;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not signed in.');

  let attachmentUrl = '';
  let attachmentPath = '';

  if (input.file) {
    const allowed = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
    if (!allowed.has(input.file.type)) {
      throw new Error('Only PDF, JPG, PNG, or WebP invoice attachments are supported.');
    }
    if (input.file.size <= 0 || input.file.size > 10 * 1024 * 1024) {
      throw new Error('Attachment must be under 10 MB.');
    }
    const safeName = input.file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    attachmentPath = `invoices/${uid}/${Date.now()}_${safeName}`;
    const fileRef = ref(storage, attachmentPath);
    await uploadBytes(fileRef, input.file, { contentType: input.file.type });
    attachmentUrl = await getDownloadURL(fileRef);
  }

  const safeAmount = Math.round(Math.max(0, Number(input.amount) || 0) * 100) / 100;
  if (safeAmount <= 0) throw new Error('Invoice amount must be greater than zero.');

  try {
    const refDoc = await addDoc(collection(db, 'subcontractorInvoices'), {
      invoiceNumber: cleanStr(input.invoiceNumber, 40),
      subcontractorUid: uid,
      subcontractorName: cleanStr(input.subcontractorName, 120),
      projectId: input.projectId,
      projectName: cleanStr(input.projectName, 160),
      amount: safeAmount,
      description: cleanStr(input.description, 1000),
      submittedDate: cleanStr(input.submittedDate, 20),
      attachmentUrl,
      attachmentPath,
      status: 'Submitted',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      input.subcontractorName,
      'submitted_sub_invoice',
      'subcontractorInvoice',
      refDoc.id,
      `Submitted subcontractor invoice ${input.invoiceNumber} ($${safeAmount.toFixed(2)}) for ${input.projectName}`
    );
    return refDoc.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'subcontractorInvoices');
  }
}

export async function reviewSubcontractorInvoice(
  invoice: SubcontractorInvoice,
  status: SubInvoiceStatus,
  adminNotes: string,
  actorName: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'subcontractorInvoices', invoice.id), {
      status,
      adminNotes: cleanStr(adminNotes, 1000),
      updatedAt: serverTimestamp(),
    });
    await sendNotification({
      recipientUid: invoice.subcontractorUid,
      title: `Invoice ${invoice.invoiceNumber}: ${status}`,
      message: `${invoice.projectName}${adminNotes ? ` — ${adminNotes}` : ''}`,
      type: 'finance',
      relatedId: invoice.id,
    });
    await logActivity(
      actorName,
      'reviewed_sub_invoice',
      'subcontractorInvoice',
      invoice.id,
      `Marked subcontractor invoice ${invoice.invoiceNumber} as ${status}`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `subcontractorInvoices/${invoice.id}`);
  }
}

// ---------- Customer Portal Reads (isolated by customerUid) ----------
export async function listCustomerProjects(uid: string): Promise<WorkspaceProject[]> {
  try {
    const q = query(
      collection(db, 'projects'),
      where('customerUid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkspaceProject, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'projects');
  }
}
