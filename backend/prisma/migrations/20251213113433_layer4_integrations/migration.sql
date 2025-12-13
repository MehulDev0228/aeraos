-- CreateTable
CREATE TABLE "IntegrationProvider" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "oauthType" TEXT NOT NULL,
    "scopes" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "UserIntegration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "providerKey" TEXT NOT NULL,
    "accessTokenEnc" TEXT NOT NULL,
    "refreshTokenEnc" TEXT,
    "scopesGranted" JSONB NOT NULL,
    "connectedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" DATETIME,
    CONSTRAINT "UserIntegration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserIntegration_providerKey_fkey" FOREIGN KEY ("providerKey") REFERENCES "IntegrationProvider" ("key") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AgentIntegrationGrant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "installedAgentId" TEXT NOT NULL,
    "providerKey" TEXT NOT NULL,
    "scopesUsed" JSONB NOT NULL,
    "grantedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentIntegrationGrant_installedAgentId_fkey" FOREIGN KEY ("installedAgentId") REFERENCES "InstalledAgent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AgentIntegrationGrant_providerKey_fkey" FOREIGN KEY ("providerKey") REFERENCES "IntegrationProvider" ("key") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "IntegrationProvider_key_key" ON "IntegrationProvider"("key");

-- CreateIndex
CREATE INDEX "UserIntegration_userId_idx" ON "UserIntegration"("userId");

-- CreateIndex
CREATE INDEX "UserIntegration_providerKey_idx" ON "UserIntegration"("providerKey");

-- CreateIndex
CREATE UNIQUE INDEX "UserIntegration_userId_providerKey_key" ON "UserIntegration"("userId", "providerKey");

-- CreateIndex
CREATE INDEX "AgentIntegrationGrant_installedAgentId_idx" ON "AgentIntegrationGrant"("installedAgentId");

-- CreateIndex
CREATE INDEX "AgentIntegrationGrant_providerKey_idx" ON "AgentIntegrationGrant"("providerKey");

-- CreateIndex
CREATE UNIQUE INDEX "AgentIntegrationGrant_installedAgentId_providerKey_key" ON "AgentIntegrationGrant"("installedAgentId", "providerKey");
