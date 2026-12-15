-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Proyecto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "tecnologias" JSONB NOT NULL,
    "urlRepo" TEXT,
    "urlDemo" TEXT,
    "imagenes" JSONB NOT NULL,
    "destacado" BOOLEAN NOT NULL DEFAULT false,
    "juego" BOOLEAN NOT NULL DEFAULT false,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);
INSERT INTO "new_Proyecto" ("actualizadoEn", "contenido", "creadoEn", "destacado", "id", "imagenes", "orden", "publicado", "resumen", "slug", "tecnologias", "titulo", "urlDemo", "urlRepo") SELECT "actualizadoEn", "contenido", "creadoEn", "destacado", "id", "imagenes", "orden", "publicado", "resumen", "slug", "tecnologias", "titulo", "urlDemo", "urlRepo" FROM "Proyecto";
DROP TABLE "Proyecto";
ALTER TABLE "new_Proyecto" RENAME TO "Proyecto";
CREATE UNIQUE INDEX "Proyecto_slug_key" ON "Proyecto"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
