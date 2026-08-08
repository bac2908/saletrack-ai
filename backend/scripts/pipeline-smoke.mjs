const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5000/api';
const checks = [];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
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
      if (cookie) {
        headers.Cookie = cookie;
      }

      const response = await fetch(baseUrl + path, { ...options, headers });
      const setCookies = response.headers.getSetCookie();
      if (setCookies.length) {
        cookie = setCookies[0].split(';')[0];
      }
      const text = await response.text();

      return {
        body: text ? JSON.parse(text) : null,
        response,
      };
    },
  };
}

async function login(client, email) {
  return client.request('/auth/login', {
    body: JSON.stringify({ email, password: 'Demo@12345' }),
    method: 'POST',
  });
}

const admin = createClient();
const adminLogin = await login(admin, 'admin@saletrack.ai');
assert(adminLogin.response.status === 200, 'admin login succeeds');

const initialPipeline = await admin.request('/track-records/pipeline');
assert(initialPipeline.response.status === 200, 'pipeline endpoint returns 200');
assert(initialPipeline.body.data.totalRecords === 210, 'global pipeline contains all 210 seeded opportunities');
assert(
  Object.values(initialPipeline.body.data.stages).every((stage) => stage.count === 42),
  'seeded opportunities are grouped into five balanced stages',
);

const record = initialPipeline.body.data.stages.NEW.records[0];
const initialActivities = await admin.request(`/track-records/${record.id}/activities`);
assert(
  initialActivities.response.status === 200 && initialActivities.body.data[0].type === 'CREATED',
  'seeded opportunity exposes its creation history',
);

const moved = await admin.request(`/track-records/${record.id}`, {
  body: JSON.stringify({ status: 'CONTACTED' }),
  method: 'PUT',
});
assert(moved.response.status === 200 && moved.body.data.status === 'CONTACTED', 'opportunity moves to another stage');

const afterMoveActivities = await admin.request(`/track-records/${record.id}/activities`);
const statusActivity = afterMoveActivities.body.data[0];
assert(
  statusActivity.type === 'STATUS_CHANGED' &&
    statusActivity.fromStatus === 'NEW' &&
    statusActivity.toStatus === 'CONTACTED' &&
    statusActivity.actor.email === 'admin@saletrack.ai',
  'stage move writes an attributed status-change audit event',
);

const invalidNote = await admin.request(`/track-records/${record.id}/activities`, {
  body: JSON.stringify({ message: 'x' }),
  method: 'POST',
});
assert(invalidNote.response.status === 400, 'activity notes enforce shared validation rules');

const note = await admin.request(`/track-records/${record.id}/activities`, {
  body: JSON.stringify({ message: 'Khách hàng xác nhận lịch gọi lại vào chiều thứ Sáu.' }),
  method: 'POST',
});
assert(
  note.response.status === 201 &&
    note.body.data.type === 'NOTE_ADDED' &&
    note.body.data.actor.email === 'admin@saletrack.ai',
  'manual business note is added with actor attribution',
);

const updatedPipeline = await admin.request('/track-records/pipeline');
assert(
  updatedPipeline.body.data.stages.NEW.count === 41 && updatedPipeline.body.data.stages.CONTACTED.count === 43,
  'pipeline stage totals update after a move',
);
assert(
  updatedPipeline.body.data.totalExpectedRevenue === initialPipeline.body.data.totalExpectedRevenue,
  'moving a stage preserves total pipeline value',
);

const outOfScopeRecord = Object.values(updatedPipeline.body.data.stages)
  .flatMap((stage) => stage.records)
  .find((item) => item.agency.sale.id !== 1);
const sales = createClient();
const salesLogin = await login(sales, 'sales@saletrack.ai');
assert(salesLogin.response.status === 200, 'sales login succeeds');
const scopedPipeline = await sales.request('/track-records/pipeline');
assert(scopedPipeline.body.data.totalRecords === 20, 'sales pipeline is limited to assigned agencies');
const crossScopeHistory = await sales.request(`/track-records/${outOfScopeRecord.id}/activities`);
assert(crossScopeHistory.response.status === 404, 'sales cannot read another owner activity history');

for (const check of checks) {
  console.log(`PASS: ${check}`);
}
console.log(`Pipeline integration checks passed: ${checks.length}`);
