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
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @Transform(toKeywordArray)
  @IsArray()
  @ArrayMaxSize(25)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  keywords?: string[];

  @IsOptional()
  @IsEnum(SupportedLanguageName)
  languageName?: SupportedLanguageName;
}
