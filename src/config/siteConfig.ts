export const SITE_CONFIG = {
  companyName: 'Dynamite Carpentry PTY Ltd',
  shortName: 'Dynamite Carpentry',
  domain: 'https://dynamitecarpentry.com.au',
  tagline: 'Precision residential and commercial carpentry.',
  /**
   * IMPORTANT BEFORE LIVE LAUNCH:
   * Replace the placeholder phone, WhatsApp, email, and service region values below
   * with the business's verified registered details.
   */
  phoneDisplay: '+61 400 000 000',
  phoneHref: 'tel:+61400000000',
  whatsappNumber: '61400000000', // Digits only, international format, no + or spaces
  email: 'quotes@dynamitecarpentry.com.au',
  hours: 'Monday to Friday, 7:00 AM – 5:00 PM · Saturdays by appointment',
  serviceArea: 'Metro & regional residential and commercial sites (confirm location on quote)',
  contactNotice: 'Please replace placeholder phone, WhatsApp, and email values in src/config/siteConfig.ts before live launch.',
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    'Hello Dynamite Carpentry PTY Ltd, I would like to discuss a carpentry project and request a quote.';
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
