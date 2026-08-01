import { IsNumber, IsString, IsOptional, IsArray, ValidateNested, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

class CalendarUpdateItem {
  @IsString()
  date: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  availableCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsIn([0, 1, 2])
  status?: number;
}

export class BatchUpdateCalendarDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  roomTypeId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CalendarUpdateItem)
  updates: CalendarUpdateItem[];
}

export class CalendarQueryDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  roomTypeId: number;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}
