export const SERVICE_OPTIONS = [
  'Carpentry',
  'Internal Lockup',
  'Fixing',
  'External Lockup',
  'Cladding',
  'Fit Off',
  'Decking',
  'Pergolas',
  'House Renovations',
  'Extensions',
  'Bathroom Renovations',
  'Kitchen Renovations',
  'Wardrobes',
  'Sliding Doors',
  'Flooring',
  'Painting & Plastering',
  'Electrical (Licensed Subcontractor)',
  'Plumbing (Licensed Subcontractor)',
  // Legacy options kept so historical Firestore records remain valid
  'Structural Framing',
  'Hardwood Decking',
  'Pergolas & Outdoor Living',
  'Interior Joinery & Fix-Out',
  'Exterior Cladding',
  'Renovations & Extensions',
  'General Carpentry',
] as const;

export const PRIMARY_SERVICE_OPTIONS = [
  'Carpentry',
  'Internal Lockup',
  'Fixing',
  'External Lockup',
  'Cladding',
  'Fit Off',
  'Decking',
  'Pergolas',
  'House Renovations',
  'Extensions',
  'Bathroom Renovations',
  'Kitchen Renovations',
  'Wardrobes',
  'Sliding Doors',
  'Flooring',
  'Painting & Plastering',
  'Electrical (Licensed Subcontractor)',
  'Plumbing (Licensed Subcontractor)',
  'General Carpentry',
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export const TIMEFRAME_OPTIONS = [
  'As soon as available',
  'Within 1 to 3 months',
  '3 to 6 months',
  'Planning / flexible',
] as const;

export type TimeframeOption = (typeof TIMEFRAME_OPTIONS)[number];

export const BUDGET_OPTIONS = [
  'Under $5,000',
  '$5,000 to $15,000',
  '$15,000 to $40,000',
  '$40,000+',
  'Unsure — advise on quote',
] as const;

export type BudgetOption = (typeof BUDGET_OPTIONS)[number];

export const CONTACT_METHOD_OPTIONS = ['Phone', 'WhatsApp', 'Email'] as const;
export type ContactMethodOption = (typeof CONTACT_METHOD_OPTIONS)[number];

export const QUOTE_STATUS_OPTIONS = [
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
export type QuoteStatus = (typeof QUOTE_STATUS_OPTIONS)[number];

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  referenceCode: { min: 6, max: 24, pattern: /^[A-Z0-9-]+$/ },
  name: { min: 2, max: 100 },
  phone: { min: 7, max: 24, pattern: /^[0-9+()\s-]+$/ },
  email: { min: 5, max: 150, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  suburb: { min: 2, max: 100 },
  description: { min: 10, max: 2000 },
  adminNotes: { min: 0, max: 1000 },
} as const;

export interface QuoteFormInput {
  name: string;
  phone: string;
  email: string;
  suburb: string;
  service: ServiceOption;
  timeframe: TimeframeOption;
  budgetRange: BudgetOption;
  contactMethod: ContactMethodOption;
  description: string;
  website?: string; // honeypot
}

export type QuoteFormErrors = Partial<Record<keyof QuoteFormInput, string>>;

export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultiline(value: string, maxLength: number): string {
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

export function validateQuoteForm(input: QuoteFormInput): QuoteFormErrors {
  const errors: QuoteFormErrors = {};

  const name = sanitizeText(input.name, FIELD_LIMITS.name.max);
  if (name.length < FIELD_LIMITS.name.min) {
    errors.name = `Please enter your full name (at least ${FIELD_LIMITS.name.min} characters).`;
  }

  const phone = sanitizeText(input.phone, FIELD_LIMITS.phone.max);
  if (phone.length < FIELD_LIMITS.phone.min || !FIELD_LIMITS.phone.pattern.test(phone)) {
    errors.phone = 'Please enter a valid contact phone number (digits, spaces, +, -, or parentheses).';
  }

  const email = sanitizeText(input.email, FIELD_LIMITS.email.max);
  if (email.length < FIELD_LIMITS.email.min || !FIELD_LIMITS.email.pattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const suburb = sanitizeText(input.suburb, FIELD_LIMITS.suburb.max);
  if (suburb.length < FIELD_LIMITS.suburb.min) {
    errors.suburb = 'Please provide the suburb or postcode for the job site.';
  }

  if (!SERVICE_OPTIONS.includes(input.service)) {
    errors.service = 'Please select a carpentry or renovation service.';
  }

  if (!TIMEFRAME_OPTIONS.includes(input.timeframe)) {
    errors.timeframe = 'Please select an indicative timeframe.';
  }

  if (!BUDGET_OPTIONS.includes(input.budgetRange)) {
    errors.budgetRange = 'Please select an indicative budget option.';
  }

  if (!CONTACT_METHOD_OPTIONS.includes(input.contactMethod)) {
    errors.contactMethod = 'Please choose how you prefer us to contact you.';
  }

  const description = sanitizeMultiline(input.description, FIELD_LIMITS.description.max);
  if (description.length < FIELD_LIMITS.description.min) {
    errors.description = `Please describe your project scope (at least ${FIELD_LIMITS.description.min} characters).`;
  }

  return errors;
}

export function generateReferenceCode(prefix = 'DC'): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `${prefix}-${year}-${suffix}`;
}
