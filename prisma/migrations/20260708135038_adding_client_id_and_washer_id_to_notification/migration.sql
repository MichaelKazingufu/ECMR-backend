/*
  Warnings:

  - You are about to drop the column `userId` on the `Notification` table. All the data in the column will be lost.
  - Added the required column `WasherId` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `clientId` to the `Notification` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_userId_fkey";

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "userId",
ADD COLUMN     "WasherId" INTEGER NOT NULL,
ADD COLUMN     "clientId" INTEGER NOT NULL;
