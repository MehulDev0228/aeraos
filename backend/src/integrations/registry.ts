export type ProviderKey = 'gmail' | 'notion' | 'x' | 'youtube';

export type OAuthType = 'oauth2' | 'apiKey';

export interface IntegrationProviderSpec {
  key: ProviderKey;
  displayName: string;
  oauthType: OAuthType;
  scopesSupported: string[];
}

export const INTEGRATION_PROVIDERS: IntegrationProviderSpec[] = [
  {
    key: 'gmail',
    displayName: 'Gmail',
    oauthType: 'oauth2',
    scopesSupported: [
      // Minimal read-only scope
      'https://www.googleapis.com/auth/gmail.readonly',
      // Expanded scopes (not required in Layer 4, but declared for future)
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/gmail.send'
    ]
  },
  {
    key: 'notion',
    displayName: 'Notion',
    oauthType: 'oauth2',
    // Notion doesn't use Google-style scopes, but we still model least-privilege labels.
    scopesSupported: ['read', 'write']
  },
  {
    key: 'x',
    displayName: 'X (Twitter)',
    oauthType: 'oauth2',
    scopesSupported: ['read', 'write']
  },
  {
    key: 'youtube',
    displayName: 'YouTube',
    oauthType: 'oauth2',
    scopesSupported: ['read', 'upload']
  }
];

export function providerFromTool(tool: string): ProviderKey | null {
  const prefix = tool.split('.', 1)[0]?.toLowerCase();
  if (prefix === 'gmail') return 'gmail';
  if (prefix === 'notion') return 'notion';
  if (prefix === 'x' || prefix === 'twitter') return 'x';
  if (prefix === 'youtube') return 'youtube';
  return null;
}

// Deterministic tool -> scopes mapping. This is intentionally explicit.
export function scopesForTool(tool: string): { provider: ProviderKey; scopes: string[] } | null {
  const p = providerFromTool(tool);
  if (!p) return null;

  switch (p) {
    case 'gmail': {
      // gmail.read -> readonly, gmail.send -> send, gmail.modify -> modify
      if (tool === 'gmail.read') {
        return { provider: 'gmail', scopes: ['https://www.googleapis.com/auth/gmail.readonly'] };
      }
      if (tool === 'gmail.send') {
        return { provider: 'gmail', scopes: ['https://www.googleapis.com/auth/gmail.send'] };
      }
      if (tool === 'gmail.modify') {
        return { provider: 'gmail', scopes: ['https://www.googleapis.com/auth/gmail.modify'] };
      }

      // Default safe fallback: readonly
      return { provider: 'gmail', scopes: ['https://www.googleapis.com/auth/gmail.readonly'] };
    }

    case 'notion': {
      if (tool === 'notion.read') return { provider: 'notion', scopes: ['read'] };
      if (tool === 'notion.write') return { provider: 'notion', scopes: ['write'] };
      return { provider: 'notion', scopes: ['read'] };
    }

    case 'x': {
      if (tool === 'x.read' || tool === 'twitter.read') return { provider: 'x', scopes: ['read'] };
      if (tool === 'x.write' || tool === 'twitter.write') return { provider: 'x', scopes: ['write'] };
      return { provider: 'x', scopes: ['read'] };
    }

    case 'youtube': {
      if (tool === 'youtube.read') return { provider: 'youtube', scopes: ['read'] };
      if (tool === 'youtube.upload') return { provider: 'youtube', scopes: ['upload'] };
      return { provider: 'youtube', scopes: ['read'] };
    }
  }
}
