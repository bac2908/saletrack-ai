import { createServer } from 'node:http';
import OpenAI from 'openai';

process.env.DATABASE_URL ??= 'postgresql://postgres@127.0.0.1:5432/saletrack_provider_smoke';
process.env.NODE_ENV = 'test';

const checks = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
  checks.push(message);
}

let requestBody;
let requestCount = 0;
const parsedInsight = {
  nextActions: ['Gọi lại vào 09:00 sáng mai.', 'Xác nhận ngân sách và người ra quyết định.'],
  priority: 'HIGH',
  risks: ['Chưa có mốc ra quyết định rõ ràng.'],
  summary: 'Cơ hội có tín hiệu tích cực nhưng cần xác nhận thêm tiêu chí mua hàng.',
  winProbability: 72,
};

const server = createServer((request, response) => {
  const chunks = [];
  request.on('data', (chunk) => chunks.push(chunk));
  request.on('end', () => {
    requestCount += 1;
    requestBody = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (requestCount > 1) {
      response.writeHead(500, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: { message: 'Simulated provider outage', type: 'server_error' } }));
      return;
    }
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(
      JSON.stringify({
        created_at: Math.floor(Date.now() / 1000),
        id: 'resp_saletrack_test',
        model: 'gpt-5.6-terra',
        object: 'response',
        output: [
          {
            content: [
              {
                annotations: [],
                logprobs: [],
                text: JSON.stringify(parsedInsight),
                type: 'output_text',
              },
            ],
            id: 'msg_saletrack_test',
            role: 'assistant',
            status: 'completed',
            type: 'message',
          },
        ],
        status: 'completed',
        usage: {
          input_tokens: 100,
          input_tokens_details: { cached_tokens: 0 },
          output_tokens: 80,
          output_tokens_details: { reasoning_tokens: 0 },
          total_tokens: 180,
        },
      }),
    );
  });
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Mock OpenAI server did not start');

try {
  const provider = await import('../dist/services/ai/opportunityInsight.provider.js');
  const client = new OpenAI({
    apiKey: 'test-key',
    baseURL: `http://127.0.0.1:${address.port}/v1`,
    maxRetries: 0,
  });
  const context = {
    activities: [],
    agency: {
      area: 'TP.HCM',
      name: 'Đại lý kiểm thử',
      saleName: 'Sale kiểm thử',
      saleStatus: 'ACTIVE',
    },
    trackRecord: {
      createdAt: '2026-08-08T00:00:00.000Z',
      customerName: 'Khách hàng kiểm thử',
      expectedRevenue: 150_000_000,
      id: 1,
      note: 'Đã xác nhận nhu cầu.',
      status: 'POTENTIAL',
      updatedAt: '2026-08-09T00:00:00.000Z',
    },
  };

  const result = await provider.generateOpportunityInsight(context, 'privacy-safe-user-id', client);
  assert(result.source === 'OPENAI', 'provider returns an OpenAI-sourced insight');
  assert(result.content.winProbability === 72, 'structured response is parsed into the shared insight schema');
  assert(requestBody.store === false, 'Responses API request disables response storage');
  assert(requestBody.reasoning.effort === 'low', 'Responses API request uses low reasoning effort');
  assert(requestBody.text.verbosity === 'low', 'Responses API request requests concise output');
  assert(requestBody.text.format.type === 'json_schema', 'Responses API request uses Structured Outputs');
  assert(requestBody.text.format.strict === true, 'Structured Output JSON schema is strict');
  assert(requestBody.safety_identifier === 'privacy-safe-user-id', 'request includes a privacy-safe user identifier');
  assert(!requestBody.tools, 'opportunity analysis does not expose unnecessary model tools');

  const providerFailure = await provider.generateOpportunityInsight(context, 'privacy-safe-user-id', client);
  assert(
    providerFailure.source === 'HEURISTIC' && Boolean(providerFailure.warning),
    'provider outage falls back to a transparently labeled local insight',
  );

  const closed = provider.createHeuristicInsight(
    { ...context, trackRecord: { ...context.trackRecord, status: 'CLOSED' } },
    new Date('2026-08-09T12:00:00.000Z'),
  );
  const lost = provider.createHeuristicInsight(
    { ...context, trackRecord: { ...context.trackRecord, status: 'LOST' } },
    new Date('2026-08-09T12:00:00.000Z'),
  );
  assert(closed.winProbability === 100, 'local fallback treats a closed opportunity as won');
  assert(lost.winProbability === 0, 'local fallback treats a lost opportunity as lost');
} finally {
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
}

for (const check of checks) console.log(`PASS: ${check}`);
console.log(`Insight provider checks passed: ${checks.length}`);
