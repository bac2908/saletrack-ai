import type { CreateSaleInput, UpdateSaleInput } from '@saletrack/contracts';
import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/prisma.js';
import type { AuthContext } from '../types/auth.js';
import { isSalesUser } from '../types/auth.js';
import { notFound } from '../utils/errors.js';
import { createPaginatedResult, getPaginationParams, type PaginationQuery } from '../utils/pagination.js';

const saleInclude = {
  agencies: true,
  _count: {
    select: { agencies: true },
  },
} satisfies Prisma.SaleInclude;

export const salesService = {
  async findAll(query: PaginationQuery = {}, auth: AuthContext) {
    const pagination = getPaginationParams(query);
    const searchWhere: Prisma.SaleWhereInput = pagination.search
      ? {
          OR: [
            { name: { contains: pagination.search, mode: 'insensitive' } },
            { phone: { contains: pagination.search, mode: 'insensitive' } },
            { email: { contains: pagination.search, mode: 'insensitive' } },
          ],
        }
      : {};
    const where: Prisma.SaleWhereInput = {
      AND: [isSalesUser(auth) ? { id: auth.saleId ?? -1 } : {}, searchWhere],
    };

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

  async findById(id: number, auth: AuthContext) {
    const sale = await prisma.sale.findFirst({
      include: saleInclude,
      where: {
        AND: [{ id }, isSalesUser(auth) ? { id: auth.saleId ?? -1 } : {}],
      },
    });

    if (!sale) {
      throw notFound('Sale not found');
    }

    return sale;
  },

  async update(id: number, data: UpdateSaleInput) {
    const sale = await prisma.sale.findUnique({ where: { id } });
    if (!sale) {
      throw notFound('Sale not found');
    }

    return prisma.sale.update({
      data,
      include: saleInclude,
      where: { id },
    });
  },

  async remove(id: number) {
    const sale = await prisma.sale.findUnique({ where: { id } });
    if (!sale) {
      throw notFound('Sale not found');
    }

    return prisma.sale.delete({
      where: { id },
    });
  },
};
