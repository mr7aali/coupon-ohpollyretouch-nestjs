import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateNotificationSettingsDto {
  @ApiPropertyOptional({
    description: 'Enable alerts for new deals.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  newDealAlerts?: boolean;

  @ApiPropertyOptional({
    description: 'Enable alerts for expiring deals.',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  expiringDeals?: boolean;

  @ApiPropertyOptional({
    description: 'Enable cashback update notifications.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  cashbackUpdates?: boolean;

  @ApiPropertyOptional({
    description: 'Enable subscription reminder notifications.',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  subscriptionReminders?: boolean;

  @ApiPropertyOptional({
    description: 'Enable promotional marketing notifications.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  promotionalOffers?: boolean;

  @ApiPropertyOptional({
    description: 'Enable the weekly digest email or notification.',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  weeklyDigest?: boolean;
}
