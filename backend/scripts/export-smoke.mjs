const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5000/api';
const checks = [];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
  checks.push(message);
}

function parseCsv(csv) {
  const source = csv.startsWith('\uFEFF') ? csv.slice(1) : csv;
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        value += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ',') {
      row.push(value);
      value = '';
    } else if (character === '\n') {
      row.push(value);
      rows.push(row);
      row = [];
      value = '';
    } else if (character !== '\r') {
      value += character;
    }
  }

  if (value || row.length) {
    row.push(value);
    rows.push(row);
  }

  return rows;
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
      const buffer = Buffer.from(await response.arrayBuffer());
      const text = buffer.toString('utf8');
      const contentType = response.headers.get('content-type') ?? '';

      return {
        body: contentType.includes('application/json') && text ? JSON.parse(text) : null,
        buffer,
        response,
        text,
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

const anonymous = createClient();
const anonymousExport = await anonymous.request('/track-records/export');
assert(anonymousExport.response.status === 401, 'CSV export requires an authenticated session');

const admin = createClient();
const adminLogin = await login(admin, 'admin@saletrack.ai');
assert(adminLogin.response.status === 200, 'admin login succeeds');

const trackExport = await admin.request('/track-records/export');
const trackRows = parseCsv(trackExport.text);
assert(trackExport.response.status === 200, 'track-record export returns 200');
assert(
  trackExport.buffer.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])),
  'CSV starts with a UTF-8 BOM for Excel compatibility',
);
assert(
  trackExport.response.headers.get('content-type')?.startsWith('text/csv'),
  'CSV response uses the text/csv content type',
);
assert(
  /^attachment; filename="saletrack-track-records-\d{4}-\d{2}-\d{2}\.csv"$/.test(
    trackExport.response.headers.get('content-disposition') ?? '',
  ),
  'download response provides a dated CSV filename',
);
assert(trackExport.response.headers.get('cache-control') === 'no-store', 'exported business data is not cached');
assert(trackRows.length === 211, 'admin track-record export contains all 210 authorized records plus its header');
assert(
  trackRows[0].join('|') ===
    'Mã Record|Khách hàng|Doanh thu dự kiến|Trạng thái|Đại lý|Khu vực|Sale phụ trách|Ghi chú|Ngày tạo|Cập nhật lần cuối',
  'track-record CSV exposes stable Vietnamese business columns',
);

const agenciesExport = await admin.request('/agencies/export');
assert(
  agenciesExport.response.status === 200 && parseCsv(agenciesExport.text).length === 43,
  'admin agency export contains all 42 agencies plus its header',
);

const salesExport = await admin.request('/sales/export');
assert(
  salesExport.response.status === 200 && parseCsv(salesExport.text).length === 13,
  'admin Sale export contains all 12 Sale profiles plus its header',
);

const newOnlyExport = await admin.request('/track-records/export?status=NEW');
const newOnlyRows = parseCsv(newOnlyExport.text).slice(1);
assert(
  newOnlyExport.response.status === 200 && newOnlyRows.length > 0 && newOnlyRows.every((row) => row[3] === 'Mới'),
  'status filter exports only the selected pipeline stage',
);

const firstCreatedDate = trackRows[1][8].slice(0, 10);
const dateExport = await admin.request(
  `/track-records/export?dateFrom=${encodeURIComponent(firstCreatedDate)}&dateTo=${encodeURIComponent(firstCreatedDate)}`,
);
assert(
  dateExport.response.status === 200 && parseCsv(dateExport.text).length === trackRows.length,
  'inclusive same-day date filter retains records created on that UTC date',
);

const invalidDateRange = await admin.request('/track-records/export?dateFrom=2026-08-10&dateTo=2026-08-09');
assert(invalidDateRange.response.status === 400, 'invalid export date range is rejected with 400');

const sales = createClient();
const salesLogin = await login(sales, 'sales@saletrack.ai');
assert(salesLogin.response.status === 200, 'sales login succeeds');
const scopedTracks = await sales.request('/track-records/export');
const scopedAgencies = await sales.request('/agencies/export');
const scopedSales = await sales.request('/sales/export');
assert(parseCsv(scopedTracks.text).length === 21, 'Sales export is limited to 20 owned track records');
assert(parseCsv(scopedAgencies.text).length === 5, 'Sales export is limited to four assigned agencies');
assert(parseCsv(scopedSales.text).length === 2, 'Sales export is limited to its assigned Sale profile');

const agencyList = await admin.request('/agencies?limit=1');
const formulaCustomer = '=HYPERLINK("https://example.invalid")';
const createdRecord = await admin.request('/track-records', {
  body: JSON.stringify({
    agencyId: agencyList.body.data.items[0].id,
    customerName: formulaCustomer,
    expectedRevenue: 1_000_000,
    note: 'Dữ liệu kiểm thử, có dấu phẩy và "dấu nháy".',
    status: 'NEW',
  }),
  method: 'POST',
});
assert(createdRecord.response.status === 201, 'formula-injection fixture is created');

try {
  const protectedExport = await admin.request(`/track-records/export?search=${encodeURIComponent('example.invalid')}`);
  const protectedRows = parseCsv(protectedExport.text);
  assert(protectedRows.length === 2, 'search filter limits export to the matching record');
  assert(
    protectedRows[1][1] === `'${formulaCustomer}`,
    'spreadsheet formula prefix is neutralized without losing the original value',
  );
  assert(
    protectedRows[1][7] === 'Dữ liệu kiểm thử, có dấu phẩy và "dấu nháy".',
    'commas and quotes round-trip through RFC 4180 escaping',
  );
} finally {
  await admin.request(`/track-records/${createdRecord.body.data.id}`, { method: 'DELETE' });
}

for (const check of checks) {
  console.log(`PASS: ${check}`);
}
console.log(`Export integration checks passed: ${checks.length}`);
