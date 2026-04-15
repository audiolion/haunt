import { createApp } from './slack/app';
import { initDatabase, closeDatabase } from './db/database';
import { registerMentionListener } from './slack/listeners/mention';
import { registerMessageListener } from './slack/listeners/message';
import { registerCommands } from './slack/listeners/commands';
import { registerActionListeners } from './slack/listeners/actions';
import { startWebhookServer, stopWebhookServer } from './github/server';
import { config } from './config';

async function main() {
  console.log(':ghost: Haunt is stirring...');

  // Initialize database
  initDatabase();
  console.log('[haunt] Database initialized');

  // Create Slack app
  const app = createApp();

  // Register listeners
  registerMentionListener(app);
  registerMessageListener(app);
  registerCommands(app);
  registerActionListeners(app);
  console.log('[haunt] Slack listeners registered');

  // Start GitHub webhook server if configured
  if (config.github.webhookSecret) {
    startWebhookServer(app.client);
    console.log(`[haunt] GitHub webhook server listening on port ${config.github.webhookPort}`);
  } else {
    console.log('[haunt] GitHub webhook secret not configured, skipping webhook server');
  }

  // Start Slack app
  await app.start();
  console.log(':ghost: Haunt is awake and listening for souls to torment...');

  // Graceful shutdown
  const shutdown = async () => {
    console.log('\n[haunt] The spirits retreat to the shadows...');
    stopWebhookServer();
    await app.stop();
    closeDatabase();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('[haunt] Fatal error during startup:', error);
  process.exit(1);
});
