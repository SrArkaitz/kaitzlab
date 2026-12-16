-- CreateTable
CREATE TABLE "Ocio" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "dato" TEXT,
    "opinion" TEXT,
    "contenido" TEXT NOT NULL,
    "imagenes" JSONB NOT NULL,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Ocio_slug_key" ON "Ocio"("slug");
