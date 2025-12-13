-- CreateTable
CREATE TABLE "AgentDefinition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "agentId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "triggers" JSONB NOT NULL,
    "tools" JSONB NOT NULL,
    "constraints" JSONB NOT NULL,
    "outputSchema" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentDefinition_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "AgentCatalog" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AgentDefinition_agentId_idx" ON "AgentDefinition"("agentId");

-- CreateIndex
CREATE INDEX "AgentDefinition_createdAt_idx" ON "AgentDefinition"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AgentDefinition_agentId_version_key" ON "AgentDefinition"("agentId", "version");
