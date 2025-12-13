import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.string().optional().default('development'),
  PORT: z.coerce.number().int().positive().default(8787),
  HOST: z.string().default('0.0.0.0'),

  CORS_ORIGINS: z.string().optional().default(''),

  DATABASE_URL: z.string().min(1),

  ACCESS_TOKEN_SECRET: z.string().min(16),
  REFRESH_TOKEN_PEPPER: z.string().min(16),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(60 * 60 * 24 * 30),

  // Layer 4: encryption + integration OAuth
  TOKEN_ENCRYPTION_KEY: z.string().min(16),
  INTEGRATION_STATE_SECRET: z.string().min(16),

  GMAIL_OAUTH_CLIENT_ID: z.string().optional(),
  GMAIL_OAUTH_CLIENT_SECRET: z.string().optional(),
  GMAIL_OAUTH_CALLBACK_URL: z.string().url().optional(),

  NOTION_OAUTH_CLIENT_ID: z.string().optional(),
  NOTION_OAUTH_CLIENT_SECRET: z.string().optional(),
  NOTION_OAUTH_CALLBACK_URL: z.string().url().optional(),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().url().optional(),

  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GITHUB_CALLBACK_URL: z.string().url().optional(),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),

  POST_AUTH_REDIRECT_URL: z.string().url().optional()
});

export type AppConfig = z.infer<typeof envSchema> & {
  CORS_ORIGIN_LIST: string[];
};

export function loadConfig(): AppConfig {
  const parsed = envSchema.parse(process.env);
  const CORS_ORIGIN_LIST = parsed.CORS_ORIGINS
    ? parsed.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return {
    ...parsed,
    CORS_ORIGIN_LIST
  };
}
