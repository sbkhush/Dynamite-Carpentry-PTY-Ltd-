import assert from 'node:assert/strict';
import {
  buildQuoteMailtoUrl,
  buildQuoteWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrencyAUD,
  SITE_CONFIG,
} from '../src/config/siteConfig.ts';
import {
  generateReferenceCode,
  PRIMARY_SERVICE_OPTIONS,
  SERVICE_OPTIONS,
  validateQuoteForm,
  QuoteFormInput,
} from '../src/lib/validation.ts';
import {
  calculateDocumentTotals,
  calculateProjectProfitability,
  EXPENSE_CATEGORIES,
  WORKFLOW_STAGES,
} from '../src/types/workspace.ts';

function validPayload(): QuoteFormInput {
  return {
    name: 'Jordan Mitchell',
    phone: '0490 076 650',
    email: 'jordan@example.com',
    suburb: 'Werribee 3030',
    service: 'Decking',
    timeframe: 'Within 1 to 3 months',
    budgetRange: '$15,000 to $40,000',
    contactMethod: 'WhatsApp',
    description: 'Looking for a 6m x 4m spotted gum deck with low-rise steps and concealed fixings.',
    website: '',
  };
}

// 1. Valid quote passes validation
assert.deepEqual(validateQuoteForm(validPayload()), {}, 'Valid quote payload should pass validation');

// 2. Short name fails
assert.ok(validateQuoteForm({ ...validPayload(), name: 'A' }).name, 'Short name should fail');

// 3. Invalid phone fails (script injection / letters)
assert.ok(
  validateQuoteForm({ ...validPayload(), phone: '<script>123</script>' }).phone,
  'Script characters in phone should fail'
);

// 4. Invalid email fails
assert.ok(validateQuoteForm({ ...validPayload(), email: 'not-an-email' }).email, 'Invalid email should fail');

// 5. Missing suburb fails
assert.ok(validateQuoteForm({ ...validPayload(), suburb: ' ' }).suburb, 'Blank suburb should fail');

// 6. Short description fails
assert.ok(validateQuoteForm({ ...validPayload(), description: 'deck' }).description, 'Short description should fail');

// 7. Reference codes match blueprint regex ^[A-Z0-9-]+$
for (let i = 0; i < 10; i++) {
  const code = generateReferenceCode('DC');
  assert.match(code, /^DC-\d{4}-[A-Z0-9]{6}$/, `Unexpected reference code: ${code}`);
  const qtCode = generateReferenceCode('QT');
  assert.match(qtCode, /^QT-\d{4}-[A-Z0-9]{6}$/, `Unexpected quote code: ${qtCode}`);
  const invCode = generateReferenceCode('INV');
  assert.match(invCode, /^INV-\d{4}-[A-Z0-9]{6}$/, `Unexpected invoice code: ${invCode}`);
}

// 8. Brand identity, phone, WhatsApp, mailto, and Werribee address checks
assert.equal(SITE_CONFIG.phoneDisplay, '0490 076 650', 'Phone display must match official number');
assert.equal(SITE_CONFIG.phoneHref, 'tel:+61490076650', 'phoneHref must match official E.164 URI');
assert.equal(SITE_CONFIG.whatsappNumber, '61490076650', 'WhatsApp number must match official digits');
assert.ok(SITE_CONFIG.address.includes('55 Rubus Walk') && SITE_CONFIG.address.includes('Werribee'), 'Address must match Werribee location');
assert.equal(SITE_CONFIG.tagline, 'Build. Renovate. Transform.');
assert.equal(SITE_CONFIG.heroHeadline, 'Building Your Vision. Creating Your Space.');

const waUrl = buildWhatsAppUrl(
  buildQuoteWhatsAppMessage({
    referenceCode: 'DC-2026-AB12CD',
    name: 'Jordan Mitchell',
    phone: '0490 076 650',
    suburb: 'Werribee 3030',
    service: 'Decking',
    timeframe: 'Within 1 to 3 months',
    budgetRange: '$15,000 to $40,000',
    description: 'Spotted gum deck.',
  })
);
assert.ok(waUrl.startsWith(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=`), 'WhatsApp URL format invalid');
assert.ok(waUrl.includes('DC-2026-AB12CD'), 'WhatsApp URL must encode reference code');
assert.ok(buildQuoteMailtoUrl({ referenceCode: 'DC-2026-AB12CD' }).startsWith(`mailto:${SITE_CONFIG.email}?`));

// 9. All 16 core service categories + Electrical/Plumbing licensed subcontractor options exist
const requiredServices = [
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
];
for (const svc of requiredServices) {
  assert.ok(
    (PRIMARY_SERVICE_OPTIONS as readonly string[]).includes(svc) &&
      (SERVICE_OPTIONS as readonly string[]).includes(svc),
    `Missing required service option: ${svc}`
  );
}

// 10. All 12 workflow stages & Labour Expenses category exist
assert.equal(WORKFLOW_STAGES.length, 12, 'WORKFLOW_STAGES must have exactly 12 stages');
assert.ok(EXPENSE_CATEGORIES.includes('Labour Expenses'), 'EXPENSE_CATEGORIES must include Labour Expenses');

// 11. Financial GST calculation precision
const docTotals = calculateDocumentTotals(
  [
    { description: 'Hardwood Deck Labour', quantity: 2, unitPrice: 1250 },
    { description: 'Spotted Gum Timber', quantity: 1, unitPrice: 2500 },
  ],
  true
);
assert.equal(docTotals.subtotal, 5000);
assert.equal(docTotals.gstAmount, 500);
assert.equal(docTotals.totalAmount, 5500);
assert.equal(formatCurrencyAUD(5500), '$5,500.00');

const noGst = calculateDocumentTotals([{ description: 'Test', quantity: 1, unitPrice: 100 }], false);
assert.equal(noGst.gstAmount, 0);
assert.equal(noGst.totalAmount, 100);

// 12. Profitability & margin calculation
const prof = calculateProjectProfitability({
  quotedAmount: 22000,
  approvedAmount: 20000,
  materialExpenses: 8000,
  labourExpenses: 4000,
  subcontractorCosts: 2000,
  otherExpenses: 500,
  paymentsReceived: 12000,
});
assert.equal(prof.totalCosts, 14500);
assert.equal(prof.grossMargin, 5500);
assert.equal(prof.marginPercent, 27.5);
assert.equal(prof.outstandingBalance, 8000);

console.log('ALL QA UNIT TESTS PASSED (12/12 checks)');
