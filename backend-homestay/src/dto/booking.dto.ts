import { IsNumber, IsString, IsOptional, IsNotEmpty, Min, Max, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 住客信息
 */
export class GuestInfoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(18)
  idCard?: string;
}

/**
 * 预订预览请求
 */
export class BookingPreviewDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  roomTypeId: number;

  @IsString()
  @IsNotEmpty()
  checkIn: string;

  @IsString()
  @IsNotEmpty()
  checkOut: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(20)
  guestCount: number;
}

/**
 * 预订提交请求
 */
export class BookingSubmitDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  roomTypeId: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  homestayId: number;

  @IsString()
  @IsNotEmpty()
  checkIn: string;

  @IsString()
  @IsNotEmpty()
  checkOut: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(20)
  guestCount: number;

  @ValidateNested()
  @Type(() => GuestInfoDto)
  guestInfo: GuestInfoDto;

  @IsOptional()
  @IsString()
  remark?: string;
}
