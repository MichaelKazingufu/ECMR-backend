/*
  Warnings:

  - You are about to drop the column `watsapp` on the `Author` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Author" DROP COLUMN "watsapp",
ADD COLUMN     "whatsapp" TEXT;
