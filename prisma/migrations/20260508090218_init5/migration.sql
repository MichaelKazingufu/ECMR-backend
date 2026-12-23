/*
  Warnings:

  - The `heading` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `lat` on the `User` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `long` on the `User` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "lat",
ADD COLUMN     "lat" DOUBLE PRECISION NOT NULL,
DROP COLUMN "long",
ADD COLUMN     "long" DOUBLE PRECISION NOT NULL,
DROP COLUMN "heading",
ADD COLUMN     "heading" DOUBLE PRECISION;
