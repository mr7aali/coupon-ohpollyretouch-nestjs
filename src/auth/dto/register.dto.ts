import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { trimString } from './transformers.js';

export class RegisterDto {
  @ApiProperty({
    description: 'Full name used for the new account.',
    example: 'John Doe',
    minLength: 2,
    maxLength: 120,
  })
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({
    description: 'Email address for the new account.',
    example: 'john@example.com',
    maxLength: 255,
  })
  @Transform(trimString)
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty({
    description: 'Password for the new account.',
    example: 'StrongPass123',
    minLength: 8,
    maxLength: 64,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password!: string;

  @ApiProperty({
    description: 'Password confirmation. Must match password.',
    example: 'StrongPass123',
    minLength: 8,
    maxLength: 64,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  confirmPassword!: string;
}
