import { prisma } from '../config/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { AuthContext } from '../types/auth.js';
import { isSalesUser } from '../types/auth.js';

const trackStatuses = ['NEW', 'CONTACTED', 'POTENTIAL', 'CLOSED', 'LOST'] as const;

export const dashboardService = {
  async getStats(auth: AuthContext) {
    const saleWhere: Prisma.SaleWhereInput = isSalesUser(auth) ? { id: auth.saleId ?? -1 } : {};
    const agencyWhere: Prisma.AgencyWhereInput = isSalesUser(auth) ? { saleId: auth.saleId ?? -1 } : {};
    const trackRecordWhere: Prisma.TrackRecordWhereInput = isSalesUser(auth)
      ? { agency: { saleId: auth.saleId ?? -1 } }
      : {};
    const [activeSalesCount, totalAgencies, totalTrackRecords, revenueAggregate, groupedTrackRecords] =
      await Promise.all([
        prisma.sale.count({
          where: { AND: [saleWhere, { status: 'ACTIVE' }] },
        }),
        prisma.agency.count({ where: agencyWhere }),
        prisma.trackRecord.count({ where: trackRecordWhere }),
        prisma.trackRecord.aggregate({
          _sum: { expectedRevenue: true },
          where: trackRecordWhere,
        }),
        prisma.trackRecord.groupBy({
          by: ['status'],
          _count: { status: true },
          where: trackRecordWhere,
        }),
      ]);

    const trackRecordsByStatus = trackStatuses.reduce<Record<(typeof trackStatuses)[number], number>>(
      (result, status) => {
        result[status] = 0;
        return result;
      },
      {
        NEW: 0,
        CONTACTED: 0,
        POTENTIAL: 0,
        CLOSED: 0,
        LOST: 0,
      },
    );

    groupedTrackRecords.forEach((item) => {
      trackRecordsByStatus[item.status] = item._count.status;
    });

    return {
      activeSalesCount,
      totalAgencies,
      totalTrackRecords,
      totalExpectedRevenue: Number(revenueAggregate._sum.expectedRevenue ?? 0),
      trackRecordsByStatus,
    };
  },
};
