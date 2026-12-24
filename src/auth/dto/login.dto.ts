import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'demo@ejemplo.com' })
  @Transform(({ value }) => value.trim().toLowerCase())
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Demo12345' })
  @IsString()
  @MinLength(1)
  password!: string;
}
