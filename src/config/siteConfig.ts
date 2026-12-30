export const SITE_CONFIG = {
  companyName: 'Dynamite Carpentry PTY Ltd',
  shortName: 'Dynamite Carpentry',
  domain: 'https://dynamitecarpentry.com.au',
  tagline: 'Build. Renovate. Transform.',
  heroHeadline: 'Building Your Vision. Creating Your Space.',
  phoneDisplay: '0490 076 650',
  phoneHref: 'tel:+61490076650',
  whatsappNumber: '61490076650',
  email: 'quotes@dynamitecarpentry.com.au',
  address: '55 Rubus Walk, Werribee, VIC, Australia',
  suburb: 'Werribee',
  state: 'VIC',
  country: 'Australia',
  hours: 'Monday to Friday, 7:00 AM – 5:00 PM · Saturdays by appointment',
  serviceArea: 'Werribee, Melbourne West & Greater Victoria',
  licensedTradesNotice:
    'Electrical and plumbing works are specialist regulated trades arranged through appropriately licensed independent subcontractors where required as part of your renovation or build.',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=55+Rubus+Walk,+Werribee,+VIC,+Australia&t=&z=15&ie=UTF8&iwloc=&output=embed',
  mapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=55+Rubus+Walk,+Werribee,+VIC,+Australia',
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    'Hello Dynamite Carpentry PTY Ltd, I would like to discuss a carpentry or renovation project and request a quote.';
  const text = encodeURIComponent(message ?? defaultMsg);
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${text}`;
}

export function buildQuoteWhatsAppMessage(params: {
  referenceCode?: string;
  name: string;
  phone: string;
  suburb: string;
  service: string;
  timeframe: string;
  budgetRange: string;
  description: string;
}): string {
  const lines = [
    params.referenceCode
      ? `Quote Inquiry (${params.referenceCode}) — Dynamite Carpentry PTY Ltd`
      : 'Quote Inquiry — Dynamite Carpentry PTY Ltd',
    `Name: ${params.name}`,
    `Phone: ${params.phone}`,
    `Location / Suburb: ${params.suburb}`,
    `Service: ${params.service}`,
    `Preferred Timeframe: ${params.timeframe}`,
    `Indicative Budget: ${params.budgetRange}`,
    `Project Scope: ${params.description}`,
  ];
  return lines.join('\n');
}

export function buildQuoteMailtoUrl(params: {
  referenceCode?: string;
  name?: string;
  service?: string;
  suburb?: string;
  description?: string;
}): string {
  const subject = encodeURIComponent(
    params.referenceCode
      ? `Quote Enquiry ${params.referenceCode} — ${SITE_CONFIG.companyName}`
      : `Quote Enquiry — ${SITE_CONFIG.companyName}`
  );
  const body = encodeURIComponent(
    [
      `Hello ${SITE_CONFIG.companyName},`,
      '',
      params.referenceCode ? `Reference: ${params.referenceCode}` : '',
      params.name ? `Name: ${params.name}` : '',
      params.service ? `Service: ${params.service}` : '',
      params.suburb ? `Suburb / Location: ${params.suburb}` : '',
      params.description ? `\nProject Scope:\n${params.description}` : '',
      '',
      'Sent via Dynamite Carpentry website.',
    ]
      .filter((line, i, arr) => line !== '' || arr[i - 1] !== '')
      .join('\n')
  );
  return `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
}

export function formatCurrencyAUD(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}
