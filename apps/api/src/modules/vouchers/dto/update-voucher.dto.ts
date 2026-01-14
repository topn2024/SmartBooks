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
import { ApiPropertyOptional } from '@nestjs/swagger';
import { VoucherType, CreateVoucherEntryDto } from './create-voucher.dto';

export class UpdateVoucherEntryDto extends CreateVoucherEntryDto {
  @ApiPropertyOptional({ description: '分录ID（更新时需要）' })
  @IsOptional()
  @IsString()
  id?: string;
}

export class UpdateVoucherDto {
  @ApiPropertyOptional({ description: '会计期间ID' })
  @IsOptional()
  @IsString()
  periodId?: string;

  @ApiPropertyOptional({ description: '凭证类型', enum: VoucherType })
  @IsOptional()
  @IsEnum(VoucherType)
  voucherType?: VoucherType;

  @ApiPropertyOptional({ description: '凭证日期', example: '2024-01-15' })
  @IsOptional()
  @IsDateString()
  voucherDate?: string;

  @ApiPropertyOptional({ description: '凭证摘要' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: '附件数量' })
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

  @ApiPropertyOptional({ description: '凭证分录', type: [UpdateVoucherEntryDto] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: '凭证至少需要一条分录' })
  @ValidateNested({ each: true })
  @Type(() => UpdateVoucherEntryDto)
  entries?: UpdateVoucherEntryDto[];
}
