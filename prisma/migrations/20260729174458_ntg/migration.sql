/*
  Warnings:

  - Made the column `publishedAt` on table `Post` required. This step will fail if there are existing NULL values in that column.
  - Made the column `slug` on table `Post` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Post" ALTER COLUMN "publishedAt" SET NOT NULL,
ALTER COLUMN "slug" SET NOT NULL;
