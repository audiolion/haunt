import express from 'express';
import crypto from 'crypto';
import { createServer, Server } from 'http';
import { WebClient } from '@slack/web-api';
import { config } from '../config.js';
import { handleWebhookEvent } from './handler.js';

let server: Server | null = null;

function verifySignature(secret: string, payload: string, signature: string): boolean {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function startWebhookServer(slackClient: WebClient): void {
  const app = express();

  // Parse raw body for signature verification
  app.use('/webhook', express.raw({ type: 'application/json' }));

  app.post('/webhook', async (req, res) => {
    try {
      const signature = req.headers['x-hub-signature-256'] as string;
      const body = req.body as Buffer;

      if (!signature) {
        res.status(401).json({ error: 'Missing signature' });
        return;
      }

      if (!verifySignature(config.github.webhookSecret, body.toString(), signature)) {
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }

      const event = req.headers['x-github-event'] as string;
      const payload = JSON.parse(body.toString());

      // Process asynchronously so we respond to GitHub quickly
      handleWebhookEvent(event, payload, slackClient).catch((err) => {
        console.error('[haunt] Error processing webhook:', err);
      });

      res.status(200).json({ ok: true });
    } catch (error) {
      console.error('[haunt] Webhook endpoint error:', error);
      res.status(500).json({ error: 'Internal error' });
    }
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'haunting', timestamp: new Date().toISOString() });
  });

  server = createServer(app);
  server.listen(config.github.webhookPort);
}

export function stopWebhookServer(): void {
  if (server) {
    server.close();
    server = null;
  }
}
