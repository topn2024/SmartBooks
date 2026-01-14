import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { QueryCustomerDto } from './dto/query-customer.dto';
import { Customer, Prisma } from '@prisma/client';
import { PaginatedResult } from '@/common/dto';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new customer
   */
  async create(companyId: string, dto: CreateCustomerDto): Promise<Customer> {
    // Check if customer code already exists
    const existing = await this.prisma.customer.findFirst({
      where: {
        companyId,
        code: dto.code,
      },
    });

    if (existing) {
      throw new ConflictException(`客户编码 ${dto.code} 已存在`);
    }

    return this.prisma.customer.create({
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
        creditLimit: dto.creditLimit,
        notes: dto.remark,
        isActive: true,
      },
    });
  }

  /**
   * Find all customers with optional filtering and pagination
   */
  async findAll(
    companyId: string,
    query: QueryCustomerDto,
  ): Promise<PaginatedResult<Customer>> {
    const where: Prisma.CustomerWhereInput = {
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
      this.prisma.customer.findMany({
        where,
        orderBy: { code: 'asc' },
        skip: query.skip,
        take: query.take,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return new PaginatedResult(data, total, query.page, query.limit);
  }

  /**
   * Find a single customer by ID
   */
  async findOne(companyId: string, id: string): Promise<Customer> {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id,
        companyId,
      },
    });

    if (!customer) {
      throw new NotFoundException('客户不存在');
    }

    return customer;
  }

  /**
   * Find customer by code
   */
  async findByCode(companyId: string, code: string): Promise<Customer | null> {
    return this.prisma.customer.findFirst({
      where: {
        companyId,
        code,
      },
    });
  }

  /**
   * Update a customer
   */
  async update(
    companyId: string,
    id: string,
    dto: UpdateCustomerDto,
  ): Promise<Customer> {
    await this.findOne(companyId, id);

    return this.prisma.customer.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * Delete a customer
   */
  async remove(companyId: string, id: string): Promise<void> {
    await this.findOne(companyId, id);

    // Check if customer has been used in voucher entries
    const hasEntries = await this.prisma.voucherEntry.findFirst({
      where: { customerId: id },
    });

    if (hasEntries) {
      throw new BadRequestException('该客户已被使用，不能删除');
    }

    await this.prisma.customer.delete({
      where: { id },
    });
  }

  /**
   * Get customer statistics
   */
  async getStatistics(companyId: string) {
    const [total, active, inactive] = await Promise.all([
      this.prisma.customer.count({ where: { companyId } }),
      this.prisma.customer.count({ where: { companyId, isActive: true } }),
      this.prisma.customer.count({ where: { companyId, isActive: false } }),
    ]);

    return {
      total,
      active,
      inactive,
    };
  }
}
