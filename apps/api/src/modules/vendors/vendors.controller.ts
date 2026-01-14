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
import { VendorsService } from './vendors.service';
import { CreateVendorDto, UpdateVendorDto, QueryVendorDto } from './dto';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';

@ApiTags('vendors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post()
  @ApiOperation({ summary: '创建供应商' })
  @ApiResponse({ status: 201, description: '供应商创建成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 409, description: '供应商编码已存在' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateVendorDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vendorsService.create(user.companyId, dto);
  }

  @Get()
  @ApiOperation({ summary: '查询供应商列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryVendorDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vendorsService.findAll(user.companyId, query);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取供应商统计信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStatistics(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vendorsService.getStatistics(user.companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单个供应商详情' })
  @ApiParam({ name: 'id', description: '供应商ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '供应商不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vendorsService.findOne(user.companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新供应商信息' })
  @ApiParam({ name: 'id', description: '供应商ID' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '供应商不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateVendorDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vendorsService.update(user.companyId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除供应商' })
  @ApiParam({ name: 'id', description: '供应商ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @ApiResponse({ status: 400, description: '供应商已被使用，不能删除' })
  @ApiResponse({ status: 404, description: '供应商不存在' })
  async remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vendorsService.remove(user.companyId, id);
  }
}
