-- CreateTable
CREATE TABLE "Post" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "portada" TEXT,
    "portadaAlt" TEXT NOT NULL DEFAULT '',
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "publicadoEn" DATETIME,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Etiqueta" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_EtiquetaToPost" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,
    CONSTRAINT "_EtiquetaToPost_A_fkey" FOREIGN KEY ("A") REFERENCES "Etiqueta" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_EtiquetaToPost_B_fkey" FOREIGN KEY ("B") REFERENCES "Post" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Post_slug_key" ON "Post"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Etiqueta_slug_key" ON "Etiqueta"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "_EtiquetaToPost_AB_unique" ON "_EtiquetaToPost"("A", "B");

-- CreateIndex
CREATE INDEX "_EtiquetaToPost_B_index" ON "_EtiquetaToPost"("B");
