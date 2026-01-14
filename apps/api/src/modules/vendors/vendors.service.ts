import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { QueryVendorDto } from './dto/query-vendor.dto';
import { Vendor, Prisma } from '@prisma/client';
import { PaginatedResult } from '@/common/dto';

@Injectable()
export class VendorsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new vendor
   */
  async create(companyId: string, dto: CreateVendorDto): Promise<Vendor> {
    // Check if vendor code already exists
    const existing = await this.prisma.vendor.findFirst({
      where: {
        companyId,
        code: dto.code,
      },
    });

    if (existing) {
      throw new ConflictException(`供应商编码 ${dto.code} 已存在`);
    }

    return this.prisma.vendor.create({
      data: {
        companyId,
        code: dto.code,
        name: dto.name,
        shortName: dto.shortName,
        contact: dto.contact,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        taxNumber: dto.taxNumber,
        bankName: dto.bankName,
        bankAccount: dto.bankAccount,
        paymentTerms: dto.paymentTerms,
        notes: dto.remark,
        isActive: true,
      },
    });
  }

  /**
   * Find all vendors with optional filtering and pagination
   */
  async findAll(
    companyId: string,
    query: QueryVendorDto,
  ): Promise<PaginatedResult<Vendor>> {
    const where: Prisma.VendorWhereInput = {
      companyId,
    };

    if (query.keyword) {
      where.OR = [
        { code: { contains: query.keyword } },
        { name: { contains: query.keyword } },
        { shortName: { contains: query.keyword } },
      ];
    }

    if (query.code) {
      where.code = { contains: query.code };
    }

    if (query.name) {
      where.name = { contains: query.name };
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    const [data, total] = await Promise.all([
      this.prisma.vendor.findMany({
        where,
        orderBy: { code: 'asc' },
        skip: query.skip,
        take: query.take,
      }),
      this.prisma.vendor.count({ where }),
    ]);

    return new PaginatedResult(data, total, query.page, query.limit);
  }

  /**
   * Find a single vendor by ID
   */
  async findOne(companyId: string, id: string): Promise<Vendor> {
    const vendor = await this.prisma.vendor.findFirst({
      where: {
        id,
        companyId,
      },
    });

    if (!vendor) {
      throw new NotFoundException('供应商不存在');
    }

    return vendor;
  }

  /**
   * Find vendor by code
   */
  async findByCode(companyId: string, code: string): Promise<Vendor | null> {
    return this.prisma.vendor.findFirst({
      where: {
        companyId,
        code,
      },
    });
  }

  /**
   * Update a vendor
   */
  async update(
    companyId: string,
    id: string,
    dto: UpdateVendorDto,
  ): Promise<Vendor> {
    await this.findOne(companyId, id);

    return this.prisma.vendor.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * Delete a vendor
   */
  async remove(companyId: string, id: string): Promise<void> {
    await this.findOne(companyId, id);

    // Check if vendor has been used in voucher entries
    const hasEntries = await this.prisma.voucherEntry.findFirst({
      where: { vendorId: id },
    });

    if (hasEntries) {
      throw new BadRequestException('该供应商已被使用，不能删除');
    }

    await this.prisma.vendor.delete({
      where: { id },
    });
  }

  /**
   * Get vendor statistics
   */
  async getStatistics(companyId: string) {
    const [total, active, inactive] = await Promise.all([
      this.prisma.vendor.count({ where: { companyId } }),
      this.prisma.vendor.count({ where: { companyId, isActive: true } }),
      this.prisma.vendor.count({ where: { companyId, isActive: false } }),
    ]);

    return {
      total,
      active,
      inactive,
    };
  }
}
