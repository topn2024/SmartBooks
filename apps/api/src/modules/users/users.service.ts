import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { PaginationDto, PaginatedResult } from '@/common/dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

// Type for user without password
export type UserWithoutPassword = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Exclude password from user object
   */
  private excludePassword<T extends User>(user: T): Omit<T, 'password'> {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Find all users with pagination (within same tenant)
   */
  async findAll(
    tenantId: string,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<UserWithoutPassword>> {
    const where = { tenantId };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
        include: {
          tenant: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    const usersWithoutPassword = users.map((user) => this.excludePassword(user));

    return new PaginatedResult(usersWithoutPassword, total, pagination.page, pagination.limit);
  }

  /**
   * Find user by ID
   */
  async findById(id: string, tenantId: string): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId },
      include: {
        tenant: {
          select: { id: true, name: true },
        },
        companies: {
          include: {
            company: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return this.excludePassword(user);
  }

  /**
   * Get current user profile
   */
  async getProfile(userId: string): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: {
          select: { id: true, name: true },
        },
        companies: {
          include: {
            company: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return this.excludePassword(user);
  }

  /**
   * Update user
   */
  async update(
    id: string,
    tenantId: string,
    currentUserId: string,
    currentUserRole: string,
    dto: UpdateUserDto,
  ): Promise<UserWithoutPassword> {
    // Find the user to update
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // Check permissions: Only admin can update other users, or user can update themselves
    const isAdmin = currentUserRole === 'ADMIN';
    const isSelf = currentUserId === id;

    if (!isAdmin && !isSelf) {
      throw new ForbiddenException('无权限修改其他用户信息');
    }

    // Non-admins cannot change role or status
    if (!isAdmin && (dto.role || dto.status)) {
      throw new ForbiddenException('无权限修改角色或状态');
    }

    // Check email uniqueness if changing email
    if (dto.email && dto.email !== user.email) {
      const existingUser = await this.prisma.user.findFirst({
        where: { email: dto.email },
      });
      if (existingUser) {
        throw new ConflictException('该邮箱已被使用');
      }
    }

    // Hash password if provided
    const updateData: any = { ...dto };
    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, 10);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        tenant: {
          select: { id: true, name: true },
        },
      },
    });

    return this.excludePassword(updatedUser);
  }

  /**
   * Delete user (soft delete by changing status)
   */
  async delete(
    id: string,
    tenantId: string,
    currentUserId: string,
  ): Promise<{ message: string }> {
    // Find the user to delete
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // Cannot delete yourself
    if (currentUserId === id) {
      throw new ForbiddenException('不能删除自己的账号');
    }

    // Soft delete by setting status to INACTIVE
    await this.prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });

    return { message: '用户已删除' };
  }
}
