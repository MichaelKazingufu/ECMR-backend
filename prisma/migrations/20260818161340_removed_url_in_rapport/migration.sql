/*
  Warnings:

  - You are about to drop the column `url` on the `Rapport` table. All the data in the column will be lost.
  - You are about to drop the column `publicUrl` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Rapport" DROP COLUMN "url";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "publicUrl";
