import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma, VoucherStatus } from '@prisma/client';
import Decimal from 'decimal.js';
import { PrismaService } from '@/core/prisma/prisma.service';
import { PaginatedResult } from '@/common/dto';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { QueryVoucherDto } from './dto/query-voucher.dto';

@Injectable()
export class VouchersService {
  constructor(private prisma: PrismaService) {}

  /**
   * 生成凭证号
   * 格式: 记-2024-001
   */
  private async generateVoucherNumber(
    companyId: string,
    periodId: string,
    voucherDate: Date,
  ): Promise<string> {
    const year = voucherDate.getFullYear();

    // 获取当前期间该年度的最大凭证号
    const lastVoucher = await this.prisma.voucher.findFirst({
      where: {
        companyId,
        periodId,
        voucherNumber: {
          startsWith: `记-${year}-`,
        },
      },
      orderBy: {
        voucherNumber: 'desc',
      },
    });

    let nextNumber = 1;
    if (lastVoucher) {
      const match = lastVoucher.voucherNumber.match(/记-\d{4}-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1], 10) + 1;
      }
    }

    return `记-${year}-${nextNumber.toString().padStart(3, '0')}`;
  }

  /**
   * 验证借贷平衡
   */
  private validateDebitCreditBalance(
    entries: Array<{ debitAmount: number; creditAmount: number }>,
  ): { totalDebit: Decimal; totalCredit: Decimal } {
    const totalDebit = entries.reduce(
      (sum, entry) => sum.plus(new Decimal(entry.debitAmount || 0)),
      new Decimal(0),
    );

    const totalCredit = entries.reduce(
      (sum, entry) => sum.plus(new Decimal(entry.creditAmount || 0)),
      new Decimal(0),
    );

    if (!totalDebit.equals(totalCredit)) {
      throw new BadRequestException(
        `借贷不平衡：借方合计 ${totalDebit.toFixed(2)}，贷方合计 ${totalCredit.toFixed(2)}`,
      );
    }

    if (totalDebit.equals(0)) {
      throw new BadRequestException('凭证金额不能为零');
    }

    return { totalDebit, totalCredit };
  }

  /**
   * 验证每条分录只能有借方或贷方金额
   */
  private validateEntryAmounts(
    entries: Array<{ debitAmount: number; creditAmount: number }>,
  ): void {
    entries.forEach((entry, index) => {
      const hasDebit = entry.debitAmount > 0;
      const hasCredit = entry.creditAmount > 0;

      if (hasDebit && hasCredit) {
        throw new BadRequestException(
          `第 ${index + 1} 条分录同时有借方和贷方金额，每条分录只能填一方`,
        );
      }

      if (!hasDebit && !hasCredit) {
        throw new BadRequestException(`第 ${index + 1} 条分录借方和贷方金额都为空`);
      }
    });
  }

  /**
   * 检查凭证是否可编辑
   */
  private checkVoucherEditable(status: VoucherStatus): void {
    if (status === 'APPROVED' || status === 'POSTED') {
      throw new ForbiddenException('已审核或已过账的凭证不能修改');
    }
    if (status === 'VOIDED') {
      throw new ForbiddenException('已作废的凭证不能修改');
    }
  }

  /**
   * 检查凭证是否可删除
   */
  private checkVoucherDeletable(status: VoucherStatus): void {
    if (status === 'POSTED') {
      throw new ForbiddenException('已过账的凭证不能删除');
    }
    if (status === 'APPROVED') {
      throw new ForbiddenException('已审核的凭证不能删除，请先反审核');
    }
  }

  /**
   * 创建凭证
   */
  async create(companyId: string, userId: string, dto: CreateVoucherDto) {
    // 验证每条分录
    this.validateEntryAmounts(dto.entries);

    // 验证借贷平衡
    const { totalDebit, totalCredit } = this.validateDebitCreditBalance(dto.entries);

    // 验证会计期间是否存在且开放
    const period = await this.prisma.period.findFirst({
      where: {
        id: dto.periodId,
        companyId,
      },
    });

    if (!period) {
      throw new NotFoundException('会计期间不存在');
    }

    if (period.status !== 'OPEN') {
      throw new BadRequestException('该会计期间已关闭，不能创建凭证');
    }

    // 验证凭证日期是否在期间内
    const voucherDate = new Date(dto.voucherDate);
    if (voucherDate < period.startDate || voucherDate > period.endDate) {
      throw new BadRequestException('凭证日期必须在会计期间内');
    }

    // 验证所有科目是否存在且属于该公司
    const accountIds = dto.entries.map((e) => e.accountId);
    const accounts = await this.prisma.account.findMany({
      where: {
        id: { in: accountIds },
        companyId,
        isActive: true,
      },
    });

    if (accounts.length !== accountIds.length) {
      throw new BadRequestException('存在无效的科目');
    }

    // 生成凭证号
    const voucherNumber = await this.generateVoucherNumber(companyId, dto.periodId, voucherDate);

    // 创建凭证
    const voucher = await this.prisma.voucher.create({
      data: {
        companyId,
        periodId: dto.periodId,
        voucherType: dto.voucherType,
        voucherNumber,
        voucherDate,
        summary: dto.summary,
        totalDebit: totalDebit.toFixed(2),
        totalCredit: totalCredit.toFixed(2),
        attachmentCount: dto.attachmentCount || 0,
        tags: dto.tags || [],
        notes: dto.notes,
        createdById: userId,
        entries: {
          create: dto.entries.map((entry, index) => ({
            lineNumber: index + 1,
            accountId: entry.accountId,
            summary: entry.summary,
            debitAmount: new Decimal(entry.debitAmount || 0).toFixed(2),
            creditAmount: new Decimal(entry.creditAmount || 0).toFixed(2),
            currency: entry.currency,
            exchangeRate: entry.exchangeRate,
            originalAmount: entry.originalAmount,
            customerId: entry.customerId,
            vendorId: entry.vendorId,
            departmentId: entry.departmentId,
            projectId: entry.projectId,
            employeeId: entry.employeeId,
            sortOrder: index,
          })),
        },
      },
      include: {
        entries: {
          include: {
            account: true,
          },
          orderBy: {
            lineNumber: 'asc',
          },
        },
        period: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return voucher;
  }

  /**
   * 查询凭证列表
   */
  async findAll(companyId: string, query: QueryVoucherDto) {
    const where: Prisma.VoucherWhereInput = {
      companyId,
    };

    if (query.periodId) {
      where.periodId = query.periodId;
    }

    if (query.voucherType) {
      where.voucherType = query.voucherType;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.statuses && query.statuses.length > 0) {
      where.status = { in: query.statuses };
    }

    if (query.voucherNumber) {
      where.voucherNumber = { contains: query.voucherNumber, mode: 'insensitive' };
    }

    if (query.startDate || query.endDate) {
      where.voucherDate = {};
      if (query.startDate) {
        where.voucherDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.voucherDate.lte = new Date(query.endDate);
      }
    }

    if (query.accountId) {
      where.entries = {
        some: {
          accountId: query.accountId,
        },
      };
    }

    if (query.createdById) {
      where.createdById = query.createdById;
    }

    if (query.keyword) {
      where.OR = [
        { summary: { contains: query.keyword, mode: 'insensitive' } },
        { voucherNumber: { contains: query.keyword, mode: 'insensitive' } },
        {
          entries: {
            some: {
              summary: { contains: query.keyword, mode: 'insensitive' },
            },
          },
        },
      ];
    }

    if (query.tags && query.tags.length > 0) {
      where.tags = { hasSome: query.tags };
    }

    const [data, total] = await Promise.all([
      this.prisma.voucher.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: [{ voucherDate: 'desc' }, { voucherNumber: 'desc' }],
        include: {
          period: {
            select: {
              id: true,
              year: true,
              month: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          approvedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          _count: {
            select: {
              entries: true,
              attachments: true,
            },
          },
        },
      }),
      this.prisma.voucher.count({ where }),
    ]);

    return new PaginatedResult(data, total, query.page, query.limit);
  }

  /**
   * 获取单个凭证详情
   */
  async findOne(companyId: string, id: string) {
    const voucher = await this.prisma.voucher.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        entries: {
          include: {
            account: {
              select: {
                id: true,
                code: true,
                name: true,
                type: true,
              },
            },
            customer: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
            vendor: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
          orderBy: {
            lineNumber: 'asc',
          },
        },
        period: true,
        attachments: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!voucher) {
      throw new NotFoundException('凭证不存在');
    }

    return voucher;
  }

  /**
   * 更新凭证
   */
  async update(companyId: string, id: string, dto: UpdateVoucherDto) {
    const voucher = await this.findOne(companyId, id);

    // 检查凭证状态
    this.checkVoucherEditable(voucher.status);

    // 如果更新了分录，需要验证
    let totalDebit: Decimal | undefined;
    let totalCredit: Decimal | undefined;

    if (dto.entries && dto.entries.length > 0) {
      this.validateEntryAmounts(dto.entries);
      const balance = this.validateDebitCreditBalance(dto.entries);
      totalDebit = balance.totalDebit;
      totalCredit = balance.totalCredit;
    }

    // 如果更新了期间，验证期间
    if (dto.periodId && dto.periodId !== voucher.periodId) {
      const period = await this.prisma.period.findFirst({
        where: {
          id: dto.periodId,
          companyId,
        },
      });

      if (!period) {
        throw new NotFoundException('会计期间不存在');
      }

      if (period.status !== 'OPEN') {
        throw new BadRequestException('该会计期间已关闭');
      }
    }

    // 如果更新了凭证日期，验证日期在期间内
    if (dto.voucherDate) {
      const periodId = dto.periodId || voucher.periodId;
      const period = await this.prisma.period.findUnique({
        where: { id: periodId },
      });

      if (period) {
        const voucherDate = new Date(dto.voucherDate);
        if (voucherDate < period.startDate || voucherDate > period.endDate) {
          throw new BadRequestException('凭证日期必须在会计期间内');
        }
      }
    }

    // 使用事务更新凭证
    const updatedVoucher = await this.prisma.$transaction(async (tx) => {
      // 如果更新分录，先删除旧分录
      if (dto.entries && dto.entries.length > 0) {
        await tx.voucherEntry.deleteMany({
          where: { voucherId: id },
        });
      }

      // 更新凭证
      return tx.voucher.update({
        where: { id },
        data: {
          ...(dto.periodId && { periodId: dto.periodId }),
          ...(dto.voucherType && { voucherType: dto.voucherType }),
          ...(dto.voucherDate && { voucherDate: new Date(dto.voucherDate) }),
          ...(dto.summary !== undefined && { summary: dto.summary }),
          ...(dto.attachmentCount !== undefined && { attachmentCount: dto.attachmentCount }),
          ...(dto.tags && { tags: dto.tags }),
          ...(dto.notes !== undefined && { notes: dto.notes }),
          ...(totalDebit && { totalDebit: totalDebit.toFixed(2) }),
          ...(totalCredit && { totalCredit: totalCredit.toFixed(2) }),
          ...(dto.entries && {
            entries: {
              create: dto.entries.map((entry, index) => ({
                lineNumber: index + 1,
                accountId: entry.accountId,
                summary: entry.summary,
                debitAmount: new Decimal(entry.debitAmount || 0).toFixed(2),
                creditAmount: new Decimal(entry.creditAmount || 0).toFixed(2),
                currency: entry.currency,
                exchangeRate: entry.exchangeRate,
                originalAmount: entry.originalAmount,
                customerId: entry.customerId,
                vendorId: entry.vendorId,
                departmentId: entry.departmentId,
                projectId: entry.projectId,
                employeeId: entry.employeeId,
                sortOrder: index,
              })),
            },
          }),
        },
        include: {
          entries: {
            include: {
              account: true,
            },
            orderBy: {
              lineNumber: 'asc',
            },
          },
          period: true,
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });

    return updatedVoucher;
  }

  /**
   * 删除凭证
   */
  async remove(companyId: string, id: string) {
    const voucher = await this.findOne(companyId, id);

    // 检查凭证状态
    this.checkVoucherDeletable(voucher.status);

    await this.prisma.voucher.delete({
      where: { id },
    });

    return { message: '凭证删除成功' };
  }

  /**
   * 提交审核
   */
  async submit(companyId: string, id: string) {
    const voucher = await this.findOne(companyId, id);

    if (voucher.status !== 'DRAFT' && voucher.status !== 'REJECTED') {
      throw new BadRequestException('只有草稿或被驳回的凭证可以提交审核');
    }

    const updatedVoucher = await this.prisma.voucher.update({
      where: { id },
      data: {
        status: 'PENDING',
      },
    });

    return updatedVoucher;
  }

  /**
   * 审核通过
   */
  async approve(companyId: string, id: string, userId: string) {
    const voucher = await this.findOne(companyId, id);

    if (voucher.status !== 'PENDING') {
      throw new BadRequestException('只有待审核的凭证可以审核');
    }

    // 不能审核自己创建的凭证
    if (voucher.createdById === userId) {
      throw new ForbiddenException('不能审核自己创建的凭证');
    }

    const updatedVoucher = await this.prisma.voucher.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById: userId,
        approvedAt: new Date(),
      },
    });

    return updatedVoucher;
  }

  /**
   * 驳回
   */
  async reject(companyId: string, id: string, userId: string, reason?: string) {
    const voucher = await this.findOne(companyId, id);

    if (voucher.status !== 'PENDING') {
      throw new BadRequestException('只有待审核的凭证可以驳回');
    }

    const updatedVoucher = await this.prisma.voucher.update({
      where: { id },
      data: {
        status: 'REJECTED',
        notes: reason ? `驳回原因：${reason}` : voucher.notes,
      },
    });

    return updatedVoucher;
  }

  /**
   * 作废
   */
  async void(companyId: string, id: string, userId: string, reason?: string) {
    const voucher = await this.findOne(companyId, id);

    if (voucher.status === 'POSTED') {
      throw new BadRequestException('已过账的凭证不能作废');
    }

    if (voucher.status === 'VOIDED') {
      throw new BadRequestException('凭证已经作废');
    }

    const updatedVoucher = await this.prisma.voucher.update({
      where: { id },
      data: {
        status: 'VOIDED',
        notes: reason ? `作废原因：${reason}\n${voucher.notes || ''}` : voucher.notes,
      },
    });

    return updatedVoucher;
  }

  /**
   * 反审核（撤销审核）
   */
  async unapprove(companyId: string, id: string) {
    const voucher = await this.findOne(companyId, id);

    if (voucher.status !== 'APPROVED') {
      throw new BadRequestException('只有已审核的凭证可以反审核');
    }

    const updatedVoucher = await this.prisma.voucher.update({
      where: { id },
      data: {
        status: 'DRAFT',
        approvedById: null,
        approvedAt: null,
      },
    });

    return updatedVoucher;
  }
}
