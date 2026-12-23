/*
  Warnings:

  - Made the column `attemps` on table `Otp` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Otp" ALTER COLUMN "attemps" SET NOT NULL,
ALTER COLUMN "attemps" DROP DEFAULT;
