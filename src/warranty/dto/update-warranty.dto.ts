import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateWarrantyDto {
  @ApiProperty({ example: 'Notebook', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  productName?: string;

  @ApiProperty({ example: '2026-01-15', type: String, format: 'date', required: false })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  purchaseDate?: Date;

  @ApiProperty({ example: '2027-01-15', type: String, format: 'date', required: false })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  expiresAt?: Date;

  @ApiProperty({ example: 'https://ejemplo.com/ticket.jpg', required: false })
  @IsOptional()
  @IsString()
  receiptImage?: string;
}
