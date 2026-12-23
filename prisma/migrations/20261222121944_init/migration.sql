/*
  Warnings:

  - You are about to drop the column `PostType` on the `Post` table. All the data in the column will be lost.
  - Added the required column `postType` to the `Post` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Post" DROP COLUMN "PostType",
ADD COLUMN     "postType" "PostType" NOT NULL;
