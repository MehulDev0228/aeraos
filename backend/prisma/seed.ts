import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Layer 4: ensure platform-owned integration registry exists.
  await prisma.integrationProvider.upsert({
    where: { key: 'gmail' },
    update: { displayName: 'Gmail', oauthType: 'oauth2', scopes: ['https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.modify', 'https://www.googleapis.com/auth/gmail.send'] },
    create: { key: 'gmail', displayName: 'Gmail', oauthType: 'oauth2', scopes: ['https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.modify', 'https://www.googleapis.com/auth/gmail.send'] }
  });
  await prisma.integrationProvider.upsert({
    where: { key: 'notion' },
    update: { displayName: 'Notion', oauthType: 'oauth2', scopes: ['read', 'write'] },
    create: { key: 'notion', displayName: 'Notion', oauthType: 'oauth2', scopes: ['read', 'write'] }
  });

  const existing = await prisma.agentCatalog.count();
  if (existing > 0) {
    // eslint-disable-next-line no-console
    console.log(`Seed skipped: AgentCatalog already has ${existing} rows.`);
    return;
  }

  const [sales, devops, fin] = await prisma.$transaction([
    prisma.agentCatalog.create({
      data: {
        name: 'SalesForce Prime',
        description: 'Autonomous outreach. Finds leads, emails them, and books meetings.',
        category: 'SALES',
        shortTagline: 'Lead gen + CRM autopilot',
        requiredIntegrations: ['Gmail', 'HubSpot', 'LinkedIn'],
        creatorId: null,
        version: '1.0.0',
        isPublished: true
      }
    }),
    prisma.agentCatalog.create({
      data: {
        name: 'DevOps Sentinel',
        description: 'Watches your servers. Fixes crashes before you wake up.',
        category: 'DEVOPS',
        shortTagline: 'Infra guard + auto-fix',
        requiredIntegrations: ['AWS', 'GitHub', 'Slack'],
        creatorId: null,
        version: '1.0.0',
        isPublished: true
      }
    }),
    prisma.agentCatalog.create({
      data: {
        name: 'FinLedger',
        description: 'Categorizes transactions and prepares P&L in real-time.',
        category: 'FINANCE',
        shortTagline: 'Auto-bookkeeping',
        requiredIntegrations: ['Stripe', 'QuickBooks', 'Bank Feeds'],
        creatorId: null,
        version: '1.0.0',
        isPublished: true
      }
    })
  ]);

  await prisma.agentDefinition.createMany({
    data: [
      {
        agentId: sales.id,
        version: '1.0.0',
        goal: 'Find qualified leads and prepare outreach drafts for review.',
        triggers: ['manual'],
        tools: ['gmail.read', 'llm.summarize'],
        constraints: ['no_sending_emails', 'read_only'],
        outputSchema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            leads: { type: 'array' }
          }
        }
      },
      {
        agentId: devops.id,
        version: '1.0.0',
        goal: 'Detect incidents and produce a remediation plan for the operator.',
        triggers: ['manual'],
        tools: ['logs.read', 'metrics.read', 'llm.summarize'],
        constraints: ['read_only', 'no_changes'],
        outputSchema: {
          type: 'object',
          properties: {
            incident_summary: { type: 'string' },
            suggested_actions: { type: 'array' }
          }
        }
      },
      {
        agentId: fin.id,
        version: '1.0.0',
        goal: 'Summarize recent transactions and flag anomalies.',
        triggers: ['manual'],
        tools: ['payments.read', 'llm.summarize'],
        constraints: ['read_only'],
        outputSchema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            anomalies: { type: 'array' }
          }
        }
      }
    ]
  });

  // eslint-disable-next-line no-console
  console.log('Seeded AgentCatalog and AgentDefinition with sample agents.');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
