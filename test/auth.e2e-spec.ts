import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';
import { ResponseInterceptor } from './../src/common/interceptors/response.interceptor.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

interface ApiSuccessResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface AuthResponseBody {
  accessToken: string;
  tokenType: string;
  expiresIn: string;
  user: {
    email: string;
    profile: {
      location: string | null;
      keywords: string[];
      languageName: string;
    };
  };
}

interface UserResponseBody {
  email: string;
  profile: {
    location: string | null;
    keywords: string[];
    languageName: string;
  };
  notificationSettings: {
    newDealAlerts: boolean;
    expiringDeals: boolean;
    cashbackUpdates: boolean;
    subscriptionReminders: boolean;
    promotionalOffers: boolean;
    weeklyDigest: boolean;
  };
}

describe('Auth flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `auth-e2e-${Date.now()}@example.com`;
  let currentPassword = 'Password@123';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    prisma = app.get(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email,
      },
    });

    await app.close();
  });

  it('registers, logs in, updates account data, and changes the password', async () => {
    const registerResponse = await request(
      app.getHttpServer() as Parameters<typeof request>[0],
    )
      .post('/api/auth/register')
      .send({
        fullName: 'Auth E2E User',
        email,
        password: currentPassword,
        confirmPassword: currentPassword,
      })
      .expect(201);

    const registerBody =
      registerResponse.body as ApiSuccessResponse<AuthResponseBody>;

    expect(registerBody.success).toBe(true);
    expect(registerBody.data.user.email).toBe(email);
    expect(registerBody.data.user.profile).toEqual({
      location: null,
      keywords: [],
      languageName: 'English',
    });

    const loginResponse = await request(
      app.getHttpServer() as Parameters<typeof request>[0],
    )
      .post('/api/auth/login')
      .send({
        email,
        password: currentPassword,
      })
      .expect(200);

    const loginBody =
      loginResponse.body as ApiSuccessResponse<AuthResponseBody>;
    const accessToken = loginBody.data.accessToken;

    const meResponse = await request(
      app.getHttpServer() as Parameters<typeof request>[0],
    )
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const meBody = meResponse.body as ApiSuccessResponse<UserResponseBody>;

    expect(meBody.data.email).toBe(email);

    const profileResponse = await request(
      app.getHttpServer() as Parameters<typeof request>[0],
    )
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        location: 'Dhaka',
        keywords: ['deals', 'fashion', 'deals'],
        languageName: 'French',
      })
      .expect(200);

    const profileBody =
      profileResponse.body as ApiSuccessResponse<UserResponseBody>;

    expect(profileBody.data.profile).toEqual({
      location: 'Dhaka',
      keywords: ['deals', 'fashion'],
      languageName: 'French',
    });

    const notificationsResponse = await request(
      app.getHttpServer() as Parameters<typeof request>[0],
    )
      .patch('/api/auth/notifications')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        newDealAlerts: true,
        expiringDeals: true,
        cashbackUpdates: false,
        subscriptionReminders: true,
        promotionalOffers: false,
        weeklyDigest: true,
      })
      .expect(200);

    const notificationsBody =
      notificationsResponse.body as ApiSuccessResponse<UserResponseBody>;

    expect(notificationsBody.data.notificationSettings).toEqual({
      newDealAlerts: true,
      expiringDeals: true,
      cashbackUpdates: false,
      subscriptionReminders: true,
      promotionalOffers: false,
      weeklyDigest: true,
    });

    const nextPassword = 'NewPassword@123';
    await request(app.getHttpServer() as Parameters<typeof request>[0])
      .patch('/api/auth/password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        currentPassword,
        newPassword: nextPassword,
        confirmNewPassword: nextPassword,
      })
      .expect(200);

    await request(app.getHttpServer() as Parameters<typeof request>[0])
      .post('/api/auth/login')
      .send({
        email,
        password: currentPassword,
      })
      .expect(401);

    currentPassword = nextPassword;

    await request(app.getHttpServer() as Parameters<typeof request>[0])
      .post('/api/auth/login')
      .send({
        email,
        password: currentPassword,
      })
      .expect(200);
  });
});
