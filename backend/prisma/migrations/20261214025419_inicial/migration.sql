-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Perfil" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "nombre" TEXT NOT NULL,
    "titular" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "ubicacion" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "enlaces" JSONB NOT NULL
);

-- CreateTable
CREATE TABLE "Experiencia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "puesto" TEXT NOT NULL,
    "empresa" TEXT NOT NULL,
    "ubicacion" TEXT,
    "inicio" TEXT NOT NULL,
    "fin" TEXT,
    "descripcion" TEXT NOT NULL,
    "tecnologias" JSONB NOT NULL,
    "otra" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Formacion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "centro" TEXT NOT NULL,
    "inicio" TEXT NOT NULL,
    "fin" TEXT,
    "orden" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Habilidad" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "categoria" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Certificacion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "centro" TEXT,
    "anio" TEXT,
    "orden" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Idioma" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "nivel" TEXT NOT NULL,
    "orden" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
