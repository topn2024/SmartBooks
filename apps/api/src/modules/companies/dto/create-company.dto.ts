import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  Max,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum FiscalYearStart {
  JANUARY = 1,
  APRIL = 4,
  JULY = 7,
  OCTOBER = 10,
}

export class CreateCompanyDto {
  @ApiProperty({ description: '公司名称', example: '示例科技有限公司' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ description: '统一社会信用代码', example: '91110000MA00ABCD12' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  taxNumber?: string;

  @ApiPropertyOptional({ description: '公司地址' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: '电子邮箱' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  email?: string;

  @ApiPropertyOptional({ description: '法定代表人' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  legalRepresentative?: string;

  @ApiPropertyOptional({ description: '注册资本' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  registeredCapital?: string;

  @ApiPropertyOptional({ description: '会计年度起始月份', enum: FiscalYearStart, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  fiscalYearStart?: number = 1;

  @ApiPropertyOptional({ description: '币种', default: 'CNY' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string = 'CNY';
}
