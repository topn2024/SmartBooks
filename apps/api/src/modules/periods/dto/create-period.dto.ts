import {
  IsString,
  IsInt,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreatePeriodDto {
  @ApiProperty({ description: '年份', example: 2024 })
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiProperty({ description: '月份', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month: number;
}

export class QueryPeriodDto {
  @ApiPropertyOptional({ description: '年份' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ description: '期间状态', enum: ['OPEN', 'CLOSING', 'CLOSED'] })
  @IsOptional()
  @IsString()
  status?: 'OPEN' | 'CLOSING' | 'CLOSED';
}
