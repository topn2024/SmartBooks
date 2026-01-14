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
import { CustomersService } from './customers.service';
import { CreateCustomerDto, UpdateCustomerDto, QueryCustomerDto } from './dto';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';

@ApiTags('customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @ApiOperation({ summary: '创建客户' })
  @ApiResponse({ status: 201, description: '客户创建成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 409, description: '客户编码已存在' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateCustomerDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.customersService.create(user.companyId, dto);
  }

  @Get()
  @ApiOperation({ summary: '查询客户列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryCustomerDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.customersService.findAll(user.companyId, query);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取客户统计信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStatistics(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.customersService.getStatistics(user.companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单个客户详情' })
  @ApiParam({ name: 'id', description: '客户ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.customersService.findOne(user.companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新客户信息' })
  @ApiParam({ name: 'id', description: '客户ID' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.customersService.update(user.companyId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除客户' })
  @ApiParam({ name: 'id', description: '客户ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @ApiResponse({ status: 400, description: '客户已被使用，不能删除' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.customersService.remove(user.companyId, id);
  }
}
