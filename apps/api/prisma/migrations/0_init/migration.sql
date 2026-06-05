-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "SocialProvider" AS ENUM ('GITHUB', 'GOOGLE', 'APPLE');

-- CreateEnum
CREATE TYPE "BurialStyle" AS ENUM ('TOMBSTONE', 'MUMMY', 'VIKING', 'DIA_DE_MUERTOS', 'SKY_LANTERN', 'BURIAL_MOUND', 'COFFIN', 'URN', 'GHOST');

-- CreateEnum
CREATE TYPE "TombstoneCategory" AS ENUM ('RELATIONSHIPS', 'FAILURES', 'CRINGE', 'REGRETS', 'SECRETS', 'DREAMS', 'OLD_ME', 'LOSS', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportReason" AS ENUM ('HARASSMENT', 'SPAM', 'FALSE_INFO', 'INAPPROPRIATE', 'PRIVACY', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "email" TEXT,
    "password" TEXT,
    "name" TEXT,
    "nickname" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialAccount" (
    "id" TEXT NOT NULL,
    "provider" "SocialProvider" NOT NULL,
    "providerUserId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "tokenType" TEXT DEFAULT 'bearer',
    "scope" TEXT,
    "refreshedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "SocialAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MagicLinkToken" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),

    CONSTRAINT "MagicLinkToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tombstone" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "title" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "deathDate" TIMESTAMP(3) NOT NULL,
    "birthDate" TIMESTAMP(3),
    "burialStyle" "BurialStyle" NOT NULL DEFAULT 'TOMBSTONE',
    "category" "TombstoneCategory",
    "anonymousName" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'ghost',
    "imageUrl" TEXT,
    "hashtags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "locationName" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "continent" TEXT,
    "country" TEXT,
    "state" TEXT,
    "city" TEXT,
    "district" TEXT,
    "postcode" TEXT,
    "address" TEXT,
    "googlePlaceId" TEXT,
    "placeName" TEXT,
    "placeTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "placePrimaryType" TEXT,
    "placeId" TEXT,
    "isAscended" BOOLEAN NOT NULL DEFAULT false,
    "ascensionStory" TEXT,
    "ascensionImageUrl" TEXT,
    "ascendedAt" TIMESTAMP(3),
    "starTheta" DOUBLE PRECISION,
    "starPhi" DOUBLE PRECISION,
    "starSlot" INTEGER,
    "constellationId" TEXT,
    "respectCount" INTEGER NOT NULL DEFAULT 0,
    "commentCount" INTEGER NOT NULL DEFAULT 0,
    "reportCount" INTEGER NOT NULL DEFAULT 0,
    "hotScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "hotScoreUpdatedAt" TIMESTAMP(3),
    "risingScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "hiddenAt" TIMESTAMP(3),
    "authorId" TEXT NOT NULL,

    CONSTRAINT "Tombstone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Constellation" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "baseName" TEXT NOT NULL,
    "season" INTEGER NOT NULL,
    "starCount" INTEGER NOT NULL DEFAULT 0,
    "totalRespects" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Constellation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Place" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "googlePlaceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "slug" TEXT NOT NULL,
    "types" TEXT[],
    "primaryType" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "address" TEXT,
    "country" TEXT,
    "state" TEXT,
    "city" TEXT,
    "district" TEXT,
    "postcode" TEXT,
    "tombstoneCount" INTEGER NOT NULL DEFAULT 0,
    "totalRespects" INTEGER NOT NULL DEFAULT 0,
    "hotScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lastBurialAt" TIMESTAMP(3),
    "lastRespectAt" TIMESTAMP(3),
    "recentBurials" INTEGER NOT NULL DEFAULT 0,
    "recentRespects" INTEGER NOT NULL DEFAULT 0,
    "hotScoreUpdatedAt" TIMESTAMP(3),

    CONSTRAINT "Place_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hashtag" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "usageCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Hashtag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TombstoneHashtag" (
    "tombstoneId" TEXT NOT NULL,
    "hashtagId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TombstoneHashtag_pkey" PRIMARY KEY ("tombstoneId","hashtagId")
);

-- CreateTable
CREATE TABLE "Respect" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "tombstoneId" TEXT NOT NULL,

    CONSTRAINT "Respect_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TombstoneParticipant" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "tombstoneId" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "isAuthor" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TombstoneParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comment" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "message" TEXT NOT NULL,
    "anonymousName" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'ghost',
    "userId" TEXT NOT NULL,
    "tombstoneId" TEXT NOT NULL,

    CONSTRAINT "Comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" "ReportReason" NOT NULL,
    "description" TEXT,
    "reporterId" TEXT NOT NULL,
    "tombstoneId" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "SocialAccount_userId_idx" ON "SocialAccount"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SocialAccount_provider_providerUserId_key" ON "SocialAccount"("provider", "providerUserId");

-- CreateIndex
CREATE UNIQUE INDEX "MagicLinkToken_token_key" ON "MagicLinkToken"("token");

-- CreateIndex
CREATE INDEX "MagicLinkToken_email_idx" ON "MagicLinkToken"("email");

-- CreateIndex
CREATE INDEX "MagicLinkToken_expiresAt_idx" ON "MagicLinkToken"("expiresAt");

-- CreateIndex
CREATE INDEX "Tombstone_authorId_idx" ON "Tombstone"("authorId");

-- CreateIndex
CREATE INDEX "Tombstone_createdAt_idx" ON "Tombstone"("createdAt");

-- CreateIndex
CREATE INDEX "Tombstone_isAscended_idx" ON "Tombstone"("isAscended");

-- CreateIndex
CREATE INDEX "Tombstone_respectCount_idx" ON "Tombstone"("respectCount");

-- CreateIndex
CREATE INDEX "Tombstone_hotScore_idx" ON "Tombstone"("hotScore" DESC);

-- CreateIndex
CREATE INDEX "Tombstone_risingScore_idx" ON "Tombstone"("risingScore" DESC);

-- CreateIndex
CREATE INDEX "Tombstone_continent_idx" ON "Tombstone"("continent");

-- CreateIndex
CREATE INDEX "Tombstone_country_idx" ON "Tombstone"("country");

-- CreateIndex
CREATE INDEX "Tombstone_city_idx" ON "Tombstone"("city");

-- CreateIndex
CREATE INDEX "Tombstone_district_idx" ON "Tombstone"("district");

-- CreateIndex
CREATE INDEX "Tombstone_latitude_longitude_idx" ON "Tombstone"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "Tombstone_placeId_idx" ON "Tombstone"("placeId");

-- CreateIndex
CREATE INDEX "Tombstone_constellationId_idx" ON "Tombstone"("constellationId");

-- CreateIndex
CREATE INDEX "Constellation_season_idx" ON "Constellation"("season");

-- CreateIndex
CREATE INDEX "Constellation_totalRespects_idx" ON "Constellation"("totalRespects" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "Place_googlePlaceId_key" ON "Place"("googlePlaceId");

-- CreateIndex
CREATE UNIQUE INDEX "Place_slug_key" ON "Place"("slug");

-- CreateIndex
CREATE INDEX "Place_hotScore_idx" ON "Place"("hotScore" DESC);

-- CreateIndex
CREATE INDEX "Place_latitude_longitude_idx" ON "Place"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "Place_country_idx" ON "Place"("country");

-- CreateIndex
CREATE INDEX "Place_state_idx" ON "Place"("state");

-- CreateIndex
CREATE INDEX "Place_city_idx" ON "Place"("city");

-- CreateIndex
CREATE INDEX "Place_primaryType_idx" ON "Place"("primaryType");

-- CreateIndex
CREATE UNIQUE INDEX "Hashtag_name_key" ON "Hashtag"("name");

-- CreateIndex
CREATE INDEX "Hashtag_usageCount_idx" ON "Hashtag"("usageCount" DESC);

-- CreateIndex
CREATE INDEX "Hashtag_name_idx" ON "Hashtag"("name");

-- CreateIndex
CREATE INDEX "TombstoneHashtag_hashtagId_idx" ON "TombstoneHashtag"("hashtagId");

-- CreateIndex
CREATE INDEX "TombstoneHashtag_createdAt_idx" ON "TombstoneHashtag"("createdAt");

-- CreateIndex
CREATE INDEX "Respect_tombstoneId_idx" ON "Respect"("tombstoneId");

-- CreateIndex
CREATE INDEX "Respect_userId_idx" ON "Respect"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Respect_userId_tombstoneId_key" ON "Respect"("userId", "tombstoneId");

-- CreateIndex
CREATE INDEX "TombstoneParticipant_tombstoneId_idx" ON "TombstoneParticipant"("tombstoneId");

-- CreateIndex
CREATE INDEX "TombstoneParticipant_userId_idx" ON "TombstoneParticipant"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TombstoneParticipant_userId_tombstoneId_key" ON "TombstoneParticipant"("userId", "tombstoneId");

-- CreateIndex
CREATE INDEX "Comment_tombstoneId_createdAt_idx" ON "Comment"("tombstoneId", "createdAt");

-- CreateIndex
CREATE INDEX "Comment_userId_idx" ON "Comment"("userId");

-- CreateIndex
CREATE INDEX "Report_tombstoneId_idx" ON "Report"("tombstoneId");

-- CreateIndex
CREATE INDEX "Report_status_idx" ON "Report"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Report_reporterId_tombstoneId_key" ON "Report"("reporterId", "tombstoneId");

-- AddForeignKey
ALTER TABLE "SocialAccount" ADD CONSTRAINT "SocialAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tombstone" ADD CONSTRAINT "Tombstone_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tombstone" ADD CONSTRAINT "Tombstone_constellationId_fkey" FOREIGN KEY ("constellationId") REFERENCES "Constellation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tombstone" ADD CONSTRAINT "Tombstone_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TombstoneHashtag" ADD CONSTRAINT "TombstoneHashtag_tombstoneId_fkey" FOREIGN KEY ("tombstoneId") REFERENCES "Tombstone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TombstoneHashtag" ADD CONSTRAINT "TombstoneHashtag_hashtagId_fkey" FOREIGN KEY ("hashtagId") REFERENCES "Hashtag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Respect" ADD CONSTRAINT "Respect_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Respect" ADD CONSTRAINT "Respect_tombstoneId_fkey" FOREIGN KEY ("tombstoneId") REFERENCES "Tombstone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TombstoneParticipant" ADD CONSTRAINT "TombstoneParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TombstoneParticipant" ADD CONSTRAINT "TombstoneParticipant_tombstoneId_fkey" FOREIGN KEY ("tombstoneId") REFERENCES "Tombstone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_tombstoneId_fkey" FOREIGN KEY ("tombstoneId") REFERENCES "Tombstone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_tombstoneId_fkey" FOREIGN KEY ("tombstoneId") REFERENCES "Tombstone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

