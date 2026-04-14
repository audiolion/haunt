import 'dotenv/config';

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optional(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

function optionalInt(key: string, defaultValue: number): number {
  const value = process.env[key];
  return value ? parseInt(value, 10) : defaultValue;
}

export const config = Object.freeze({
  slack: {
    botToken: required('SLACK_BOT_TOKEN'),
    appToken: required('SLACK_APP_TOKEN'),
    signingSecret: required('SLACK_SIGNING_SECRET'),
  },
  github: {
    token: optional('GITHUB_TOKEN', ''),
    webhookSecret: optional('GITHUB_WEBHOOK_SECRET', ''),
    webhookPort: optionalInt('GITHUB_WEBHOOK_PORT', 3457),
  },
  database: {
    path: optional('DATABASE_PATH', './data/haunt.db'),
  },
  escalation: {
    tier2AfterHours: optionalInt('TIER_2_AFTER_HOURS', 4),
    tier3AfterHours: optionalInt('TIER_3_AFTER_HOURS', 24),
    tier4AfterHours: optionalInt('TIER_4_AFTER_HOURS', 72),
  },
  rateLimit: {
    tier1Minutes: optionalInt('RATE_LIMIT_TIER_1_MINUTES', 120),
    tier2Minutes: optionalInt('RATE_LIMIT_TIER_2_MINUTES', 60),
    tier3Minutes: optionalInt('RATE_LIMIT_TIER_3_MINUTES', 30),
    tier4Minutes: optionalInt('RATE_LIMIT_TIER_4_MINUTES', 15),
  },
  maxRepliesPerMessage: optionalInt('MAX_REPLIES_PER_MESSAGE', 2),
});
