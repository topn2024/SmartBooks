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
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { QueryAccountDto } from './dto/query-account.dto';
import { JwtAuthGuard } from '@/common/guards';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';

@ApiTags('accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  @ApiOperation({ summary: '创建会计科目' })
  @ApiResponse({ status: 201, description: '科目创建成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 409, description: '科目代码已存在' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateAccountDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.create(user.companyId, dto);
  }

  @Get()
  @ApiOperation({ summary: '查询会计科目列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryAccountDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.findAll(user.companyId, query);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取科目统计信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStatistics(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.getStatistics(user.companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单个会计科目详情' })
  @ApiParam({ name: 'id', description: '科目ID' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '科目不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.findOne(user.companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新会计科目' })
  @ApiParam({ name: 'id', description: '科目ID' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 404, description: '科目不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.update(user.companyId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除会计科目' })
  @ApiParam({ name: 'id', description: '科目ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @ApiResponse({ status: 400, description: '科目已被使用或为系统科目' })
  @ApiResponse({ status: 404, description: '科目不存在' })
  async remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.remove(user.companyId, id);
  }

  @Post('initialize')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '初始化标准会计科目' })
  @ApiResponse({ status: 200, description: '初始化成功' })
  @ApiResponse({ status: 400, description: '公司已存在科目' })
  async initialize(@CurrentUser() user: CurrentUserPayload) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.accountsService.initializeStandardAccounts(user.companyId);
  }
}
