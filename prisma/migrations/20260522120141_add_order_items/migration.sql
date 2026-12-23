/*
  Warnings:

  - You are about to drop the column `photoId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `photoId` on the `PaymentMethod` table. All the data in the column will be lost.
  - You are about to drop the column `photoId` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `orderId` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `photoId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Photo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ServiceDetails` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `photoPath` to the `Post` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_photoId_fkey";

-- DropForeignKey
ALTER TABLE "PaymentMethod" DROP CONSTRAINT "PaymentMethod_photoId_fkey";

-- DropForeignKey
ALTER TABLE "Post" DROP CONSTRAINT "Post_photoId_fkey";

-- DropForeignKey
ALTER TABLE "Service" DROP CONSTRAINT "Service_orderId_fkey";

-- DropForeignKey
ALTER TABLE "ServiceDetails" DROP CONSTRAINT "ServiceDetails_serviceId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_photoId_fkey";

-- DropIndex
DROP INDEX "Payment_photoId_key";

-- DropIndex
DROP INDEX "PaymentMethod_photoId_key";

-- DropIndex
DROP INDEX "Post_photoId_key";

-- DropIndex
DROP INDEX "User_photoId_key";

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "total" SET DEFAULT 0,
ALTER COLUMN "total" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "photoId",
ADD COLUMN     "photoPath" TEXT;

-- AlterTable
ALTER TABLE "PaymentMethod" DROP COLUMN "photoId",
ADD COLUMN     "photoPath" TEXT;

-- AlterTable
ALTER TABLE "Post" DROP COLUMN "photoId",
ADD COLUMN     "photoPath" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Service" DROP COLUMN "orderId";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "photoId",
ADD COLUMN     "photoPath" TEXT;

-- DropTable
DROP TABLE "Photo";

-- DropTable
DROP TABLE "ServiceDetails";

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "serviceId" INTEGER NOT NULL,
    "vehiculeId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "subTotal" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicule" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "Vehicule_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_vehiculeId_fkey" FOREIGN KEY ("vehiculeId") REFERENCES "Vehicule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
