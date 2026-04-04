import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty({
    description: 'Current account password.',
    example: 'OldPass123',
    minLength: 8,
    maxLength: 64,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  currentPassword!: string;

  @ApiProperty({
    description: 'New account password.',
    example: 'NewPass123',
    minLength: 8,
    maxLength: 64,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  newPassword!: string;

  @ApiProperty({
    description: 'Confirmation of the new password. Must match newPassword.',
    example: 'NewPass123',
    minLength: 8,
    maxLength: 64,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  confirmNewPassword!: string;
}
