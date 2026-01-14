import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { QueryAccountDto } from './dto/query-account.dto';
import { STANDARD_ACCOUNTS, StandardAccount } from './data/standard-accounts';
import { Account, Prisma } from '@prisma/client';
import { PaginatedResult } from '@/common/dto';

export interface AccountWithChildren extends Account {
  children?: AccountWithChildren[];
}

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new account
   */
  async create(companyId: string, dto: CreateAccountDto): Promise<Account> {
    // Check if account code already exists in this company
    const existing = await this.prisma.account.findUnique({
      where: {
        companyId_code: {
          companyId,
          code: dto.code,
        },
      },
    });

    if (existing) {
      throw new ConflictException(`科目代码 ${dto.code} 已存在`);
    }

    // If parentId is provided, validate it exists and belongs to the same company
    if (dto.parentId) {
      const parent = await this.prisma.account.findFirst({
        where: {
          id: dto.parentId,
          companyId,
        },
      });

      if (!parent) {
        throw new BadRequestException('父级科目不存在');
      }

      // Auto-calculate level based on parent
      dto.level = parent.level + 1;

      // Validate that child code starts with parent code
      if (!dto.code.startsWith(parent.code)) {
        throw new BadRequestException(
          `子科目代码必须以父科目代码 ${parent.code} 开头`,
        );
      }
    }

    return this.prisma.account.create({
      data: {
        companyId,
        code: dto.code,
        name: dto.name,
        type: dto.type,
        category: dto.category,
        parentId: dto.parentId,
        level: dto.level || 1,
        balanceDirection: dto.balanceDirection,
        initialBalance: dto.initialBalance || 0,
        isActive: dto.isActive ?? true,
        enableCustomer: dto.enableCustomer ?? false,
        enableVendor: dto.enableVendor ?? false,
        enableDepartment: dto.enableDepartment ?? false,
        enableProject: dto.enableProject ?? false,
        enableEmployee: dto.enableEmployee ?? false,
        description: dto.description,
      },
    });
  }

  /**
   * Find all accounts with optional filtering and pagination
   */
  async findAll(
    companyId: string,
    query: QueryAccountDto,
  ): Promise<PaginatedResult<Account> | AccountWithChildren[]> {
    const where: Prisma.AccountWhereInput = {
      companyId,
    };

    // Apply filters
    if (query.code) {
      where.code = { contains: query.code };
    }

    if (query.name) {
      where.name = { contains: query.name };
    }

    if (query.type) {
      where.type = query.type;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.topLevelOnly) {
      where.parentId = null;
    }

    if (query.parentId) {
      where.parentId = query.parentId;
    }

    if (query.keyword) {
      where.OR = [
        { code: { contains: query.keyword } },
        { name: { contains: query.keyword } },
      ];
    }

    // If tree structure is requested, return hierarchical data
    if (query.tree) {
      const accounts = await this.prisma.account.findMany({
        where: {
          companyId,
          isActive: query.isActive,
          type: query.type,
          category: query.category,
        },
        orderBy: { code: 'asc' },
      });

      return this.buildTree(accounts);
    }

    // Standard paginated response
    const [data, total] = await Promise.all([
      this.prisma.account.findMany({
        where,
        orderBy: { code: 'asc' },
        skip: query.skip,
        take: query.take,
        include: {
          parent: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.account.count({ where }),
    ]);

    return new PaginatedResult(data, total, query.page, query.limit);
  }

  /**
   * Find a single account by ID
   */
  async findOne(companyId: string, id: string): Promise<Account> {
    const account = await this.prisma.account.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        parent: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        children: {
          orderBy: { code: 'asc' },
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
    });

    if (!account) {
      throw new NotFoundException('科目不存在');
    }

    return account;
  }

  /**
   * Find account by code
   */
  async findByCode(companyId: string, code: string): Promise<Account | null> {
    return this.prisma.account.findUnique({
      where: {
        companyId_code: {
          companyId,
          code,
        },
      },
    });
  }

  /**
   * Update an account
   */
  async update(
    companyId: string,
    id: string,
    dto: UpdateAccountDto,
  ): Promise<Account> {
    const account = await this.findOne(companyId, id);

    // System accounts cannot modify certain fields
    if (account.isSystem) {
      const restrictedFields = ['name', 'balanceDirection'];
      const hasRestrictedChanges = restrictedFields.some(
        (field) => dto[field as keyof UpdateAccountDto] !== undefined,
      );

      if (hasRestrictedChanges) {
        throw new BadRequestException('系统预设科目的基本信息不能修改');
      }
    }

    // Check if account has been used in voucher entries
    const hasEntries = await this.prisma.voucherEntry.findFirst({
      where: { accountId: id },
    });

    if (hasEntries && dto.isActive === false) {
      throw new BadRequestException('已使用的科目不能禁用');
    }

    return this.prisma.account.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * Delete an account
   */
  async remove(companyId: string, id: string): Promise<void> {
    const account = await this.findOne(companyId, id);

    // System accounts cannot be deleted
    if (account.isSystem) {
      throw new BadRequestException('系统预设科目不能删除');
    }

    // Check if account has children
    const hasChildren = await this.prisma.account.findFirst({
      where: { parentId: id },
    });

    if (hasChildren) {
      throw new BadRequestException('该科目下存在子科目，不能删除');
    }

    // Check if account has been used in voucher entries
    const hasEntries = await this.prisma.voucherEntry.findFirst({
      where: { accountId: id },
    });

    if (hasEntries) {
      throw new BadRequestException('该科目已被使用，不能删除');
    }

    await this.prisma.account.delete({
      where: { id },
    });
  }

  /**
   * Initialize standard accounts for a company
   */
  async initializeStandardAccounts(companyId: string): Promise<{ count: number }> {
    // Check if company already has accounts
    const existingCount = await this.prisma.account.count({
      where: { companyId },
    });

    if (existingCount > 0) {
      throw new BadRequestException('该公司已存在会计科目，不能重复初始化');
    }

    // First pass: create all accounts without parent references
    const accountMap = new Map<string, string>(); // code -> id

    // Create accounts level by level to ensure parents exist before children
    const accountsByLevel = this.groupAccountsByLevel(STANDARD_ACCOUNTS);

    for (const level of [1, 2, 3, 4, 5]) {
      const levelAccounts = accountsByLevel.get(level) || [];

      for (const stdAccount of levelAccounts) {
        const parentId = stdAccount.parentCode
          ? accountMap.get(stdAccount.parentCode)
          : null;

        const account = await this.prisma.account.create({
          data: {
            companyId,
            code: stdAccount.code,
            name: stdAccount.name,
            type: stdAccount.type,
            category: stdAccount.category,
            balanceDirection: stdAccount.balanceDirection,
            level: stdAccount.level,
            parentId,
            isSystem: true,
            isActive: true,
            enableCustomer: stdAccount.enableCustomer ?? false,
            enableVendor: stdAccount.enableVendor ?? false,
            enableDepartment: stdAccount.enableDepartment ?? false,
            enableProject: stdAccount.enableProject ?? false,
            enableEmployee: stdAccount.enableEmployee ?? false,
            description: stdAccount.description,
          },
        });

        accountMap.set(stdAccount.code, account.id);
      }
    }

    return { count: accountMap.size };
  }

  /**
   * Group standard accounts by level
   */
  private groupAccountsByLevel(
    accounts: StandardAccount[],
  ): Map<number, StandardAccount[]> {
    const map = new Map<number, StandardAccount[]>();

    for (const account of accounts) {
      const level = account.level;
      if (!map.has(level)) {
        map.set(level, []);
      }
      map.get(level)!.push(account);
    }

    return map;
  }

  /**
   * Build tree structure from flat account list
   */
  private buildTree(accounts: Account[]): AccountWithChildren[] {
    const accountMap = new Map<string, AccountWithChildren>();
    const roots: AccountWithChildren[] = [];

    // First pass: create map of all accounts
    for (const account of accounts) {
      accountMap.set(account.id, { ...account, children: [] });
    }

    // Second pass: build tree structure
    for (const account of accounts) {
      const node = accountMap.get(account.id)!;

      if (account.parentId && accountMap.has(account.parentId)) {
        const parent = accountMap.get(account.parentId)!;
        parent.children = parent.children || [];
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }

    // Sort children by code
    const sortChildren = (nodes: AccountWithChildren[]) => {
      nodes.sort((a, b) => a.code.localeCompare(b.code));
      for (const node of nodes) {
        if (node.children && node.children.length > 0) {
          sortChildren(node.children);
        }
      }
    };

    sortChildren(roots);

    return roots;
  }

  /**
   * Get account statistics for a company
   */
  async getStatistics(companyId: string) {
    const [total, byType, active, inactive] = await Promise.all([
      this.prisma.account.count({ where: { companyId } }),
      this.prisma.account.groupBy({
        by: ['type'],
        where: { companyId },
        _count: true,
      }),
      this.prisma.account.count({ where: { companyId, isActive: true } }),
      this.prisma.account.count({ where: { companyId, isActive: false } }),
    ]);

    return {
      total,
      active,
      inactive,
      byType: byType.reduce(
        (acc, item) => {
          acc[item.type] = item._count;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }
}
