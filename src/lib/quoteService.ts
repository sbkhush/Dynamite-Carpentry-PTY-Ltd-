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
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  FIELD_LIMITS,
  generateReferenceCode,
  QuoteFormInput,
  QuoteStatus,
  sanitizeMultiline,
  sanitizeText,
  validateQuoteForm,
} from './validation';

const QUOTES_COLLECTION = 'quoteRequests';

export interface QuoteRecord {
  id: string;
  referenceCode: string;
  name: string;
  phone: string;
  email: string;
  suburb: string;
  service: string;
  timeframe: string;
  budgetRange: string;
  contactMethod: string;
  description: string;
  status: QuoteStatus;
  adminNotes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export async function submitQuoteRequest(input: QuoteFormInput): Promise<{ id: string; referenceCode: string }> {
  // Honeypot guard for automated spam bots
  if (input.website && input.website.trim().length > 0) {
    throw new Error('Submission rejected.');
  }

  const errors = validateQuoteForm(input);
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0] ?? 'Please check the form fields and try again.');
  }

  const referenceCode = generateReferenceCode();
  const payload = {
    referenceCode,
    name: sanitizeText(input.name, FIELD_LIMITS.name.max),
    phone: sanitizeText(input.phone, FIELD_LIMITS.phone.max),
    email: sanitizeText(input.email, FIELD_LIMITS.email.max),
    suburb: sanitizeText(input.suburb, FIELD_LIMITS.suburb.max),
    service: input.service,
    timeframe: input.timeframe,
    budgetRange: input.budgetRange,
    contactMethod: input.contactMethod,
    description: sanitizeMultiline(input.description, FIELD_LIMITS.description.max),
    status: 'new' as const,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, QUOTES_COLLECTION), payload);
    return { id: docRef.id, referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, QUOTES_COLLECTION);
  }
}

export async function checkIsCurrentUserAdmin(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;

  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, adminPath);
  }
}

export async function listQuoteRequests(maxResults = 50): Promise<QuoteRecord[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(
      collection(db, QUOTES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        referenceCode: String(data.referenceCode ?? ''),
        name: String(data.name ?? ''),
        phone: String(data.phone ?? ''),
        email: String(data.email ?? ''),
        suburb: String(data.suburb ?? ''),
        service: String(data.service ?? ''),
        timeframe: String(data.timeframe ?? ''),
        budgetRange: String(data.budgetRange ?? ''),
        contactMethod: String(data.contactMethod ?? ''),
        description: String(data.description ?? ''),
        status: (data.status ?? 'new') as QuoteStatus,
        adminNotes: String(data.adminNotes ?? ''),
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
        updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, QUOTES_COLLECTION);
  }
}

export async function updateQuoteRequestAdmin(
  id: string,
  status: QuoteStatus,
  adminNotes: string
): Promise<void> {
  const docPath = `${QUOTES_COLLECTION}/${id}`;
  const cleanNotes = sanitizeMultiline(adminNotes, FIELD_LIMITS.adminNotes.max);
  try {
    await updateDoc(doc(db, QUOTES_COLLECTION, id), {
      status,
      adminNotes: cleanNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteQuoteRequestAdmin(id: string): Promise<void> {
  const docPath = `${QUOTES_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, QUOTES_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
