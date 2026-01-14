import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { Tenant } from '@prisma/client';

export interface UpdateTenantDto {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get current tenant by ID
   */
  async findOne(tenantId: string): Promise<Tenant> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException('租户不存在');
    }

    return tenant;
  }

  /**
   * Update current tenant
   */
  async update(tenantId: string, dto: UpdateTenantDto): Promise<Tenant> {
    await this.findOne(tenantId);

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: dto,
    });
  }

  /**
   * Get tenant statistics
   */
  async getStatistics(tenantId: string) {
    const [userCount, companyCount] = await Promise.all([
      this.prisma.user.count({ where: { tenantId } }),
      this.prisma.company.count({ where: { tenantId } }),
    ]);

    return {
      userCount,
      companyCount,
    };
  }
}
