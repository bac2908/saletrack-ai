import {
  TRACK_STATUSES,
  type CreateTrackActivityInput,
  type CreateTrackRecordInput,
  type TrackRecordExportParams,
  type UpdateTrackRecordInput,
} from '@saletrack/contracts';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/prisma.js';
import type { AuthContext } from '../types/auth.js';
import { isSalesUser } from '../types/auth.js';
import { badRequest, notFound } from '../utils/errors.js';
import { createPaginatedResult, getPaginationParams, type PaginationQuery } from '../utils/pagination.js';

const trackRecordInclude = {
  agency: {
    include: { sale: true },
  },
} satisfies Prisma.TrackRecordInclude;

const activityInclude = {
  actor: {
    select: {
      email: true,
      id: true,
      name: true,
      role: true,
    },
  },
} satisfies Prisma.TrackActivityInclude;

function ownershipWhere(auth: AuthContext): Prisma.TrackRecordWhereInput {
  return isSalesUser(auth) ? { agency: { saleId: auth.saleId ?? -1 } } : {};
}

function searchWhere(search: string): Prisma.TrackRecordWhereInput {
  return search
    ? {
        OR: [
          { customerName: { contains: search, mode: 'insensitive' } },
          { note: { contains: search, mode: 'insensitive' } },
          { agency: { name: { contains: search, mode: 'insensitive' } } },
          { agency: { sale: { name: { contains: search, mode: 'insensitive' } } } },
        ],
      }
    : {};
}

function nextUtcDay(date: string) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value;
}

function toTrackRecordResponse<T extends { expectedRevenue: Prisma.Decimal }>(record: T) {
  return {
    ...record,
    expectedRevenue: record.expectedRevenue.toNumber(),
  };
}

export const trackRecordsService = {
  async findAll(query: PaginationQuery = {}, auth: AuthContext) {
    const pagination = getPaginationParams(query);
    const where: Prisma.TrackRecordWhereInput = {
      AND: [ownershipWhere(auth), searchWhere(pagination.search)],
    };

    const [items, total] = await prisma.$transaction([
      prisma.trackRecord.findMany({
        include: trackRecordInclude,
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.limit,
        where,
      }),
      prisma.trackRecord.count({ where }),
    ]);

    return createPaginatedResult(items.map(toTrackRecordResponse), total, pagination);
  },

  async findForExport(query: TrackRecordExportParams, auth: AuthContext) {
    const createdAt: Prisma.DateTimeFilter = {
      ...(query.dateFrom ? { gte: new Date(`${query.dateFrom}T00:00:00.000Z`) } : {}),
      ...(query.dateTo ? { lt: nextUtcDay(query.dateTo) } : {}),
    };
    const records = await prisma.trackRecord.findMany({
      include: trackRecordInclude,
      orderBy: { id: 'asc' },
      where: {
        AND: [
          ownershipWhere(auth),
          searchWhere(query.search),
          query.status ? { status: query.status } : {},
          query.dateFrom || query.dateTo ? { createdAt } : {},
        ],
      },
    });

    return records.map(toTrackRecordResponse);
  },

  async getPipeline(auth: AuthContext) {
    const records = await prisma.trackRecord.findMany({
      include: trackRecordInclude,
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      where: ownershipWhere(auth),
    });

    const responseRecords = records.map(toTrackRecordResponse);
    type PipelineRecord = (typeof responseRecords)[number];
    const createEmptyStage = () => ({
      count: 0,
      records: [] as PipelineRecord[],
      totalExpectedRevenue: 0,
    });
    const stages: Record<(typeof TRACK_STATUSES)[number], ReturnType<typeof createEmptyStage>> = {
      CLOSED: createEmptyStage(),
      CONTACTED: createEmptyStage(),
      LOST: createEmptyStage(),
      NEW: createEmptyStage(),
      POTENTIAL: createEmptyStage(),
    };

    let totalExpectedRevenue = 0;
    for (const responseRecord of responseRecords) {
      const stage = stages[responseRecord.status];
      stage.records.push(responseRecord);
      stage.count += 1;
      stage.totalExpectedRevenue += responseRecord.expectedRevenue;
      totalExpectedRevenue += responseRecord.expectedRevenue;
    }

    return {
      stages,
      totalExpectedRevenue,
      totalRecords: records.length,
    };
  },

  async create(data: CreateTrackRecordInput, auth: AuthContext) {
    const agency = await prisma.agency.findFirst({
      where: {
        AND: [{ id: data.agencyId }, isSalesUser(auth) ? { saleId: auth.saleId ?? -1 } : {}],
      },
    });

    if (!agency) {
      throw badRequest('agencyId does not exist');
    }

    const record = await prisma.$transaction(async (transaction) => {
      const createdRecord = await transaction.trackRecord.create({
        data,
        include: trackRecordInclude,
      });
      await transaction.trackActivity.create({
        data: {
          message: `Opportunity created in ${createdRecord.status} stage.`,
          toStatus: createdRecord.status,
          trackRecordId: createdRecord.id,
          type: 'CREATED',
          userId: auth.userId,
        },
      });
      return createdRecord;
    });

    return toTrackRecordResponse(record);
  },

  async findById(id: number, auth: AuthContext) {
    const trackRecord = await prisma.trackRecord.findFirst({
      include: trackRecordInclude,
      where: {
        AND: [{ id }, ownershipWhere(auth)],
      },
    });

    if (!trackRecord) {
      throw notFound('Track record not found');
    }

    return toTrackRecordResponse(trackRecord);
  },

  async getActivities(id: number, auth: AuthContext) {
    await this.findById(id, auth);

    return prisma.trackActivity.findMany({
      include: activityInclude,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      where: { trackRecordId: id },
    });
  },

  async addActivity(id: number, data: CreateTrackActivityInput, auth: AuthContext) {
    await this.findById(id, auth);

    return prisma.trackActivity.create({
      data: {
        message: data.message,
        trackRecordId: id,
        type: 'NOTE_ADDED',
        userId: auth.userId,
      },
      include: activityInclude,
    });
  },

  async update(id: number, data: UpdateTrackRecordInput, auth: AuthContext) {
    const currentRecord = await this.findById(id, auth);

    if (data.agencyId !== undefined) {
      const agencyId = Number(data.agencyId);
      const agency = await prisma.agency.findFirst({
        where: {
          AND: [{ id: agencyId }, isSalesUser(auth) ? { saleId: auth.saleId ?? -1 } : {}],
        },
      });

      if (!agency) {
        throw badRequest('agencyId does not exist');
      }
    }

    const statusChanged = data.status !== undefined && data.status !== currentRecord.status;
    const record = await prisma.$transaction(async (transaction) => {
      const updatedRecord = await transaction.trackRecord.update({
        data,
        include: trackRecordInclude,
        where: { id },
      });
      await transaction.trackActivity.create({
        data: {
          fromStatus: statusChanged ? currentRecord.status : undefined,
          message: statusChanged
            ? `Opportunity moved from ${currentRecord.status} to ${updatedRecord.status}.`
            : 'Opportunity details updated.',
          toStatus: statusChanged ? updatedRecord.status : undefined,
          trackRecordId: id,
          type: statusChanged ? 'STATUS_CHANGED' : 'UPDATED',
          userId: auth.userId,
        },
      });
      return updatedRecord;
    });

    return toTrackRecordResponse(record);
  },

  async remove(id: number, auth: AuthContext) {
    await this.findById(id, auth);

    const record = await prisma.trackRecord.delete({
      where: { id },
    });

    return toTrackRecordResponse(record);
  },
};
