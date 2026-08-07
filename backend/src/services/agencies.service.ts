import type { CreateAgencyInput, UpdateAgencyInput } from '@saletrack/contracts';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/prisma.js';
import { badRequest, notFound } from '../utils/errors.js';
import { createPaginatedResult, getPaginationParams, type PaginationQuery } from '../utils/pagination.js';

const agencyInclude = {
  sale: true,
  _count: {
    select: { trackRecords: true },
  },
} satisfies Prisma.AgencyInclude;

export const agenciesService = {
  async findAll(query: PaginationQuery = {}) {
    const pagination = getPaginationParams(query);
    const where: Prisma.AgencyWhereInput = pagination.search
      ? {
          OR: [
            { name: { contains: pagination.search, mode: 'insensitive' } },
            { address: { contains: pagination.search, mode: 'insensitive' } },
            { area: { contains: pagination.search, mode: 'insensitive' } },
            { sale: { name: { contains: pagination.search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const [items, total] = await prisma.$transaction([
      prisma.agency.findMany({
        include: agencyInclude,
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.limit,
        where,
      }),
      prisma.agency.count({ where }),
    ]);

    return createPaginatedResult(items, total, pagination);
  },

  async create(data: CreateAgencyInput) {
    const sale = await prisma.sale.findUnique({
      where: { id: data.saleId },
    });

    if (!sale) {
      throw badRequest('saleId does not exist');
    }

    return prisma.agency.create({
      data,
      include: agencyInclude,
    });
  },

  async findById(id: number) {
    const agency = await prisma.agency.findUnique({
      include: agencyInclude,
      where: { id },
    });

    if (!agency) {
      throw notFound('Agency not found');
    }

    return agency;
  },

  async update(id: number, data: UpdateAgencyInput) {
    await this.findById(id);

    if (data.saleId !== undefined) {
      const saleId = Number(data.saleId);
      const sale = await prisma.sale.findUnique({
        where: { id: saleId },
      });

      if (!sale) {
        throw badRequest('saleId does not exist');
      }
    }

    return prisma.agency.update({
      data,
      include: agencyInclude,
      where: { id },
    });
  },

  async remove(id: number) {
    await this.findById(id);

    return prisma.agency.delete({
      where: { id },
    });
  },
};
