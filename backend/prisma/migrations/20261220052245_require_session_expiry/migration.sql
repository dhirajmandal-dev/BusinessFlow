/*
  Warnings:

  - Made the column `sessionExpiresAt` on table `RefreshToken` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "RefreshToken" ALTER COLUMN "sessionExpiresAt" SET NOT NULL;
