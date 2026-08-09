const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5000/api';
const checks = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
  checks.push(message);
}

function createClient() {
  let cookie = '';

  return {
    async request(path, options = {}) {
      const headers = {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      };
      if (cookie) headers.Cookie = cookie;

      const response = await fetch(baseUrl + path, { ...options, headers });
      const setCookies = response.headers.getSetCookie();
      if (setCookies.length) cookie = setCookies[0].split(';')[0];
      const text = await response.text();
      return { body: text ? JSON.parse(text) : null, response };
    },
  };
}

async function login(client, email) {
  return client.request('/auth/login', {
    body: JSON.stringify({ email, password: 'Demo@12345' }),
    method: 'POST',
  });
}

const anonymous = createClient();
const anonymousInsight = await anonymous.request('/track-records/1/insight', {
  body: '{}',
  method: 'POST',
});
assert(anonymousInsight.response.status === 401, 'opportunity insight requires authentication');

const admin = createClient();
assert((await login(admin, 'admin@saletrack.ai')).response.status === 200, 'admin login succeeds');

const invalidInput = await admin.request('/track-records/1/insight', {
  body: JSON.stringify({ unexpected: true }),
  method: 'POST',
});
assert(invalidInput.response.status === 400, 'insight input rejects unknown fields');

const agencyList = await admin.request('/agencies?limit=1');
const createdRecord = await admin.request('/track-records', {
  body: JSON.stringify({
    agencyId: agencyList.body.data.items[0].id,
    customerName: 'AI Insight integration fixture',
    expectedRevenue: 150_000_000,
    status: 'NEW',
  }),
  method: 'POST',
});
assert(createdRecord.response.status === 201, 'insight test fixture is created');

try {
  const recordId = createdRecord.body.data.id;
  const firstInsight = await admin.request(`/track-records/${recordId}/insight`, {
    body: '{}',
    method: 'POST',
  });
  assert(firstInsight.response.status === 200, 'insight endpoint returns 200');
  assert(
    firstInsight.body.data.source === 'HEURISTIC' && firstInsight.body.data.model === null,
    'missing OpenAI key uses the explicitly labeled local fallback',
  );
  assert(firstInsight.body.data.cached === false, 'first insight generation is not marked as cached');
  assert(
    firstInsight.body.data.winProbability >= 0 && firstInsight.body.data.winProbability <= 100,
    'win probability stays inside the shared 0-100 contract',
  );
  assert(
    firstInsight.body.data.risks.length >= 1 && firstInsight.body.data.nextActions.length >= 2,
    'insight includes actionable risks and next steps',
  );
  assert(firstInsight.response.headers.has('ratelimit'), 'AI endpoint returns standard rate-limit headers');

  const cachedInsight = await admin.request(`/track-records/${recordId}/insight`, {
    body: '{}',
    method: 'POST',
  });
  assert(cachedInsight.body.data.cached === true, 'unchanged opportunity reuses its persisted insight cache');
  assert(
    cachedInsight.body.data.generatedAt === firstInsight.body.data.generatedAt,
    'cached insight keeps its original generation timestamp',
  );

  const activity = await admin.request(`/track-records/${recordId}/activities`, {
    body: JSON.stringify({ message: 'Khách đã xác nhận ngân sách và lịch demo vào thứ Sáu.' }),
    method: 'POST',
  });
  assert(activity.response.status === 201, 'new business evidence is added to the fixture');
  const afterActivity = await admin.request(`/track-records/${recordId}/insight`, {
    body: '{}',
    method: 'POST',
  });
  assert(afterActivity.body.data.cached === false, 'new activity evidence invalidates the insight cache');

  await admin.request(`/track-records/${recordId}`, {
    body: JSON.stringify({ status: 'LOST' }),
    method: 'PUT',
  });
  const lostInsight = await admin.request(`/track-records/${recordId}/insight`, {
    body: '{}',
    method: 'POST',
  });
  assert(
    lostInsight.body.data.cached === false && lostInsight.body.data.winProbability === 0,
    'opportunity update invalidates cache and lost status produces zero probability',
  );

  const refreshedInsight = await admin.request(`/track-records/${recordId}/insight`, {
    body: JSON.stringify({ refresh: true }),
    method: 'POST',
  });
  assert(refreshedInsight.body.data.cached === false, 'explicit refresh bypasses a valid cache');
} finally {
  await admin.request(`/track-records/${createdRecord.body.data.id}`, { method: 'DELETE' });
}

const adminPipeline = await admin.request('/track-records/pipeline');
const outOfScopeRecord = Object.values(adminPipeline.body.data.stages)
  .flatMap((stage) => stage.records)
  .find((record) => record.agency.sale.id !== 1);
const sales = createClient();
assert((await login(sales, 'sales@saletrack.ai')).response.status === 200, 'sales login succeeds');
const crossScopeInsight = await sales.request(`/track-records/${outOfScopeRecord.id}/insight`, {
  body: '{}',
  method: 'POST',
});
assert(crossScopeInsight.response.status === 404, 'Sales cannot analyze another owner opportunity');

const salesPipeline = await sales.request('/track-records/pipeline');
const ownRecord = Object.values(salesPipeline.body.data.stages).flatMap((stage) => stage.records)[0];
const ownInsight = await sales.request(`/track-records/${ownRecord.id}/insight`, {
  body: '{}',
  method: 'POST',
});
assert(ownInsight.response.status === 200, 'Sales can analyze an opportunity inside the assigned scope');

for (const check of checks) console.log(`PASS: ${check}`);
console.log(`Insight integration checks passed: ${checks.length}`);
