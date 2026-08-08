import type { CreateTrackRecordInput, UpdateTrackRecordInput } from '@saletrack/contracts';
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

function toTrackRecordResponse<T extends { expectedRevenue: Prisma.Decimal }>(record: T) {
  return {
    ...record,
    expectedRevenue: record.expectedRevenue.toNumber(),
  };
}

export const trackRecordsService = {
  async findAll(query: PaginationQuery = {}, auth: AuthContext) {
    const pagination = getPaginationParams(query);
    const searchWhere: Prisma.TrackRecordWhereInput = pagination.search
      ? {
          OR: [
            { customerName: { contains: pagination.search, mode: 'insensitive' } },
            { note: { contains: pagination.search, mode: 'insensitive' } },
            { agency: { name: { contains: pagination.search, mode: 'insensitive' } } },
            { agency: { sale: { name: { contains: pagination.search, mode: 'insensitive' } } } },
          ],
        }
      : {};
    const where: Prisma.TrackRecordWhereInput = {
      AND: [isSalesUser(auth) ? { agency: { saleId: auth.saleId ?? -1 } } : {}, searchWhere],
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

  async create(data: CreateTrackRecordInput, auth: AuthContext) {
    const agency = await prisma.agency.findFirst({
      where: {
        AND: [{ id: data.agencyId }, isSalesUser(auth) ? { saleId: auth.saleId ?? -1 } : {}],
      },
    });

    if (!agency) {
      throw badRequest('agencyId does not exist');
    }

    const record = await prisma.trackRecord.create({
      data,
      include: trackRecordInclude,
    });

    return toTrackRecordResponse(record);
  },

  async findById(id: number, auth: AuthContext) {
    const trackRecord = await prisma.trackRecord.findFirst({
      include: trackRecordInclude,
      where: {
        AND: [{ id }, isSalesUser(auth) ? { agency: { saleId: auth.saleId ?? -1 } } : {}],
      },
    });

    if (!trackRecord) {
      throw notFound('Track record not found');
    }

    return toTrackRecordResponse(trackRecord);
  },

  async update(id: number, data: UpdateTrackRecordInput, auth: AuthContext) {
    await this.findById(id, auth);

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

    const record = await prisma.trackRecord.update({
      data,
      include: trackRecordInclude,
      where: { id },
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
