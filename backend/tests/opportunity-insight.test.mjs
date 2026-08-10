import assert from 'node:assert/strict';
import test from 'node:test';

process.env.DATABASE_URL = 'postgresql://postgres@127.0.0.1:5432/saletrack_unit_test';
process.env.NODE_ENV = 'test';
process.env.OPENAI_API_KEY = '';

const {
  createHeuristicInsight,
  createSafetyIdentifier,
  generateOpportunityInsight,
  getExpectedInsightSource,
  getInsightGenerationProfile,
} = await import('../dist/services/ai/opportunityInsight.provider.js');

const NOW = new Date('2026-08-10T12:00:00.000Z');

function createContext(overrides = {}) {
  return {
    activities: [],
    agency: {
      area: 'TP. Hồ Chí Minh',
      name: 'Đại lý Trung Tâm',
      saleName: 'Nguyễn Minh Anh',
      saleStatus: 'ACTIVE',
    },
    trackRecord: {
      createdAt: '2026-08-01T12:00:00.000Z',
      customerName: 'Công ty Minh Long',
      expectedRevenue: 80_000_000,
      id: 42,
      note: 'Khách hàng cần báo giá trong tuần.',
      status: 'CONTACTED',
      updatedAt: '2026-08-09T12:00:00.000Z',
      ...overrides,
    },
  };
}

test('heuristic fixes terminal opportunity probabilities at 100 and 0', () => {
  const closed = createHeuristicInsight(createContext({ status: 'CLOSED' }), NOW);
  const lost = createHeuristicInsight(createContext({ status: 'LOST' }), NOW);

  assert.equal(closed.winProbability, 100);
  assert.equal(lost.winProbability, 0);
  assert.equal(closed.priority, 'LOW');
  assert.equal(lost.priority, 'LOW');
});

test('heuristic flags a stale high-value opportunity without business notes', () => {
  const insight = createHeuristicInsight(
    createContext({
      expectedRevenue: 200_000_000,
      note: null,
      status: 'NEW',
      updatedAt: '2026-07-01T12:00:00.000Z',
    }),
    NOW,
  );

  assert.equal(insight.priority, 'HIGH');
  assert.equal(insight.winProbability, 10);
  assert.ok(insight.risks.some((risk) => risk.includes('40 ngày')));
  assert.equal(insight.risks.length, 3);
  assert.ok(insight.nextActions.length >= 2 && insight.nextActions.length <= 3);
});

test('heuristic rewards recent evidence while keeping scores bounded', () => {
  const context = createContext();
  context.activities.push({
    actorName: 'Nguyễn Minh Anh',
    createdAt: '2026-08-09T13:00:00.000Z',
    fromStatus: null,
    message: 'Đã xác nhận ngân sách.',
    toStatus: null,
    type: 'NOTE_ADDED',
  });

  const insight = createHeuristicInsight(context, NOW);

  assert.equal(insight.winProbability, 72);
  assert.equal(insight.priority, 'MEDIUM');
  assert.ok(insight.winProbability >= 0 && insight.winProbability <= 100);
});

test('safety identifier is stable, pseudonymous, and user-specific', () => {
  const first = createSafetyIdentifier(7);
  const repeated = createSafetyIdentifier(7);
  const anotherUser = createSafetyIdentifier(8);

  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(first, repeated);
  assert.notEqual(first, anotherUser);
  assert.ok(!first.includes('saletrack-ai:user:7'));
});

test('provider profile and generation remain demoable without an API key', async () => {
  assert.equal(getExpectedInsightSource(), 'HEURISTIC');
  assert.match(getInsightGenerationProfile(), /:heuristic:sales-rules-v1$/);

  const generated = await generateOpportunityInsight(createContext(), createSafetyIdentifier(1));

  assert.equal(generated.source, 'HEURISTIC');
  assert.equal(generated.model, null);
  assert.equal(generated.content.winProbability, 68);
  assert.match(generated.warning, /OPENAI_API_KEY/);
});
