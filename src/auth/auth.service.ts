import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { StringValue } from 'ms';
import { LanguageName } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  DEFAULT_JWT_EXPIRES_IN,
  DEFAULT_JWT_SECRET,
} from './auth.constants.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { UpdateNotificationSettingsDto } from './dto/update-notification-settings.dto.js';
import { UpdatePasswordDto } from './dto/update-password.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { SupportedLanguageName } from './enums/supported-language-name.enum.js';
import { PasswordService } from './password.service.js';

const userInclude = {
  profile: true,
  notificationSettings: true,
} as const;

interface UserRecord {
  id: number;
  email: string;
  fullName: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
  profile: {
    location: string | null;
    keywords: string[];
    languageName: LanguageName;
  } | null;
  notificationSettings: {
    newDealAlerts: boolean;
    expiringDeals: boolean;
    cashbackUpdates: boolean;
    subscriptionReminders: boolean;
    promotionalOffers: boolean;
    weeklyDigest: boolean;
  } | null;
}

@Injectable()
export class AuthService {
  private readonly jwtExpiresIn: StringValue;
  private readonly jwtSecret: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtExpiresIn = (this.configService.get<string>('JWT_EXPIRES_IN') ??
      DEFAULT_JWT_EXPIRES_IN) as StringValue;
    this.jwtSecret =
      this.configService.get<string>('JWT_SECRET') ?? DEFAULT_JWT_SECRET;
  }

  async register(dto: RegisterDto) {
    this.ensurePasswordsMatch(dto.password, dto.confirmPassword);

    const email = this.normalizeEmail(dto.email);
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await this.passwordService.hashPassword(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email,
        fullName: dto.fullName.trim(),
        passwordHash,
        profile: {
          create: {
            location: null,
            keywords: [],
            languageName: LanguageName.ENGLISH,
          },
        },
        notificationSettings: {
          create: this.defaultNotificationSettings(),
        },
      },
      include: userInclude,
    });

    return this.buildAuthResponse(user as UserRecord);
  }

  async login(dto: LoginDto) {
    const email = this.normalizeEmail(dto.email);
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: userInclude,
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await this.passwordService.verifyPassword(
      dto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.buildAuthResponse(user as UserRecord);
  }

  async getCurrentUser(userId: number) {
    const user = await this.findUserByIdOrThrow(userId);
    return this.toUserResponse(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    if (this.isEmptyPayload(dto)) {
      const user = await this.findUserByIdOrThrow(userId);
      return this.toUserResponse(user);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        profile: {
          upsert: {
            create: {
              location:
                dto.location !== undefined
                  ? this.normalizeNullableString(dto.location)
                  : null,
              keywords:
                dto.keywords !== undefined
                  ? this.normalizeKeywords(dto.keywords)
                  : [],
              languageName:
                dto.languageName !== undefined
                  ? this.toDatabaseLanguageName(dto.languageName)
                  : LanguageName.ENGLISH,
            },
            update: {
              ...(dto.location !== undefined && {
                location: this.normalizeNullableString(dto.location),
              }),
              ...(dto.keywords !== undefined && {
                keywords: this.normalizeKeywords(dto.keywords),
              }),
              ...(dto.languageName !== undefined && {
                languageName: this.toDatabaseLanguageName(dto.languageName),
              }),
            },
          },
        },
      },
      include: userInclude,
    });

    return this.toUserResponse(updatedUser as UserRecord);
  }

  async updateNotificationSettings(
    userId: number,
    dto: UpdateNotificationSettingsDto,
  ) {
    if (this.isEmptyPayload(dto)) {
      const user = await this.findUserByIdOrThrow(userId);
      return this.toUserResponse(user);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        notificationSettings: {
          upsert: {
            create: {
              ...this.defaultNotificationSettings(),
              ...dto,
            },
            update: dto,
          },
        },
      },
      include: userInclude,
    });

    return this.toUserResponse(updatedUser as UserRecord);
  }

  async updatePassword(userId: number, dto: UpdatePasswordDto) {
    this.ensurePasswordsMatch(dto.newPassword, dto.confirmNewPassword);

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from the current password',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isCurrentPasswordValid = await this.passwordService.verifyPassword(
      dto.currentPassword,
      user.passwordHash,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const passwordHash = await this.passwordService.hashPassword(
      dto.newPassword,
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
      },
    });

    return {
      message: 'Password updated successfully',
    };
  }

  private async buildAuthResponse(user: UserRecord) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
      },
      {
        secret: this.jwtSecret,
        expiresIn: this.jwtExpiresIn,
      },
    );

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: String(this.jwtExpiresIn),
      user: this.toUserResponse(user),
    };
  }

  private async findUserByIdOrThrow(userId: number): Promise<UserRecord> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: userInclude,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as UserRecord;
  }

  private toUserResponse(user: UserRecord) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      profile: {
        location: user.profile?.location ?? null,
        keywords: user.profile?.keywords ?? [],
        languageName: this.toApiLanguageName(
          user.profile?.languageName ?? LanguageName.ENGLISH,
        ),
      },
      notificationSettings: this.toNotificationSettingsResponse(
        user.notificationSettings,
      ),
    };
  }

  private ensurePasswordsMatch(password: string, confirmPassword: string) {
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }
  }

  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private normalizeNullableString(value: string) {
    const normalizedValue = value.trim();
    return normalizedValue.length > 0 ? normalizedValue : null;
  }

  private normalizeKeywords(keywords: string[]) {
    return [
      ...new Set(keywords.map((keyword) => keyword.trim()).filter(Boolean)),
    ];
  }

  private toDatabaseLanguageName(languageName: SupportedLanguageName) {
    switch (languageName) {
      case SupportedLanguageName.FRENCH:
        return LanguageName.FRENCH;
      case SupportedLanguageName.ARABIC:
        return LanguageName.ARABIC;
      case SupportedLanguageName.ENGLISH:
      default:
        return LanguageName.ENGLISH;
    }
  }

  private toApiLanguageName(languageName: LanguageName) {
    switch (languageName) {
      case LanguageName.FRENCH:
        return SupportedLanguageName.FRENCH;
      case LanguageName.ARABIC:
        return SupportedLanguageName.ARABIC;
      case LanguageName.ENGLISH:
      default:
        return SupportedLanguageName.ENGLISH;
    }
  }

  private defaultNotificationSettings() {
    return {
      newDealAlerts: false,
      expiringDeals: false,
      cashbackUpdates: false,
      subscriptionReminders: false,
      promotionalOffers: false,
      weeklyDigest: false,
    };
  }

  private toNotificationSettingsResponse(
    notificationSettings: UserRecord['notificationSettings'],
  ) {
    return {
      newDealAlerts:
        notificationSettings?.newDealAlerts ??
        this.defaultNotificationSettings().newDealAlerts,
      expiringDeals:
        notificationSettings?.expiringDeals ??
        this.defaultNotificationSettings().expiringDeals,
      cashbackUpdates:
        notificationSettings?.cashbackUpdates ??
        this.defaultNotificationSettings().cashbackUpdates,
      subscriptionReminders:
        notificationSettings?.subscriptionReminders ??
        this.defaultNotificationSettings().subscriptionReminders,
      promotionalOffers:
        notificationSettings?.promotionalOffers ??
        this.defaultNotificationSettings().promotionalOffers,
      weeklyDigest:
        notificationSettings?.weeklyDigest ??
        this.defaultNotificationSettings().weeklyDigest,
    };
  }

  private isEmptyPayload(payload: object) {
    return Object.keys(payload).length === 0;
  }
}
