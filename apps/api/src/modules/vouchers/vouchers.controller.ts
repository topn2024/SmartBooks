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
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { VouchersService } from './vouchers.service';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { QueryVoucherDto } from './dto/query-voucher.dto';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';
import { JwtAuthGuard } from '@/common/guards';

@ApiTags('vouchers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('vouchers')
export class VouchersController {
  constructor(private readonly vouchersService: VouchersService) {}

  @Post()
  @ApiOperation({ summary: '创建凭证' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateVoucherDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.create(user.companyId, user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: '查询凭证列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryVoucherDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.findAll(user.companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取凭证详情' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.findOne(user.companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新凭证' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateVoucherDto,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.update(user.companyId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '删除凭证' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  async remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.remove(user.companyId, id);
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '提交审核' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  async submit(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.submit(user.companyId, id);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '审核通过' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  async approve(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.approve(user.companyId, id, user.id);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '驳回凭证' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: '驳回原因',
        },
      },
    },
    required: false,
  })
  async reject(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.reject(user.companyId, id, user.id, reason);
  }

  @Post(':id/void')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '作废凭证' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: '作废原因',
        },
      },
    },
    required: false,
  })
  async void(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.void(user.companyId, id, user.id, reason);
  }

  @Post(':id/unapprove')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '反审核（撤销审核）' })
  @ApiParam({ name: 'id', description: '凭证ID' })
  async unapprove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    if (!user.companyId) {
      throw new Error('请先选择公司');
    }
    return this.vouchersService.unapprove(user.companyId, id);
  }
}
