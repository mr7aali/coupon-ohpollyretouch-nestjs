import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { UpdateNotificationSettingsDto } from './dto/update-notification-settings.dto.js';
import { UpdatePasswordDto } from './dto/update-password.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from './interfaces/authenticated-user.interface.js';
import {
  ApiErrorResponseDto,
  AuthSuccessResponseDto,
  PasswordUpdateSuccessResponseDto,
  UserSuccessResponseDto,
} from '../docs/dto/api-docs.dto.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Register a new user account' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({
    description: 'User account created successfully.',
    type: AuthSuccessResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed or passwords do not match.',
    type: ApiErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'An account with the provided email already exists.',
    type: ApiErrorResponseDto,
  })
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @ApiOperation({ summary: 'Log in with email and password' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Authentication completed successfully.',
    type: AuthSuccessResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed for the provided payload.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'The provided email or password is invalid.',
    type: ApiErrorResponseDto,
  })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @ApiOperation({ summary: 'Fetch the currently authenticated user' })
  @ApiBearerAuth('bearer')
  @ApiOkResponse({
    description: 'Current user returned successfully.',
    type: UserSuccessResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication token is missing, invalid, or expired.',
    type: ApiErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The authenticated user does not exist anymore.',
    type: ApiErrorResponseDto,
  })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getCurrentUser(user.userId);
  }

  @ApiOperation({ summary: 'Update profile fields for the current user' })
  @ApiBearerAuth('bearer')
  @ApiBody({ type: UpdateProfileDto })
  @ApiOkResponse({
    description: 'Profile updated successfully.',
    type: UserSuccessResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed for one or more profile fields.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication token is missing, invalid, or expired.',
    type: ApiErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The authenticated user does not exist anymore.',
    type: ApiErrorResponseDto,
  })
  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(user.userId, dto);
  }

  @ApiOperation({
    summary: 'Update notification settings for the current user',
  })
  @ApiBearerAuth('bearer')
  @ApiBody({ type: UpdateNotificationSettingsDto })
  @ApiOkResponse({
    description: 'Notification settings updated successfully.',
    type: UserSuccessResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed for one or more notification fields.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication token is missing, invalid, or expired.',
    type: ApiErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The authenticated user does not exist anymore.',
    type: ApiErrorResponseDto,
  })
  @UseGuards(JwtAuthGuard)
  @Patch('notifications')
  async updateNotificationSettings(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateNotificationSettingsDto,
  ) {
    return this.authService.updateNotificationSettings(user.userId, dto);
  }

  @ApiOperation({ summary: 'Change the password for the current user' })
  @ApiBearerAuth('bearer')
  @ApiBody({ type: UpdatePasswordDto })
  @ApiOkResponse({
    description: 'Password updated successfully.',
    type: PasswordUpdateSuccessResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed, passwords do not match, or the new password is invalid.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Current password is wrong or the token is invalid.',
    type: ApiErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The authenticated user does not exist anymore.',
    type: ApiErrorResponseDto,
  })
  @UseGuards(JwtAuthGuard)
  @Patch('password')
  async updatePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePasswordDto,
  ) {
    return this.authService.updatePassword(user.userId, dto);
  }
}
