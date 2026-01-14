import {
  Controller,
  Get,
  Post,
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
import { PeriodsService } from './periods.service';
import { CreatePeriodDto, QueryPeriodDto } from './dto';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';

@ApiTags('periods')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('periods')
export class PeriodsController {
  constructor(private readonly periodsService: PeriodsService) {}

  @Post()
  @ApiOperation({ summary: '创建会计期间' })
  @ApiResponse({ status: 201, description: '期间创建成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 409, description: '期间已存在' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreatePeriodDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.create(user.companyId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取会计期间列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryPeriodDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.findAll(user.companyId, query);
  }

  @Get('current')
  @ApiOperation({ summary: '获取当前会计期间' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getCurrentPeriod(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.getCurrentPeriod(user.companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取会计期间详情' })
  @ApiParam({ name: 'id', description: '期间ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '期间不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.findOne(user.companyId, id);
  }

  @Post(':id/close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '结账' })
  @ApiParam({ name: 'id', description: '期间ID' })
  @ApiResponse({ status: 200, description: '结账成功' })
  @ApiResponse({ status: 400, description: '结账失败' })
  @ApiResponse({ status: 404, description: '期间不存在' })
  async closePeriod(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.closePeriod(user.companyId, id);
  }

  @Post(':id/reopen')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '反结账' })
  @ApiParam({ name: 'id', description: '期间ID' })
  @ApiResponse({ status: 200, description: '反结账成功' })
  @ApiResponse({ status: 400, description: '反结账失败' })
  @ApiResponse({ status: 404, description: '期间不存在' })
  async reopenPeriod(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.reopenPeriod(user.companyId, id);
  }

  @Post('initialize/:year')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '初始化年度会计期间' })
  @ApiParam({ name: 'year', description: '年份' })
  @ApiResponse({ status: 200, description: '初始化成功' })
  async initializeYear(
    @CurrentUser() user: CurrentUserPayload,
    @Param('year') year: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.periodsService.initializeYear(user.companyId, parseInt(year, 10));
  }
}
