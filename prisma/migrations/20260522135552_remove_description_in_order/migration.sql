/*
  Warnings:

  - You are about to drop the column `automibile` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Order` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "automibile",
DROP COLUMN "description";
