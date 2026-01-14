import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateCompanyDto {
  @ApiPropertyOptional({ description: '公司名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ description: '统一社会信用代码' })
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

  @ApiPropertyOptional({ description: '会计年度起始月份' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  fiscalYearStart?: number;

  @ApiPropertyOptional({ description: '币种' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({ description: '状态', enum: ['ACTIVE', 'ARCHIVED'] })
  @IsOptional()
  @IsString()
  status?: 'ACTIVE' | 'ARCHIVED';
}
