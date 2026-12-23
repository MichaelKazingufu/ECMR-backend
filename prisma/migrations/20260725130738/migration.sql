/*
  Warnings:

  - The values [VIDEO] on the enum `PostType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `photoCredit` on the `Image` table. All the data in the column will be lost.
  - Added the required column `contentType` to the `Post` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ContentType" AS ENUM ('TEXT', 'VIDEO');

-- AlterEnum
BEGIN;
CREATE TYPE "PostType_new" AS ENUM ('INTERNAL', 'EXTERNAL');
ALTER TABLE "Post" ALTER COLUMN "type" TYPE "PostType_new" USING ("type"::text::"PostType_new");
ALTER TYPE "PostType" RENAME TO "PostType_old";
ALTER TYPE "PostType_new" RENAME TO "PostType";
DROP TYPE "public"."PostType_old";
COMMIT;

-- DropIndex
DROP INDEX "Post_title_status_type_authorId_categoryId_idx";

-- AlterTable
ALTER TABLE "Image" DROP COLUMN "photoCredit";

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "contentType" "ContentType" NOT NULL,
ADD COLUMN     "coverImage" TEXT;

-- CreateIndex
CREATE INDEX "Post_title_status_type_authorId_categoryId_contentType_idx" ON "Post"("title", "status", "type", "authorId", "categoryId", "contentType");
