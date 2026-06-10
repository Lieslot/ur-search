CREATE EXTENSION IF NOT EXISTS postgis;

-- CreateEnum
CREATE TYPE "SyncRunStatus" AS ENUM ('RUNNING', 'SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "Building" (
    "id" TEXT NOT NULL,
    "externalBuildingId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "propertyTypeId" INTEGER,
    "prefecture" TEXT NOT NULL,
    "ward" TEXT NOT NULL,
    "wardId" INTEGER,
    "address" TEXT NOT NULL,
    "lat" DECIMAL(10,7) NOT NULL,
    "lng" DECIMAL(10,7) NOT NULL,
    "builtDate" TIMESTAMP(3),
    "buildingStructure" TEXT,
    "totalFloors" INTEGER,
    "totalUnits" INTEGER,
    "shopTel" TEXT,
    "hasPanoramaView" BOOLEAN NOT NULL DEFAULT false,
    "rawPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Building_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Room" (
    "id" TEXT NOT NULL,
    "externalRoomId" INTEGER NOT NULL,
    "buildingId" TEXT NOT NULL,
    "externalBuildingId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "floor" INTEGER,
    "story" INTEGER,
    "rent" INTEGER NOT NULL,
    "managementFee" INTEGER NOT NULL DEFAULT 0,
    "totalMonthlyCost" INTEGER NOT NULL,
    "floorPlan" TEXT NOT NULL,
    "area" DECIMAL(8,2) NOT NULL,
    "depositFee" DECIMAL(6,2),
    "keyMoney" DECIMAL(6,2),
    "sourceUpdatedAt" TIMESTAMP(3),
    "firstSeenAt" TIMESTAMP(3) NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL,
    "reactivatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "rawPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Access" (
    "id" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "lineId" INTEGER,
    "lineName" TEXT NOT NULL,
    "stationId" INTEGER,
    "stationName" TEXT NOT NULL,
    "minutesOfWalkingStation" INTEGER NOT NULL,
    "busStation" TEXT,
    "minutesOnBus" INTEGER NOT NULL,
    "minutesOfWalkingBus" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    CONSTRAINT "Access_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BuildingPhoto" (
    "id" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "externalPhotoId" INTEGER,
    "src" TEXT NOT NULL,
    "alt" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "sourceUpdatedAt" TIMESTAMP(3),
    CONSTRAINT "BuildingPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomPhoto" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "externalPhotoId" INTEGER,
    "src" TEXT NOT NULL,
    "alt" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "sourceUpdatedAt" TIMESTAMP(3),
    CONSTRAINT "RoomPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncRun" (
    "id" TEXT NOT NULL,
    "status" "SyncRunStatus" NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "totalPages" INTEGER,
    "fetchedPages" INTEGER NOT NULL DEFAULT 0,
    "buildingsUpserted" INTEGER NOT NULL DEFAULT 0,
    "roomsUpserted" INTEGER NOT NULL DEFAULT 0,
    "roomsSoftDeleted" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    CONSTRAINT "SyncRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Building_externalBuildingId_key" ON "Building"("externalBuildingId");
CREATE INDEX "Building_lat_lng_idx" ON "Building"("lat", "lng");
CREATE INDEX "Building_builtDate_idx" ON "Building"("builtDate");
CREATE UNIQUE INDEX "Room_externalRoomId_key" ON "Room"("externalRoomId");
CREATE INDEX "Room_buildingId_idx" ON "Room"("buildingId");
CREATE INDEX "Room_isActive_firstSeenAt_idx" ON "Room"("isActive", "firstSeenAt");
CREATE INDEX "Room_isActive_totalMonthlyCost_idx" ON "Room"("isActive", "totalMonthlyCost");
CREATE INDEX "Room_isActive_area_idx" ON "Room"("isActive", "area");
CREATE INDEX "Room_isActive_floorPlan_idx" ON "Room"("isActive", "floorPlan");
CREATE INDEX "Room_sourceUpdatedAt_idx" ON "Room"("sourceUpdatedAt");
CREATE INDEX "Access_buildingId_idx" ON "Access"("buildingId");
CREATE INDEX "Access_buildingId_minutesOfWalkingStation_idx" ON "Access"("buildingId", "minutesOfWalkingStation");
CREATE INDEX "BuildingPhoto_buildingId_idx" ON "BuildingPhoto"("buildingId");
CREATE INDEX "RoomPhoto_roomId_idx" ON "RoomPhoto"("roomId");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- AddForeignKey
ALTER TABLE "Room" ADD CONSTRAINT "Room_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "Building"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Access" ADD CONSTRAINT "Access_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "Building"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BuildingPhoto" ADD CONSTRAINT "BuildingPhoto_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "Building"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoomPhoto" ADD CONSTRAINT "RoomPhoto_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
