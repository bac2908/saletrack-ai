import type { CreateSaleInput, CsvSearchParams, UpdateSaleInput } from '@saletrack/contracts';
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

function saleWhere(search: string, auth: AuthContext): Prisma.SaleWhereInput {
  const searchWhere: Prisma.SaleWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  return {
    AND: [isSalesUser(auth) ? { id: auth.saleId ?? -1 } : {}, searchWhere],
  };
}

export const salesService = {
  async findAll(query: PaginationQuery = {}, auth: AuthContext) {
    const pagination = getPaginationParams(query);
    const where = saleWhere(pagination.search, auth);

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

  findForExport: (query: CsvSearchParams, auth: AuthContext) =>
    prisma.sale.findMany({
      include: saleInclude,
      orderBy: { id: 'asc' },
      where: saleWhere(query.search, auth),
    }),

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
