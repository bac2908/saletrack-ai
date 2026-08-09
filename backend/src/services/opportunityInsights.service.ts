import { opportunityInsightContentSchema, type GenerateOpportunityInsightInput } from '@saletrack/contracts';
import { createHash } from 'node:crypto';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/prisma.js';
import type { AuthContext } from '../types/auth.js';
import { isSalesUser } from '../types/auth.js';
import {
  createSafetyIdentifier,
  generateOpportunityInsight,
  getExpectedInsightSource,
  getInsightGenerationProfile,
  type OpportunityInsightContext,
} from './ai/opportunityInsight.provider.js';

const insightRecordInclude = {
  activities: {
    include: {
      actor: { select: { name: true } },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: 12,
  },
  agency: { include: { sale: true } },
  insight: true,
} satisfies Prisma.TrackRecordInclude;

function createInputHash(context: OpportunityInsightContext) {
  return createHash('sha256')
    .update(JSON.stringify({ context, generationProfile: getInsightGenerationProfile() }))
    .digest('hex');
}

function fallbackWarning() {
  return 'Đang hiển thị phân tích cục bộ. Hãy cấu hình OpenAI để nhận insight từ mô hình AI.';
}

function toResponse(
  insight: {
    generatedAt: Date;
    model: string | null;
    nextActions: Prisma.JsonValue;
    priority: 'HIGH' | 'LOW' | 'MEDIUM';
    risks: Prisma.JsonValue;
    source: 'HEURISTIC' | 'OPENAI';
    summary: string;
    winProbability: number;
  },
  cached: boolean,
  warning?: string,
) {
  const content = opportunityInsightContentSchema.parse({
    nextActions: insight.nextActions,
    priority: insight.priority,
    risks: insight.risks,
    summary: insight.summary,
    winProbability: insight.winProbability,
  });

  return {
    ...content,
    cached,
    generatedAt: insight.generatedAt.toISOString(),
    model: insight.model,
    source: insight.source,
    ...(warning || insight.source === 'HEURISTIC' ? { warning: warning ?? fallbackWarning() } : {}),
  };
}

export const opportunityInsightsService = {
  async generate(id: number, input: GenerateOpportunityInsightInput, auth: AuthContext) {
    const record = await prisma.trackRecord.findFirst({
      include: insightRecordInclude,
      where: {
        AND: [{ id }, isSalesUser(auth) ? { agency: { saleId: auth.saleId ?? -1 } } : {}],
      },
    });

    if (!record) {
      const error = new Error('Track record not found') as Error & { statusCode: number };
      error.statusCode = 404;
      throw error;
    }

    const context: OpportunityInsightContext = {
      activities: record.activities.map((activity) => ({
        actorName: activity.actor?.name ?? null,
        createdAt: activity.createdAt.toISOString(),
        fromStatus: activity.fromStatus,
        message: activity.message,
        toStatus: activity.toStatus,
        type: activity.type,
      })),
      agency: {
        area: record.agency.area,
        name: record.agency.name,
        saleName: record.agency.sale.name,
        saleStatus: record.agency.sale.status,
      },
      trackRecord: {
        createdAt: record.createdAt.toISOString(),
        customerName: record.customerName,
        expectedRevenue: record.expectedRevenue.toNumber(),
        id: record.id,
        note: record.note,
        status: record.status,
        updatedAt: record.updatedAt.toISOString(),
      },
    };
    const inputHash = createInputHash(context);
    const expectedSource = getExpectedInsightSource();

    if (!input.refresh && record.insight?.inputHash === inputHash && record.insight.source === expectedSource) {
      return toResponse(record.insight, true);
    }

    const generated = await generateOpportunityInsight(context, createSafetyIdentifier(auth.userId));
    const generatedAt = new Date();
    const insight = await prisma.opportunityInsight.upsert({
      create: {
        generatedAt,
        inputHash,
        model: generated.model,
        nextActions: generated.content.nextActions,
        priority: generated.content.priority,
        risks: generated.content.risks,
        source: generated.source,
        summary: generated.content.summary,
        trackRecordId: record.id,
        winProbability: generated.content.winProbability,
      },
      update: {
        generatedAt,
        inputHash,
        model: generated.model,
        nextActions: generated.content.nextActions,
        priority: generated.content.priority,
        risks: generated.content.risks,
        source: generated.source,
        summary: generated.content.summary,
        winProbability: generated.content.winProbability,
      },
      where: { trackRecordId: record.id },
    });

    return toResponse(insight, false, generated.warning);
  },
};
