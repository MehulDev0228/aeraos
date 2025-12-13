-- CreateTable
CREATE TABLE "AgentExecution" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "installedAgentId" TEXT NOT NULL,
    "agentDefinitionId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "triggerType" TEXT NOT NULL,
    "startedAt" DATETIME,
    "finishedAt" DATETIME,
    "error" TEXT,
    "output" JSONB,
    "logs" JSONB NOT NULL,
    CONSTRAINT "AgentExecution_installedAgentId_fkey" FOREIGN KEY ("installedAgentId") REFERENCES "InstalledAgent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AgentExecution_agentDefinitionId_fkey" FOREIGN KEY ("agentDefinitionId") REFERENCES "AgentDefinition" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AgentExecution_installedAgentId_idx" ON "AgentExecution"("installedAgentId");

-- CreateIndex
CREATE INDEX "AgentExecution_agentDefinitionId_idx" ON "AgentExecution"("agentDefinitionId");

-- CreateIndex
CREATE INDEX "AgentExecution_status_idx" ON "AgentExecution"("status");

-- CreateIndex
CREATE INDEX "AgentExecution_startedAt_idx" ON "AgentExecution"("startedAt");
