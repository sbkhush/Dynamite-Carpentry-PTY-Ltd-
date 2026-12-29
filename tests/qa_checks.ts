import assert from 'node:assert/strict';
import {
  buildQuoteWhatsAppMessage,
  buildWhatsAppUrl,
  SITE_CONFIG,
} from '../src/config/siteConfig.ts';
import {
  generateReferenceCode,
  validateQuoteForm,
  QuoteFormInput,
} from '../src/lib/validation.ts';

function validPayload(): QuoteFormInput {
  return {
    name: 'Jordan Mitchell',
    phone: '0412 345 678',
    email: 'jordan@example.com',
    suburb: 'Richmond 3121',
    service: 'Hardwood Decking',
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

// 7. Reference code matches blueprint regex ^[A-Z0-9-]+$
for (let i = 0; i < 10; i++) {
  const code = generateReferenceCode();
  assert.match(code, /^DC-\d{4}-[A-Z0-9]{6}$/, `Unexpected reference code: ${code}`);
}

// 8. Phone and WhatsApp integration URLs are properly formed
assert.match(SITE_CONFIG.phoneHref, /^tel:\+\d+$/, 'phoneHref must be valid tel: URI');
const waUrl = buildWhatsAppUrl(
  buildQuoteWhatsAppMessage({
    referenceCode: 'DC-2026-AB12CD',
    name: 'Jordan Mitchell',
    phone: '0412 345 678',
    suburb: 'Richmond 3121',
    service: 'Hardwood Decking',
    timeframe: 'Within 1 to 3 months',
    budgetRange: '$15,000 to $40,000',
    description: 'Spotted gum deck.',
  })
);
assert.ok(waUrl.startsWith(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=`), 'WhatsApp URL format invalid');
assert.ok(waUrl.includes('DC-2026-AB12CD'), 'WhatsApp URL must encode reference code');

console.log('ALL QA UNIT TESTS PASSED (8/8 checks)');
