import { IsOptional, IsString, IsBoolean, IsNumber, IsArray, Min } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ProductQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(1) @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(1) @Type(() => Number)
  limit?: number = 20;

  @ApiPropertyOptional() @IsOptional() @IsString()
  search?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  category?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sort?: string = 'createdAt';

  @ApiPropertyOptional() @IsOptional() @IsString()
  order?: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number)
  minPrice?: number;

  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number)
  maxPrice?: number;

  @ApiPropertyOptional() @IsOptional()
  @Transform(({ value }) => Array.isArray(value) ? value : [value])
  sizes?: string[];

  @ApiPropertyOptional() @IsOptional()
  @Transform(({ value }) => Array.isArray(value) ? value : [value])
  colors?: string[];

  @ApiPropertyOptional() @IsOptional() @IsString()
  status?: string = 'active';

  @ApiPropertyOptional() @IsOptional()
  @Transform(({ value }) => value === 'true')
  featured?: boolean;

  @ApiPropertyOptional() @IsOptional() @IsString()
  storeId?: string;
}
