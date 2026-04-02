/*
  Warnings:

  - Existing users will need a password reset or manual password assignment
    because legacy records did not have a password hash.

*/
-- CreateEnum
CREATE TYPE "LanguageName" AS ENUM ('ENGLISH', 'FRENCH', 'ARABIC');

-- AlterTable
ALTER TABLE "User"
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "fullName" TEXT,
ADD COLUMN     "passwordHash" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "User"
SET "fullName" = COALESCE(NULLIF(TRIM("name"), ''), 'User')
WHERE "fullName" IS NULL;

UPDATE "User"
SET "passwordHash" = 'RESET_REQUIRED'
WHERE "passwordHash" IS NULL;

ALTER TABLE "User"
ALTER COLUMN "fullName" SET NOT NULL,
ALTER COLUMN "passwordHash" SET NOT NULL,
DROP COLUMN "name";

-- CreateTable
CREATE TABLE "UserProfile" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "location" TEXT,
    "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "languageName" "LanguageName" NOT NULL DEFAULT 'ENGLISH',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationSettings" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "newDealAlerts" BOOLEAN NOT NULL DEFAULT false,
    "expiringDeals" BOOLEAN NOT NULL DEFAULT false,
    "cashbackUpdates" BOOLEAN NOT NULL DEFAULT false,
    "subscriptionReminders" BOOLEAN NOT NULL DEFAULT false,
    "promotionalOffers" BOOLEAN NOT NULL DEFAULT false,
    "weeklyDigest" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserProfile_userId_key" ON "UserProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationSettings_userId_key" ON "NotificationSettings"("userId");

-- AddForeignKey
ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationSettings" ADD CONSTRAINT "NotificationSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
