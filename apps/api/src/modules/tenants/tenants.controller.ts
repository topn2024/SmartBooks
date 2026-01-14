import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { TenantsService, UpdateTenantDto } from './tenants.service';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';

@ApiTags('tenants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('current')
  @ApiOperation({ summary: '获取当前租户信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '租户不存在' })
  async getCurrentTenant(@CurrentUser() user: CurrentUserPayload) {
    return this.tenantsService.findOne(user.tenantId);
  }

  @Patch('current')
  @ApiOperation({ summary: '更新当前租户信息' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '租户不存在' })
  async updateCurrentTenant(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateTenantDto,
  ) {
    return this.tenantsService.update(user.tenantId, dto);
  }

  @Get('current/statistics')
  @ApiOperation({ summary: '获取当前租户统计信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStatistics(@CurrentUser() user: CurrentUserPayload) {
    return this.tenantsService.getStatistics(user.tenantId);
  }
}
