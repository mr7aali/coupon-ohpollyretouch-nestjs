import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateNotificationSettingsDto {
  @IsOptional()
  @IsBoolean()
  newDealAlerts?: boolean;

  @IsOptional()
  @IsBoolean()
  expiringDeals?: boolean;

  @IsOptional()
  @IsBoolean()
  cashbackUpdates?: boolean;

  @IsOptional()
  @IsBoolean()
  subscriptionReminders?: boolean;

  @IsOptional()
  @IsBoolean()
  promotionalOffers?: boolean;

  @IsOptional()
  @IsBoolean()
  weeklyDigest?: boolean;
}
