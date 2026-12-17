-- CreateTable
CREATE TABLE "Cambio" (
    "apartado" TEXT NOT NULL PRIMARY KEY,
    "fecha" DATETIME NOT NULL
);

-- Punto de partida: la ficha más reciente de cada apartado. De CV y Sobre mí no hay fecha anterior.
INSERT INTO "Cambio" ("apartado", "fecha") SELECT 'proyectos', MAX("actualizadoEn") FROM "Proyecto" HAVING COUNT(*) > 0;
INSERT INTO "Cambio" ("apartado", "fecha") SELECT 'blog', MAX("actualizadoEn") FROM "Post" HAVING COUNT(*) > 0;
INSERT INTO "Cambio" ("apartado", "fecha") SELECT 'ocio', MAX("actualizadoEn") FROM "Ocio" HAVING COUNT(*) > 0;
