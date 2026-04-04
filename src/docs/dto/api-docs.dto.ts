import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SupportedLanguageName } from '../../auth/enums/supported-language-name.enum.js';

export class NotificationSettingsResponseDto {
  @ApiProperty({
    description: 'Receive alerts for newly available deals.',
    example: true,
  })
  newDealAlerts!: boolean;

  @ApiProperty({
    description: 'Receive alerts when saved deals are about to expire.',
    example: false,
  })
  expiringDeals!: boolean;

  @ApiProperty({
    description: 'Receive cashback status updates.',
    example: true,
  })
  cashbackUpdates!: boolean;

  @ApiProperty({
    description: 'Receive reminders about subscription renewals.',
    example: false,
  })
  subscriptionReminders!: boolean;

  @ApiProperty({
    description: 'Receive promotional marketing offers.',
    example: true,
  })
  promotionalOffers!: boolean;

  @ApiProperty({
    description: 'Receive a weekly digest of personalized deals.',
    example: false,
  })
  weeklyDigest!: boolean;
}

export class UserProfileResponseDto {
  @ApiPropertyOptional({
    description: 'User location or city.',
    example: 'Dhaka, Bangladesh',
    nullable: true,
  })
  location?: string | null;

  @ApiProperty({
    description: 'Saved keywords used for personalization.',
    example: ['dress', 'discount', 'summer'],
    type: [String],
  })
  keywords!: string[];

  @ApiProperty({
    description: 'Preferred language shown in the application.',
    enum: SupportedLanguageName,
    enumName: 'SupportedLanguageName',
    example: SupportedLanguageName.ENGLISH,
  })
  languageName!: SupportedLanguageName;
}

export class UserResponseDto {
  @ApiProperty({
    description: 'Unique user identifier.',
    example: 1,
  })
  id!: number;

  @ApiProperty({
    description: 'Unique email address used to log in.',
    example: 'john@example.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Display name for the account.',
    example: 'John Doe',
  })
  fullName!: string;

  @ApiProperty({
    description: 'Account creation timestamp in ISO 8601 format.',
    example: '2026-04-04T18:30:00.000Z',
    format: 'date-time',
  })
  createdAt!: string;

  @ApiProperty({
    description: 'Account update timestamp in ISO 8601 format.',
    example: '2026-04-04T18:30:00.000Z',
    format: 'date-time',
  })
  updatedAt!: string;

  @ApiProperty({
    description: 'Profile settings stored for the user.',
    type: UserProfileResponseDto,
  })
  profile!: UserProfileResponseDto;

  @ApiProperty({
    description: 'Notification preferences for the user.',
    type: NotificationSettingsResponseDto,
  })
  notificationSettings!: NotificationSettingsResponseDto;
}

export class AuthPayloadDto {
  @ApiProperty({
    description: 'JWT access token.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example.token',
  })
  accessToken!: string;

  @ApiProperty({
    description: 'Token type to use in the Authorization header.',
    example: 'Bearer',
  })
  tokenType!: string;

  @ApiProperty({
    description: 'Configured JWT expiration value.',
    example: '7d',
  })
  expiresIn!: string;

  @ApiProperty({
    description: 'Authenticated user details.',
    type: UserResponseDto,
  })
  user!: UserResponseDto;
}

export class PasswordUpdateResultDto {
  @ApiProperty({
    description: 'Confirmation message after a successful password change.',
    example: 'Password updated successfully',
  })
  message!: string;
}

export class ApiSuccessResponseDto {
  @ApiProperty({
    description: 'Indicates whether the request completed successfully.',
    example: true,
  })
  success!: boolean;

  @ApiProperty({
    description: 'HTTP status code returned by the API.',
    example: 200,
  })
  statusCode!: number;

  @ApiProperty({
    description: 'Human-readable success message.',
    example: 'Success',
  })
  message!: string;
}

export class HelloSuccessResponseDto extends ApiSuccessResponseDto {
  @ApiProperty({
    description: 'Simple health-check style response payload.',
    example: 'Hello World!',
  })
  data!: string;
}

export class AuthSuccessResponseDto extends ApiSuccessResponseDto {
  @ApiProperty({
    description: 'Authentication payload returned after register or login.',
    type: AuthPayloadDto,
  })
  data!: AuthPayloadDto;
}

export class UserSuccessResponseDto extends ApiSuccessResponseDto {
  @ApiProperty({
    description: 'Current user payload.',
    type: UserResponseDto,
  })
  data!: UserResponseDto;
}

export class PasswordUpdateSuccessResponseDto extends ApiSuccessResponseDto {
  @ApiProperty({
    description: 'Password update confirmation payload.',
    type: PasswordUpdateResultDto,
  })
  data!: PasswordUpdateResultDto;
}

export class ApiErrorResponseDto {
  @ApiProperty({
    description: 'Indicates that the request failed.',
    example: false,
  })
  success!: boolean;

  @ApiProperty({
    description: 'HTTP status code returned by the API.',
    example: 400,
  })
  statusCode!: number;

  @ApiProperty({
    description: 'Primary error message.',
    example: 'Validation failed',
  })
  message!: string;

  @ApiPropertyOptional({
    description: 'Detailed validation or domain-level errors.',
    example: ['email must be an email', 'password must be longer than 8 characters'],
    type: [String],
    nullable: true,
  })
  messages?: string[] | null;

  @ApiProperty({
    description: 'Timestamp when the error was returned.',
    example: '2026-04-04T18:30:00.000Z',
    format: 'date-time',
  })
  timestamp!: string;

  @ApiProperty({
    description: 'Request path that triggered the error.',
    example: '/api/auth/login',
  })
  path!: string;

  @ApiProperty({
    description: 'HTTP method used for the request.',
    example: 'POST',
  })
  method!: string;
}
