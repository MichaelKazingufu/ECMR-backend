/*
  Warnings:

  - You are about to drop the column `type` on the `Post` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Post_title_status_type_authorId_categoryId_contentType_idx";

-- AlterTable
ALTER TABLE "Post" DROP COLUMN "type";

-- DropEnum
DROP TYPE "PostType";

-- CreateIndex
CREATE INDEX "Post_title_status_authorId_categoryId_contentType_idx" ON "Post"("title", "status", "authorId", "categoryId", "contentType");
