/*
  Warnings:

  - The values [TEXT] on the enum `ContentType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `title` on the `Staff` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Staff` table. All the data in the column will be lost.
  - You are about to drop the column `whatsapp` on the `Staff` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[email]` on the table `Staff` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `Staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `Staff` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ContentType_new" AS ENUM ('PUBLICATION', 'PRESSE', 'VIDEO');
ALTER TABLE "Post" ALTER COLUMN "contentType" TYPE "ContentType_new" USING ("contentType"::text::"ContentType_new");
ALTER TYPE "ContentType" RENAME TO "ContentType_old";
ALTER TYPE "ContentType_new" RENAME TO "ContentType";
DROP TYPE "public"."ContentType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "Staff" DROP CONSTRAINT "Staff_userId_fkey";

-- DropIndex
DROP INDEX "Staff_userId_key";

-- AlterTable
ALTER TABLE "Staff" DROP COLUMN "title",
DROP COLUMN "userId",
DROP COLUMN "whatsapp",
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "facebook" TEXT,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "photoPath" TEXT,
ADD COLUMN     "role" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Staff_email_key" ON "Staff"("email");
