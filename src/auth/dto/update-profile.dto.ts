import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { SupportedLanguageName } from '../enums/supported-language-name.enum.js';
import { toKeywordArray, trimString } from './transformers.js';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    description: 'User location or city.',
    example: 'Dhaka, Bangladesh',
    maxLength: 120,
    nullable: true,
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(120)
  location?: string;

  @ApiPropertyOptional({
    description: 'Keywords used to personalize saved coupons and recommendations.',
    example: ['dress', 'sale', 'retouch'],
    type: [String],
    maxItems: 25,
  })
  @IsOptional()
  @Transform(toKeywordArray)
  @IsArray()
  @ArrayMaxSize(25)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  keywords?: string[];

  @ApiPropertyOptional({
    description: 'Preferred language for the user experience.',
    enum: SupportedLanguageName,
    enumName: 'SupportedLanguageName',
    example: SupportedLanguageName.ENGLISH,
  })
  @IsOptional()
  @IsEnum(SupportedLanguageName)
  languageName?: SupportedLanguageName;
}
