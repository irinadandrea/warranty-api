import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateWarrantyDto {
  @ApiProperty({ example: 'Notebook' })
  @IsString()
  @MinLength(1)
  productName!: string;

  @ApiProperty({ example: '2026-01-15', type: String, format: 'date' })
  @Type(() => Date)
  @IsDate()
  purchaseDate!: Date;

  @ApiProperty({ example: '2027-01-15', type: String, format: 'date' })
  @Type(() => Date)
  @IsDate()
  expiresAt!: Date;

  @ApiProperty({ example: 'https://ejemplo.com/ticket.jpg', required: false })
  @IsOptional()
  @IsString()
  receiptImage?: string;
}
