/*
  Warnings:

  - You are about to drop the column `imageId` on the `Partner` table. All the data in the column will be lost.
  - Added the required column `image` to the `Partner` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Partner" DROP CONSTRAINT "Partner_imageId_fkey";

-- DropIndex
DROP INDEX "Partner_imageId_key";

-- AlterTable
ALTER TABLE "Partner" DROP COLUMN "imageId",
ADD COLUMN     "image" TEXT NOT NULL;
