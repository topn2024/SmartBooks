import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsInt,
  Min,
  Max,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountType, AccountCategory, BalanceDirection } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateAccountDto {
  @ApiProperty({ description: '科目代码', example: '1001' })
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  @Matches(/^[0-9]+$/, { message: '科目代码只能包含数字' })
  code: string;

  @ApiProperty({ description: '科目名称', example: '库存现金' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: '科目类型', enum: AccountType })
  @IsEnum(AccountType)
  type: AccountType;

  @ApiProperty({ description: '科目类别', enum: AccountCategory })
  @IsEnum(AccountCategory)
  category: AccountCategory;

  @ApiPropertyOptional({ description: '父级科目ID' })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiPropertyOptional({ description: '科目层级', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  level?: number = 1;

  @ApiPropertyOptional({ description: '余额方向', enum: BalanceDirection, default: 'DEBIT' })
  @IsOptional()
  @IsEnum(BalanceDirection)
  balanceDirection?: BalanceDirection = BalanceDirection.DEBIT;

  @ApiPropertyOptional({ description: '期初余额', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  initialBalance?: number = 0;

  @ApiPropertyOptional({ description: '是否启用', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @ApiPropertyOptional({ description: '启用客户辅助核算', default: false })
  @IsOptional()
  @IsBoolean()
  enableCustomer?: boolean = false;

  @ApiPropertyOptional({ description: '启用供应商辅助核算', default: false })
  @IsOptional()
  @IsBoolean()
  enableVendor?: boolean = false;

  @ApiPropertyOptional({ description: '启用部门辅助核算', default: false })
  @IsOptional()
  @IsBoolean()
  enableDepartment?: boolean = false;

  @ApiPropertyOptional({ description: '启用项目辅助核算', default: false })
  @IsOptional()
  @IsBoolean()
  enableProject?: boolean = false;

  @ApiPropertyOptional({ description: '启用员工辅助核算', default: false })
  @IsOptional()
  @IsBoolean()
  enableEmployee?: boolean = false;

  @ApiPropertyOptional({ description: '科目描述' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
