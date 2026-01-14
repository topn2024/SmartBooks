import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNumber,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { BalanceDirection } from '@prisma/client';
import { Type } from 'class-transformer';

export class UpdateAccountDto {
  @ApiPropertyOptional({ description: '科目名称', example: '库存现金' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ description: '余额方向', enum: BalanceDirection })
  @IsOptional()
  @IsEnum(BalanceDirection)
  balanceDirection?: BalanceDirection;

  @ApiPropertyOptional({ description: '期初余额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  initialBalance?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: '启用客户辅助核算' })
  @IsOptional()
  @IsBoolean()
  enableCustomer?: boolean;

  @ApiPropertyOptional({ description: '启用供应商辅助核算' })
  @IsOptional()
  @IsBoolean()
  enableVendor?: boolean;

  @ApiPropertyOptional({ description: '启用部门辅助核算' })
  @IsOptional()
  @IsBoolean()
  enableDepartment?: boolean;

  @ApiPropertyOptional({ description: '启用项目辅助核算' })
  @IsOptional()
  @IsBoolean()
  enableProject?: boolean;

  @ApiPropertyOptional({ description: '启用员工辅助核算' })
  @IsOptional()
  @IsBoolean()
  enableEmployee?: boolean;

  @ApiPropertyOptional({ description: '科目描述' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
