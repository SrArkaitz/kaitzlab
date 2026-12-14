-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Perfil" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "nombre" TEXT NOT NULL,
    "titular" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "sobreMi" TEXT NOT NULL DEFAULT '',
    "telefono" TEXT NOT NULL DEFAULT '',
    "ubicacion" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "enlaces" JSONB NOT NULL
);
INSERT INTO "new_Perfil" ("email", "enlaces", "id", "nombre", "resumen", "sobreMi", "titular", "ubicacion") SELECT "email", "enlaces", "id", "nombre", "resumen", "sobreMi", "titular", "ubicacion" FROM "Perfil";
DROP TABLE "Perfil";
ALTER TABLE "new_Perfil" RENAME TO "Perfil";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
