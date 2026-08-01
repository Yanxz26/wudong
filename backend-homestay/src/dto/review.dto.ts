import { IsNumber, IsString, IsOptional, Min, Max, MaxLength, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReviewDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  orderId: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  content?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}

export class MerchantReplyDto {
  @IsString()
  @IsOptional()
  @MaxLength(500)
  reply?: string;
}

export class AdminReviewQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  homestayId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  status?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page: number = 1;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize: number = 20;
}
