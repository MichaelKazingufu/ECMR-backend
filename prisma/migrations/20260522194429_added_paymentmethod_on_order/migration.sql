/*
  Warnings:

  - A unique constraint covering the columns `[payementMethodId]` on the table `Order` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `payementMethodId` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "payementMethodId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Order_payementMethodId_key" ON "Order"("payementMethodId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_payementMethodId_fkey" FOREIGN KEY ("payementMethodId") REFERENCES "PaymentMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
