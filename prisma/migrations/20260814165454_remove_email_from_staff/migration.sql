/*
  Warnings:

  - You are about to drop the column `email` on the `Staff` table. All the data in the column will be lost.
  - Made the column `photoPath` on table `Staff` required. This step will fail if there are existing NULL values in that column.
  - Made the column `publicId` on table `Staff` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "Staff_email_key";

-- AlterTable
ALTER TABLE "Staff" DROP COLUMN "email",
ALTER COLUMN "photoPath" SET NOT NULL,
ALTER COLUMN "publicId" SET NOT NULL;
