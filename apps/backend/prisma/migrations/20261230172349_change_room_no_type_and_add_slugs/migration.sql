/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `Hotel` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `RoomCategory` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `Hotel` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `roomNumber` on the `Room` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `slug` to the `RoomCategory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Room" DROP COLUMN "roomNumber",
ADD COLUMN     "roomNumber" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "RoomCategory" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Hotel_slug_key" ON "Hotel"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Room_hotelId_roomNumber_key" ON "Room"("hotelId", "roomNumber");

-- CreateIndex
CREATE UNIQUE INDEX "RoomCategory_slug_key" ON "RoomCategory"("slug");
