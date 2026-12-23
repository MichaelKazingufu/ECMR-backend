/*
  Warnings:

  - You are about to drop the column `desc` on the `Notification` table. All the data in the column will be lost.
  - Added the required column `body` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cancelledBy` to the `Notification` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "desc",
ADD COLUMN     "body" TEXT NOT NULL,
ADD COLUMN     "cancelledBy" INTEGER NOT NULL,
ADD COLUMN     "isRead" BOOLEAN NOT NULL DEFAULT false;
