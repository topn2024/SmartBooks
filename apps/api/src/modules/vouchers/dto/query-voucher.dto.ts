import { IsString, IsOptional, IsDateString, IsEnum, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '@/common/dto';
import { VoucherType } from './create-voucher.dto';

export enum VoucherStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  POSTED = 'POSTED',
  VOIDED = 'VOIDED',
  REJECTED = 'REJECTED',
}

export class QueryVoucherDto extends PaginationDto {
  @ApiPropertyOptional({ description: '会计期间ID' })
  @IsOptional()
  @IsString()
  periodId?: string;

  @ApiPropertyOptional({ description: '凭证类型', enum: VoucherType })
  @IsOptional()
  @IsEnum(VoucherType)
  voucherType?: VoucherType;

  @ApiPropertyOptional({ description: '凭证状态', enum: VoucherStatus })
  @IsOptional()
  @IsEnum(VoucherStatus)
  status?: VoucherStatus;

  @ApiPropertyOptional({ description: '凭证状态列表（多选）', enum: VoucherStatus, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(VoucherStatus, { each: true })
  @Type(() => String)
  statuses?: VoucherStatus[];

  @ApiPropertyOptional({ description: '凭证号' })
  @IsOptional()
  @IsString()
  voucherNumber?: string;

  @ApiPropertyOptional({ description: '开始日期', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期', example: '2024-01-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: '科目ID' })
  @IsOptional()
  @IsString()
  accountId?: string;

  @ApiPropertyOptional({ description: '创建人ID' })
  @IsOptional()
  @IsString()
  createdById?: string;

  @ApiPropertyOptional({ description: '摘要关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
