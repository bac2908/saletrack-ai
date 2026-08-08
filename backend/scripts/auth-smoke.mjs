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
        setCookies,
      };
    },
  };
}

const anonymous = createClient();
const health = await anonymous.request('/health');
assert(health.response.status === 200, 'public health endpoint returns 200');
assert(health.response.headers.get('x-content-type-options') === 'nosniff', 'Helmet security headers are active');

const unauthenticated = await anonymous.request('/sales');
assert(unauthenticated.response.status === 401, 'protected API rejects a missing session with 401');

const invalidLogin = await anonymous.request('/auth/login', {
  body: JSON.stringify({ email: 'admin@saletrack.ai', password: 'WrongPassword1!' }),
  method: 'POST',
});
assert(invalidLogin.response.status === 401, 'invalid credentials return 401');

const admin = createClient();
const adminLogin = await admin.request('/auth/login', {
  body: JSON.stringify({ email: 'ADMIN@SALETRACK.AI', password: 'Demo@12345' }),
  method: 'POST',
});
assert(
  adminLogin.response.status === 200 && adminLogin.body.data.role === 'ADMIN',
  'admin login normalizes email and succeeds',
);
const cookieHeader = adminLogin.setCookies[0] ?? '';
assert(
  cookieHeader.includes('HttpOnly') && cookieHeader.includes('SameSite=Strict'),
  'session cookie has HttpOnly and SameSite=Strict',
);

const adminMe = await admin.request('/auth/me');
assert(
  adminMe.response.status === 200 && adminMe.body.data.email === 'admin@saletrack.ai',
  'session restores the current user',
);

const adminSales = await admin.request('/sales?limit=100');
assert(adminSales.response.status === 200 && adminSales.body.data.pagination.total === 12, 'admin sees all 12 sales');
const adminAgencies = await admin.request('/agencies?limit=100');

const manager = createClient();
const managerLogin = await manager.request('/auth/login', {
  body: JSON.stringify({ email: 'manager@saletrack.ai', password: 'Demo@12345' }),
  method: 'POST',
});
assert(managerLogin.response.status === 200, 'manager login succeeds');
const forbiddenSaleCreate = await manager.request('/sales', {
  body: JSON.stringify({ name: 'Forbidden Sale', status: 'ACTIVE' }),
  method: 'POST',
});
assert(forbiddenSaleCreate.response.status === 403, 'manager cannot create a Sale');

const sales = createClient();
const salesLogin = await sales.request('/auth/login', {
  body: JSON.stringify({ email: 'sales@saletrack.ai', password: 'Demo@12345' }),
  method: 'POST',
});
assert(
  salesLogin.response.status === 200 && salesLogin.body.data.saleId === 1,
  'sales login includes the assigned Sale scope',
);

const scopedSales = await sales.request('/sales?limit=100');
assert(
  scopedSales.response.status === 200 && scopedSales.body.data.pagination.total === 1,
  'sales user sees only the assigned Sale',
);
const crossSale = await sales.request('/sales/2');
assert(crossSale.response.status === 404, 'sales user cannot access another Sale by ID');

const scopedAgencies = await sales.request('/agencies?limit=100');
assert(
  scopedAgencies.response.status === 200 && scopedAgencies.body.data.pagination.total === 4,
  'sales user sees only four assigned agencies',
);
const scopedDashboard = await sales.request('/dashboard/stats');
assert(
  scopedDashboard.response.status === 200 &&
    scopedDashboard.body.data.totalAgencies === 4 &&
    scopedDashboard.body.data.totalTrackRecords === 20,
  'dashboard totals are ownership-scoped',
);

const ownAgencyId = scopedAgencies.body.data.items[0].id;
const createOwnTrack = await sales.request('/track-records', {
  body: JSON.stringify({
    agencyId: ownAgencyId,
    customerName: 'RBAC integration test',
    expectedRevenue: 15_000_000,
    status: 'NEW',
  }),
  method: 'POST',
});
assert(createOwnTrack.response.status === 201, 'sales user can create a track record for an assigned agency');

const otherAgency = adminAgencies.body.data.items.find((agency) => agency.saleId !== 1);
const createCrossTrack = await sales.request('/track-records', {
  body: JSON.stringify({
    agencyId: otherAgency.id,
    customerName: 'Forbidden cross-scope record',
    expectedRevenue: 1_000_000,
    status: 'NEW',
  }),
  method: 'POST',
});
assert(createCrossTrack.response.status === 400, 'sales user cannot create a record under another Sale agency');

const deleteOwnTrack = await sales.request(`/track-records/${createOwnTrack.body.data.id}`, {
  method: 'DELETE',
});
assert(deleteOwnTrack.response.status === 200, 'sales user can delete an owned track record');

const logout = await sales.request('/auth/logout', { body: '{}', method: 'POST' });
assert(logout.response.status === 200, 'logout succeeds');
const afterLogout = await sales.request('/auth/me');
assert(afterLogout.response.status === 401, 'logout invalidates the server session');

for (const check of checks) {
  console.log(`PASS: ${check}`);
}
console.log(`Integration checks passed: ${checks.length}`);
