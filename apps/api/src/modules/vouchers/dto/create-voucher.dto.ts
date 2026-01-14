import {
  IsString,
  IsOptional,
  IsArray,
  IsDateString,
  IsEnum,
  ValidateNested,
  IsNumber,
  Min,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum VoucherType {
  RECEIPT = 'RECEIPT',
  PAYMENT = 'PAYMENT',
  TRANSFER = 'TRANSFER',
  GENERAL = 'GENERAL',
}

export class CreateVoucherEntryDto {
  @ApiProperty({ description: '科目ID' })
  @IsString()
  accountId: string;

  @ApiPropertyOptional({ description: '分录摘要' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiProperty({ description: '借方金额', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  debitAmount: number;

  @ApiProperty({ description: '贷方金额', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  creditAmount: number;

  @ApiPropertyOptional({ description: '外币币种' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ description: '汇率' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 6 })
  @Type(() => Number)
  exchangeRate?: number;

  @ApiPropertyOptional({ description: '原币金额' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  originalAmount?: number;

  @ApiPropertyOptional({ description: '客户ID' })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiPropertyOptional({ description: '供应商ID' })
  @IsOptional()
  @IsString()
  vendorId?: string;

  @ApiPropertyOptional({ description: '部门ID' })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({ description: '项目ID' })
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional({ description: '员工ID' })
  @IsOptional()
  @IsString()
  employeeId?: string;
}

export class CreateVoucherDto {
  @ApiProperty({ description: '会计期间ID' })
  @IsString()
  periodId: string;

  @ApiProperty({ description: '凭证类型', enum: VoucherType, default: VoucherType.GENERAL })
  @IsEnum(VoucherType)
  @IsOptional()
  voucherType: VoucherType = VoucherType.GENERAL;

  @ApiProperty({ description: '凭证日期', example: '2024-01-15' })
  @IsDateString()
  voucherDate: string;

  @ApiPropertyOptional({ description: '凭证摘要' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: '附件数量', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  attachmentCount?: number;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: '凭证分录', type: [CreateVoucherEntryDto] })
  @IsArray()
  @ArrayMinSize(1, { message: '凭证至少需要一条分录' })
  @ValidateNested({ each: true })
  @Type(() => CreateVoucherEntryDto)
  entries: CreateVoucherEntryDto[];
}
