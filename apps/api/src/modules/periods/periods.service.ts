import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreatePeriodDto, QueryPeriodDto } from './dto/create-period.dto';
import { Period, Prisma } from '@prisma/client';

@Injectable()
export class PeriodsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new accounting period
   */
  async create(companyId: string, dto: CreatePeriodDto): Promise<Period> {
    // Check if period already exists
    const existing = await this.prisma.period.findFirst({
      where: {
        companyId,
        year: dto.year,
        month: dto.month,
      },
    });

    if (existing) {
      throw new ConflictException(`会计期间 ${dto.year}年${dto.month}月 已存在`);
    }

    // Calculate start and end dates
    const startDate = new Date(dto.year, dto.month - 1, 1);
    const endDate = new Date(dto.year, dto.month, 0); // Last day of month

    return this.prisma.period.create({
      data: {
        companyId,
        year: dto.year,
        month: dto.month,
        startDate,
        endDate,
        status: 'OPEN',
      },
    });
  }

  /**
   * Find all periods for a company
   */
  async findAll(companyId: string, query: QueryPeriodDto): Promise<Period[]> {
    const where: Prisma.PeriodWhereInput = { companyId };

    if (query.year) {
      where.year = query.year;
    }

    if (query.status) {
      where.status = query.status;
    }

    return this.prisma.period.findMany({
      where,
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
  }

  /**
   * Find a single period by ID
   */
  async findOne(companyId: string, id: string): Promise<Period> {
    const period = await this.prisma.period.findFirst({
      where: {
        id,
        companyId,
      },
    });

    if (!period) {
      throw new NotFoundException('会计期间不存在');
    }

    return period;
  }

  /**
   * Get current (latest open) period
   */
  async getCurrentPeriod(companyId: string): Promise<Period | null> {
    return this.prisma.period.findFirst({
      where: {
        companyId,
        status: { not: 'CLOSED' },
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
  }

  /**
   * Close an accounting period
   */
  async closePeriod(companyId: string, id: string): Promise<Period> {
    const period = await this.findOne(companyId, id);

    if (period.status === 'CLOSED') {
      throw new BadRequestException('该期间已经结账');
    }

    // Check if there are previous unclosed periods
    const previousUnclosed = await this.prisma.period.findFirst({
      where: {
        companyId,
        status: { not: 'CLOSED' },
        OR: [
          { year: { lt: period.year } },
          {
            year: period.year,
            month: { lt: period.month },
          },
        ],
      },
    });

    if (previousUnclosed) {
      throw new BadRequestException(
        `请先结账 ${previousUnclosed.year}年${previousUnclosed.month}月`,
      );
    }

    // Check if all vouchers in this period are posted
    const unpostedVouchers = await this.prisma.voucher.findFirst({
      where: {
        companyId,
        periodId: id,
        status: { not: 'POSTED' },
      },
    });

    if (unpostedVouchers) {
      throw new BadRequestException('该期间存在未过账的凭证');
    }

    return this.prisma.period.update({
      where: { id },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
      },
    });
  }

  /**
   * Reopen an accounting period
   */
  async reopenPeriod(companyId: string, id: string): Promise<Period> {
    const period = await this.findOne(companyId, id);

    if (period.status !== 'CLOSED') {
      throw new BadRequestException('该期间尚未结账');
    }

    // Check if there are later closed periods
    const laterClosed = await this.prisma.period.findFirst({
      where: {
        companyId,
        status: 'CLOSED',
        OR: [
          { year: { gt: period.year } },
          {
            year: period.year,
            month: { gt: period.month },
          },
        ],
      },
    });

    if (laterClosed) {
      throw new BadRequestException(
        `请先反结账 ${laterClosed.year}年${laterClosed.month}月`,
      );
    }

    return this.prisma.period.update({
      where: { id },
      data: {
        status: 'OPEN',
        closedAt: null,
      },
    });
  }

  /**
   * Initialize periods for a year
   */
  async initializeYear(companyId: string, year: number): Promise<Period[]> {
    const periods: Period[] = [];

    for (let month = 1; month <= 12; month++) {
      const existing = await this.prisma.period.findFirst({
        where: { companyId, year, month },
      });

      if (!existing) {
        const period = await this.create(companyId, { year, month });
        periods.push(period);
      }
    }

    return periods;
  }
}
