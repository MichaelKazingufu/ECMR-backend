/*
  Warnings:

  - You are about to drop the column `content` on the `NewsletterSubscriber` table. All the data in the column will be lost.
  - You are about to drop the column `link` on the `NewsletterSubscriber` table. All the data in the column will be lost.
  - You are about to drop the column `subject` on the `NewsletterSubscriber` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NewsletterSubscriber" DROP COLUMN "content",
DROP COLUMN "link",
DROP COLUMN "subject";
