import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { trimString } from './transformers.js';

export class LoginDto {
  @ApiProperty({
    description: 'Registered email address.',
    example: 'john@example.com',
    maxLength: 255,
  })
  @Transform(trimString)
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty({
    description: 'Account password.',
    example: 'StrongPass123',
    minLength: 8,
    maxLength: 64,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password!: string;
}
