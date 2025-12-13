-- CreateTable
CREATE TABLE "AgentCatalog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "shortTagline" TEXT NOT NULL,
    "requiredIntegrations" JSONB NOT NULL,
    "creatorId" TEXT,
    "version" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentCatalog_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InstalledAgent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'installed',
    "installedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InstalledAgent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InstalledAgent_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "AgentCatalog" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AgentCatalog_isPublished_idx" ON "AgentCatalog"("isPublished");

-- CreateIndex
CREATE INDEX "AgentCatalog_creatorId_idx" ON "AgentCatalog"("creatorId");

-- CreateIndex
CREATE INDEX "InstalledAgent_userId_idx" ON "InstalledAgent"("userId");

-- CreateIndex
CREATE INDEX "InstalledAgent_agentId_idx" ON "InstalledAgent"("agentId");

-- CreateIndex
CREATE UNIQUE INDEX "InstalledAgent_userId_agentId_key" ON "InstalledAgent"("userId", "agentId");
