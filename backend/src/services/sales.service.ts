import type { CreateSaleInput, UpdateSaleInput } from '@saletrack/contracts';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/prisma.js';
import { notFound } from '../utils/errors.js';
import { createPaginatedResult, getPaginationParams, type PaginationQuery } from '../utils/pagination.js';

const saleInclude = {
  agencies: true,
  _count: {
    select: { agencies: true },
  },
} satisfies Prisma.SaleInclude;

export const salesService = {
  async findAll(query: PaginationQuery = {}) {
    const pagination = getPaginationParams(query);
    const where: Prisma.SaleWhereInput = pagination.search
      ? {
          OR: [
            { name: { contains: pagination.search, mode: 'insensitive' } },
            { phone: { contains: pagination.search, mode: 'insensitive' } },
            { email: { contains: pagination.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [items, total] = await prisma.$transaction([
      prisma.sale.findMany({
        include: saleInclude,
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.limit,
        where,
      }),
      prisma.sale.count({ where }),
    ]);

    return createPaginatedResult(items, total, pagination);
  },

  create: (data: CreateSaleInput) =>
    prisma.sale.create({
      data,
      include: saleInclude,
    }),

  async findById(id: number) {
    const sale = await prisma.sale.findUnique({
      include: saleInclude,
      where: { id },
    });

    if (!sale) {
      throw notFound('Sale not found');
    }

    return sale;
  },

  async update(id: number, data: UpdateSaleInput) {
    await this.findById(id);

    return prisma.sale.update({
      data,
      include: saleInclude,
      where: { id },
    });
  },

  async remove(id: number) {
    await this.findById(id);

    return prisma.sale.delete({
      where: { id },
    });
  },
};
