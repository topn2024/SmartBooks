import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '@/core/prisma/prisma.service';
import { RedisService } from '@/core/redis/redis.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisService: RedisService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { email },
      include: {
        tenant: true,
        companies: {
          include: { company: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('账号已被禁用');
    }

    return user;
  }

  async register(dto: RegisterDto) {
    // 检查邮箱是否已存在
    const existingUser = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('该邮箱已注册');
    }

    // 创建租户
    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.companyName || `${dto.name}的企业`,
        slug: `tenant-${Date.now()}`,
        schema: `tenant_${Date.now()}`,
      },
    });

    // 创建用户
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: dto.email,
        password: hashedPassword,
        name: dto.name,
        role: 'ADMIN',
      },
    });

    // 创建默认公司
    const company = await this.prisma.company.create({
      data: {
        tenantId: tenant.id,
        name: dto.companyName || `${dto.name}的企业`,
      },
    });

    // 关联用户和公司
    await this.prisma.companyUser.create({
      data: {
        companyId: company.id,
        userId: user.id,
        role: 'OWNER',
      },
    });

    // 更新用户当前公司
    await this.prisma.user.update({
      where: { id: user.id },
      data: { currentCompanyId: company.id },
    });

    return this.generateTokens(user.id, user.email, tenant.id, user.role, company.id);
  }

  async login(dto: LoginDto) {
    const user = await this.validateUser(dto.email, dto.password);

    // 更新最后登录时间
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const companyId = user.currentCompanyId || user.companies[0]?.companyId;

    return this.generateTokens(user.id, user.email, user.tenantId, user.role, companyId);
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('jwt.secret'),
      });

      // 检查刷新令牌是否在黑名单中
      const isBlacklisted = await this.redisService.exists(`blacklist:${refreshToken}`);
      if (isBlacklisted) {
        throw new UnauthorizedException('令牌已失效');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException('用户不存在或已被禁用');
      }

      return this.generateTokens(
        user.id,
        user.email,
        user.tenantId,
        user.role,
        user.currentCompanyId || undefined,
      );
    } catch (error) {
      throw new UnauthorizedException('无效的刷新令牌');
    }
  }

  async logout(refreshToken: string) {
    // 将刷新令牌加入黑名单
    const ttl = 30 * 24 * 60 * 60; // 30 days
    await this.redisService.set(`blacklist:${refreshToken}`, '1', ttl);
    return { message: '退出成功' };
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('原密码错误');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { message: '密码修改成功' };
  }

  private generateTokens(
    userId: string,
    email: string,
    tenantId: string,
    role: string,
    companyId?: string,
  ) {
    const payload = {
      sub: userId,
      email,
      tenantId,
      role,
      companyId,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('jwt.refreshExpiresIn'),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: userId,
        email,
        tenantId,
        role,
        companyId,
      },
    };
  }
}
