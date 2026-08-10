import assert from 'node:assert/strict';
import test from 'node:test';
import { createCsv, datedFilename, sendCsv } from '../dist/utils/csv.js';

test('createCsv emits UTF-8 BOM, CRLF rows, RFC 4180 quotes, and stable values', () => {
  const csv = createCsv(
    [
      {
        active: true,
        createdAt: new Date('2026-08-10T03:04:05.000Z'),
        empty: null,
        name: '=SUM(1,1)',
        note: 'He said "ok", next',
      },
    ],
    [
      { header: 'Name', value: (row) => row.name },
      { header: 'Note', value: (row) => row.note },
      { header: 'Created', value: (row) => row.createdAt },
      { header: 'Empty', value: (row) => row.empty },
      { header: 'Active', value: (row) => row.active },
    ],
  );

  assert.equal(
    csv,
    '\uFEFF"Name","Note","Created","Empty","Active"\r\n' +
      '"\'=SUM(1,1)","He said ""ok"", next","2026-08-10T03:04:05.000Z","","true"\r\n',
  );
});

test('createCsv neutralizes whitespace-prefixed and control-character formulas', () => {
  const csv = createCsv(
    [{ value: '  -2+3' }, { value: '\t@SUM(A1:A2)' }, { value: 'safe text' }],
    [{ header: 'Value', value: (row) => row.value }],
  );

  assert.match(csv, /"'  -2\+3"/);
  assert.match(csv, /"'\t@SUM\(A1:A2\)"/);
  assert.match(csv, /"safe text"/);
});

test('createCsv returns a valid header-only document for no rows', () => {
  assert.equal(createCsv([], [{ header: 'Name', value: () => '' }]), '\uFEFF"Name"\r\n');
});

test('sendCsv sets download and no-store headers', () => {
  const response = {
    body: null,
    headers: null,
    statusCode: null,
    send(body) {
      this.body = body;
      return this;
    },
    set(headers) {
      this.headers = headers;
      return this;
    },
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
  };

  sendCsv(response, '\uFEFF"Name"\r\n', 'sales-2026-08-10.csv');

  assert.equal(response.statusCode, 200);
  assert.equal(response.headers['Cache-Control'], 'no-store');
  assert.equal(response.headers['Content-Disposition'], 'attachment; filename="sales-2026-08-10.csv"');
  assert.equal(response.headers['Content-Type'], 'text/csv; charset=utf-8');
  assert.equal(response.body, '\uFEFF"Name"\r\n');
});

test('datedFilename uses the UTC calendar date', () => {
  assert.equal(datedFilename('track-records', new Date('2026-08-10T23:59:59.000Z')), 'track-records-2026-08-10.csv');
});
