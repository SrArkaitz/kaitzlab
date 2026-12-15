-- CreateTable
CREATE TABLE "Aficion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "imagen" TEXT,
    "alt" TEXT NOT NULL DEFAULT '',
    "url" TEXT,
    "urlTexto" TEXT,
    "orden" INTEGER NOT NULL
);
