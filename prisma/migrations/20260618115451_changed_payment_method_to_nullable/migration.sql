-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_payementMethodId_fkey";

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "payementMethodId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_payementMethodId_fkey" FOREIGN KEY ("payementMethodId") REFERENCES "PaymentMethod"("id") ON DELETE SET NULL ON UPDATE CASCADE;
