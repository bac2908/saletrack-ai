import assert from 'node:assert/strict';
import test from 'node:test';
import {
  generateOpportunityInsightInputSchema,
  listParamsSchema,
  loginInputSchema,
  opportunityInsightContentSchema,
  trackRecordExportParamsSchema,
} from '../dist/index.js';

test('login schema normalizes email and rejects unknown fields', () => {
  const input = loginInputSchema.parse({
    email: '  ADMIN@SALETRACK.AI  ',
    password: 'Demo@12345',
  });

  assert.equal(input.email, 'admin@saletrack.ai');
  assert.throws(() =>
    loginInputSchema.parse({
      email: 'admin@saletrack.ai',
      password: 'Demo@12345',
      role: 'ADMIN',
    }),
  );
});

test('list schema applies safe pagination defaults and bounds', () => {
  assert.deepEqual(listParamsSchema.parse({}), { limit: 10, page: 1, search: '' });
  assert.deepEqual(listParamsSchema.parse({ limit: '25', page: '2', search: '  miền nam  ' }), {
    limit: 25,
    page: 2,
    search: 'miền nam',
  });
  assert.throws(() => listParamsSchema.parse({ limit: 101 }));
});

test('track record export schema validates filters and date order', () => {
  assert.deepEqual(
    trackRecordExportParamsSchema.parse({
      dateFrom: '2026-08-01',
      dateTo: '2026-08-10',
      status: 'POTENTIAL',
    }),
    {
      dateFrom: '2026-08-01',
      dateTo: '2026-08-10',
      search: '',
      status: 'POTENTIAL',
    },
  );
  assert.throws(() => trackRecordExportParamsSchema.parse({ dateFrom: '2026-08-11', dateTo: '2026-08-10' }));
  assert.throws(() => trackRecordExportParamsSchema.parse({ status: 'WON' }));
});

test('opportunity insight contract accepts only bounded structured output', () => {
  const validInsight = {
    nextActions: ['Gọi khách hàng', 'Gửi báo giá'],
    priority: 'HIGH',
    risks: ['Chưa xác nhận ngân sách'],
    summary: 'Cơ hội có giá trị cao và cần follow-up sớm.',
    winProbability: 72,
  };

  assert.deepEqual(opportunityInsightContentSchema.parse(validInsight), validInsight);
  assert.throws(() => opportunityInsightContentSchema.parse({ ...validInsight, winProbability: 101 }));
  assert.throws(() => opportunityInsightContentSchema.parse({ ...validInsight, risks: [] }));
  assert.throws(() => opportunityInsightContentSchema.parse({ ...validInsight, nextActions: ['Chỉ một bước'] }));
});

test('insight generation input defaults to cache reuse and stays strict', () => {
  assert.deepEqual(generateOpportunityInsightInputSchema.parse({}), { refresh: false });
  assert.deepEqual(generateOpportunityInsightInputSchema.parse({ refresh: true }), { refresh: true });
  assert.throws(() => generateOpportunityInsightInputSchema.parse({ refresh: false, debug: true }));
});
