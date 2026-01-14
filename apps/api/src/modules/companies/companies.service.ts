import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company } from '@prisma/client';
import { PaginatedResult, PaginationDto } from '@/common/dto';

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new company
   */
  async create(tenantId: string, dto: CreateCompanyDto): Promise<Company> {
    return this.prisma.company.create({
      data: {
        tenantId,
        name: dto.name,
        taxNumber: dto.taxNumber,
        address: dto.address,
        phone: dto.phone,
        email: dto.email,
        legalPerson: dto.legalRepresentative,
        fiscalYearStart: dto.fiscalYearStart || 1,
        baseCurrency: dto.currency || 'CNY',
        status: 'ACTIVE',
      },
    });
  }

  /**
   * Find all companies for a tenant
   */
  async findAll(
    tenantId: string,
    query: PaginationDto,
  ): Promise<PaginatedResult<Company>> {
    const where = { tenantId };

    const [data, total] = await Promise.all([
      this.prisma.company.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.take,
      }),
      this.prisma.company.count({ where }),
    ]);

    return new PaginatedResult(data, total, query.page, query.limit);
  }

  /**
   * Find a single company by ID
   */
  async findOne(tenantId: string, id: string): Promise<Company> {
    const company = await this.prisma.company.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!company) {
      throw new NotFoundException('公司不存在');
    }

    return company;
  }

  /**
   * Update a company
   */
  async update(
    tenantId: string,
    id: string,
    dto: UpdateCompanyDto,
  ): Promise<Company> {
    await this.findOne(tenantId, id);

    return this.prisma.company.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * Delete a company (soft delete by setting isActive to false)
   */
  async remove(tenantId: string, id: string): Promise<void> {
    const company = await this.findOne(tenantId, id);

    // Check if company has any vouchers
    const hasVouchers = await this.prisma.voucher.findFirst({
      where: { companyId: id },
    });

    if (hasVouchers) {
      throw new BadRequestException('该公司已有凭证数据，不能删除');
    }

    await this.prisma.company.delete({
      where: { id },
    });
  }

  /**
   * Switch current company for a user
   */
  async switchCompany(
    tenantId: string,
    userId: string,
    companyId: string,
  ): Promise<Company> {
    // Validate company exists and belongs to tenant
    const company = await this.findOne(tenantId, companyId);

    if (company.status !== 'ACTIVE') {
      throw new ForbiddenException('该公司已停用');
    }

    // Update user's current company
    await this.prisma.user.update({
      where: { id: userId },
      data: { currentCompanyId: companyId },
    });

    return company;
  }

  /**
   * Get current company for a user
   */
  async getCurrentCompany(tenantId: string, companyId: string): Promise<Company | null> {
    if (!companyId) {
      return null;
    }

    return this.prisma.company.findFirst({
      where: {
        id: companyId,
        tenantId,
      },
    });
  }

  /**
   * Get company statistics
   */
  async getStatistics(companyId: string) {
    const [accountCount, voucherCount, periodCount] = await Promise.all([
      this.prisma.account.count({ where: { companyId } }),
      this.prisma.voucher.count({ where: { companyId } }),
      this.prisma.period.count({ where: { companyId } }),
    ]);

    return {
      accountCount,
      voucherCount,
      periodCount,
    };
  }
}
