import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto, UpdateCompanyDto } from './dto';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';
import { PaginationDto } from '@/common/dto';

@ApiTags('companies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @ApiOperation({ summary: '创建公司' })
  @ApiResponse({ status: 201, description: '公司创建成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateCompanyDto,
  ) {
    return this.companiesService.create(user.tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取公司列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: PaginationDto,
  ) {
    return this.companiesService.findAll(user.tenantId, query);
  }

  @Get('current')
  @ApiOperation({ summary: '获取当前公司信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '未选择公司' })
  async getCurrentCompany(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      return null;
    }
    return this.companiesService.getCurrentCompany(user.tenantId, user.companyId);
  }

  @Patch('current')
  @ApiOperation({ summary: '更新当前公司信息' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '公司不存在' })
  async updateCurrentCompany(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateCompanyDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.companiesService.update(user.tenantId, user.companyId, dto);
  }

  @Get('current/statistics')
  @ApiOperation({ summary: '获取当前公司统计信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStatistics(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.companiesService.getStatistics(user.companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取公司详情' })
  @ApiParam({ name: 'id', description: '公司ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '公司不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.companiesService.findOne(user.tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新公司信息' })
  @ApiParam({ name: 'id', description: '公司ID' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '公司不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(user.tenantId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除公司' })
  @ApiParam({ name: 'id', description: '公司ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @ApiResponse({ status: 400, description: '公司已有数据，不能删除' })
  @ApiResponse({ status: 404, description: '公司不存在' })
  async remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.companiesService.remove(user.tenantId, id);
  }

  @Post(':id/switch')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '切换当前公司' })
  @ApiParam({ name: 'id', description: '公司ID' })
  @ApiResponse({ status: 200, description: '切换成功' })
  @ApiResponse({ status: 404, description: '公司不存在' })
  @ApiResponse({ status: 403, description: '公司已停用' })
  async switchCompany(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.companiesService.switchCompany(user.tenantId, user.id, id);
  }
}
