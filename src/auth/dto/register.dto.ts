import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'demo@ejemplo.com' })
  @Transform(({ value }) => value.trim().toLowerCase())
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Demo12345', minLength: 8 })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({ example: 'Persona Demo' })
  @Transform(({ value }) => value.trim())
  @IsString()
  @MinLength(1)
  name!: string;
}
