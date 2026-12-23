/*
  Warnings:

  - Made the column `sexe` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `lat` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `long` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `heading` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_photoId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_statusId_fkey";

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "sexe" SET NOT NULL,
ALTER COLUMN "lat" SET NOT NULL,
ALTER COLUMN "long" SET NOT NULL,
ALTER COLUMN "heading" SET NOT NULL,
ALTER COLUMN "statusId" DROP NOT NULL,
ALTER COLUMN "photoId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_photoId_fkey" FOREIGN KEY ("photoId") REFERENCES "Photo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "Status"("id") ON DELETE SET NULL ON UPDATE CASCADE;
