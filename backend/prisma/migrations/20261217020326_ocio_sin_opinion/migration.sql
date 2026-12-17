/*
  Warnings:

  - You are about to drop the column `opinion` on the `Ocio` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Ocio" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "dato" TEXT,
    "contenido" TEXT NOT NULL,
    "imagenes" JSONB NOT NULL,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);
INSERT INTO "new_Ocio" ("actualizadoEn", "contenido", "creadoEn", "dato", "id", "imagenes", "orden", "publicado", "resumen", "slug", "tipo", "titulo") SELECT "actualizadoEn", "contenido", "creadoEn", "dato", "id", "imagenes", "orden", "publicado", "resumen", "slug", "tipo", "titulo" FROM "Ocio";
DROP TABLE "Ocio";
ALTER TABLE "new_Ocio" RENAME TO "Ocio";
CREATE UNIQUE INDEX "Ocio_slug_key" ON "Ocio"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
