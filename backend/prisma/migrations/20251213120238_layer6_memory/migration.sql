-- CreateTable
CREATE TABLE "AgentMemory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "installedAgentId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AgentMemory_installedAgentId_fkey" FOREIGN KEY ("installedAgentId") REFERENCES "InstalledAgent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExecutionMemoryWrite" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "executionId" TEXT NOT NULL,
    "installedAgentId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "writtenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExecutionMemoryWrite_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "AgentExecution" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExecutionMemoryWrite_installedAgentId_fkey" FOREIGN KEY ("installedAgentId") REFERENCES "InstalledAgent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AgentMemory_installedAgentId_idx" ON "AgentMemory"("installedAgentId");

-- CreateIndex
CREATE UNIQUE INDEX "AgentMemory_installedAgentId_key_key" ON "AgentMemory"("installedAgentId", "key");

-- CreateIndex
CREATE INDEX "ExecutionMemoryWrite_executionId_idx" ON "ExecutionMemoryWrite"("executionId");

-- CreateIndex
CREATE INDEX "ExecutionMemoryWrite_installedAgentId_idx" ON "ExecutionMemoryWrite"("installedAgentId");

-- CreateIndex
CREATE INDEX "ExecutionMemoryWrite_writtenAt_idx" ON "ExecutionMemoryWrite"("writtenAt");
