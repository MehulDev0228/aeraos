-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_InstalledAgent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'installed',
    "installedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InstalledAgent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InstalledAgent_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "AgentCatalog" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_InstalledAgent" ("agentId", "id", "installedAt", "status", "userId") SELECT "agentId", "id", "installedAt", "status", "userId" FROM "InstalledAgent";
DROP TABLE "InstalledAgent";
ALTER TABLE "new_InstalledAgent" RENAME TO "InstalledAgent";
CREATE INDEX "InstalledAgent_userId_idx" ON "InstalledAgent"("userId");
CREATE INDEX "InstalledAgent_agentId_idx" ON "InstalledAgent"("agentId");
CREATE UNIQUE INDEX "InstalledAgent_userId_agentId_key" ON "InstalledAgent"("userId", "agentId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
