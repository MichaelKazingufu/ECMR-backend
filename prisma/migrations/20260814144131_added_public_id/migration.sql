/*
  Warnings:

  - You are about to drop the column `photPathPublicUrl` on the `Staff` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Staff" DROP COLUMN "photPathPublicUrl",
ADD COLUMN     "publicId" TEXT;
