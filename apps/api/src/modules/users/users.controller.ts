import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser, CurrentUserPayload } from '@/common/decorators';
import { JwtAuthGuard, RolesGuard } from '@/common/guards';
import { Roles, Role } from '@/common/decorators';
import { PaginationDto } from '@/common/dto';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: '获取当前用户信息' })
  @ApiOkResponse({ description: '当前用户信息' })
  async getProfile(@CurrentUser() user: CurrentUserPayload) {
    return this.usersService.getProfile(user.id);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '获取用户列表' })
  @ApiOkResponse({ description: '用户列表（分页）' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: '页码' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: '每页数量' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() pagination: PaginationDto,
  ) {
    return this.usersService.findAll(user.tenantId, pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取指定用户信息' })
  @ApiOkResponse({ description: '用户详情' })
  @ApiParam({ name: 'id', description: '用户ID' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.usersService.findById(id, user.tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新用户信息' })
  @ApiOkResponse({ description: '更新后的用户信息' })
  @ApiParam({ name: 'id', description: '用户ID' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.usersService.update(id, user.tenantId, user.id, user.role, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '删除用户' })
  @ApiOkResponse({ description: '删除成功消息' })
  @ApiParam({ name: 'id', description: '用户ID' })
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.usersService.delete(id, user.tenantId, user.id);
  }
}
