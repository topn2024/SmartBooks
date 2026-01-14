import { IsOptional, IsString, IsEmail, MinLength, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: '用户名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '邮箱地址' })
  @IsOptional()
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email?: string;

  @ApiPropertyOptional({ description: '手机号码' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: '头像URL' })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({
    description: '用户角色',
    enum: ['ADMIN', 'ACCOUNTANT', 'USER', 'VIEWER'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['ADMIN', 'ACCOUNTANT', 'USER', 'VIEWER'], { message: '无效的角色' })
  role?: string;

  @ApiPropertyOptional({
    description: '用户状态',
    enum: ['ACTIVE', 'INACTIVE', 'PENDING'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['ACTIVE', 'INACTIVE', 'PENDING'], { message: '无效的状态' })
  status?: string;

  @ApiPropertyOptional({ description: '新密码', minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: '密码至少6个字符' })
  password?: string;
}
