/*
  Warnings:

  - You are about to drop the column `content` on the `Staff` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Staff` table. All the data in the column will be lost.
  - You are about to drop the column `watsapp` on the `Staff` table. All the data in the column will be lost.
  - Added the required column `whatsapp` to the `Staff` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Staff" DROP COLUMN "content",
DROP COLUMN "name",
DROP COLUMN "watsapp",
ADD COLUMN     "whatsapp" TEXT NOT NULL;
