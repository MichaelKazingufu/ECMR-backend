/*
  Warnings:

  - You are about to drop the column `reasonId` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the `AccountDeletion` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OrderCancellation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Reason` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "AccountDeletion" DROP CONSTRAINT "AccountDeletion_reasonId_fkey";

-- DropForeignKey
ALTER TABLE "AccountDeletion" DROP CONSTRAINT "AccountDeletion_userId_fkey";

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_reasonId_fkey";

-- DropIndex
DROP INDEX "Order_reasonId_key";

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "reasonId",
ADD COLUMN     "reason" TEXT;

-- DropTable
DROP TABLE "AccountDeletion";

-- DropTable
DROP TABLE "OrderCancellation";

-- DropTable
DROP TABLE "Reason";
