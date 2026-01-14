import { IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AccountType, AccountCategory } from '@prisma/client';
import { Transform } from 'class-transformer';
import { PaginationDto } from '@/common/dto';

export class QueryAccountDto extends PaginationDto {
  @ApiPropertyOptional({ description: '科目代码（模糊匹配）' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ description: '科目名称（模糊匹配）' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '科目类型', enum: AccountType })
  @IsOptional()
  @IsEnum(AccountType)
  type?: AccountType;

  @ApiPropertyOptional({ description: '科目类别', enum: AccountCategory })
  @IsOptional()
  @IsEnum(AccountCategory)
  category?: AccountCategory;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: '是否只返回顶级科目' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  topLevelOnly?: boolean;

  @ApiPropertyOptional({ description: '是否返回树形结构', default: false })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  tree?: boolean = false;

  @ApiPropertyOptional({ description: '父级科目ID' })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiPropertyOptional({ description: '搜索关键词（匹配代码或名称）' })
  @IsOptional()
  @IsString()
  keyword?: string;
}
