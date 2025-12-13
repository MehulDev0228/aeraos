import { prisma } from '../db.js';
import { INTEGRATION_PROVIDERS } from './registry.js';

export async function syncIntegrationProviders(): Promise<void> {
  for (const p of INTEGRATION_PROVIDERS) {
    await prisma.integrationProvider.upsert({
      where: { key: p.key },
      update: {
        displayName: p.displayName,
        oauthType: p.oauthType,
        scopes: p.scopesSupported
      },
      create: {
        key: p.key,
        displayName: p.displayName,
        oauthType: p.oauthType,
        scopes: p.scopesSupported
      }
    });
  }
}
