import { describe, expect, it } from 'vitest';

import { buildMailto } from '@/features/portfolio/api/contact.api';
import { contactSchema } from '@/features/portfolio/schemas/contact.schema';

const valid = {
  name: 'Jane Tester',
  email: 'jane@example.com',
  projectType: 'Logo Design',
  budget: '$3k – $7k',
  details: 'We need a new logo for our bakery opening next spring.',
  company: '',
};

describe('contactSchema', () => {
  it('accepts a complete enquiry', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects invalid email, short details and unknown project types', () => {
    const result = contactSchema.safeParse({ ...valid, email: 'nope', details: 'short', projectType: 'Tattoos' });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['email', 'details', 'projectType']));
  });

  it('rejects submissions that fill the honeypot', () => {
    expect(contactSchema.safeParse({ ...valid, company: 'Spam Inc' }).success).toBe(false);
  });
});

describe('buildMailto', () => {
  it('encodes the enquiry into a mailto link', () => {
    const parsed = contactSchema.parse(valid);
    const href = buildMailto(parsed);
    expect(href.startsWith('mailto:')).toBe(true);
    expect(decodeURIComponent(href)).toContain('Budget: $3k – $7k');
  });
});
