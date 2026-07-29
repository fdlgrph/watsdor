import crypto from 'crypto';
import { db } from '../database';
import { addLog } from '../helpers/logger';
import { WebhookConfig } from '../types';

export async function dispatchWebhook(eventName: string, payload: any) {
  const webhooks = db.get('webhooks').filter(w => w.isActive && (w.events.includes(eventName) || w.events.includes('*')));

  if (webhooks.length === 0) return;

  const dataString = JSON.stringify({
    event: eventName,
    timestamp: new Date().toISOString(),
    data: payload
  });

  for (const wh of webhooks) {
    try {
      const signature = crypto.createHmac('sha256', wh.secretKey || 'watsdor').update(dataString).digest('hex');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Watsdor-Event': eventName,
        'X-Watsdor-Signature': signature
      };

      if (wh.bearerToken) {
        headers['Authorization'] = `Bearer ${wh.bearerToken}`;
      }

      // Simulate webhook POST dispatch with fetch (or fallback simulated success for local sandbox)
      let status = 200;
      try {
        if (typeof fetch !== 'undefined' && wh.url.startsWith('http')) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);
          const response = await fetch(wh.url, {
            method: 'POST',
            headers,
            body: dataString,
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          status = response.status;
        }
      } catch (err) {
        status = 502; // Gateway / Connection simulated status
      }

      // Update last triggered status in DB
      db.update(d => {
        const item = d.webhooks.find(x => x.id === wh.id);
        if (item) {
          item.lastStatus = status;
          item.lastTriggeredAt = new Date().toISOString();
        }
      });

      addLog('webhook', `Webhook dispatched to ${wh.name} (${wh.url}) - Status ${status}`, {
        event: eventName,
        webhookId: wh.id,
        status
      });

    } catch (err: any) {
      addLog('error', `Webhook dispatch failed for ${wh.name}: ${err.message}`);
    }
  }
}
