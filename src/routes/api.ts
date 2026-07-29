import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../database';
import { JWT_SECRET, DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASS } from '../config';
import { authMiddleware } from '../middlewares/auth.middleware';
import { apiKeyMiddleware } from '../middlewares/apiKey.middleware';
import { baileysService } from '../services/baileys.service';
import { getSystemMetrics } from '../services/metrics.service';
import { createBroadcast, startBroadcast, pauseBroadcast, stopBroadcast } from '../services/broadcast.service';
import { pluginManager } from '../services/plugin.service';
import { dispatchWebhook } from '../services/webhook.service';
import { getRecentLogs, addLog } from '../helpers/logger';

const router = Router();

// ==================== AUTH ROUTES ====================

router.post('/auth/login', (req: Request, res: Response) => {
  const { username, password, remember } = req.body;

  if (username === DEFAULT_ADMIN_USER && password === DEFAULT_ADMIN_PASS) {
    const token = jwt.sign({ username, role: 'admin' }, JWT_SECRET, {
      expiresIn: remember ? '30d' : '24h'
    });
    addLog('info', `Admin login successful (${username})`);
    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { username, role: 'admin' }
    });
  }

  addLog('warning', `Failed login attempt for user: ${username}`);
  return res.status(401).json({ success: false, error: 'Invalid username or password' });
});

router.get('/auth/me', authMiddleware, (req: any, res: Response) => {
  return res.json({ success: true, user: req.user });
});

// ==================== SYSTEM MONITORING & STATUS ====================

router.get('/status', (req: Request, res: Response) => {
  const metrics = getSystemMetrics();
  res.json({
    success: true,
    status: 'ONLINE',
    app: 'Watsdor WhatsApp Gateway',
    timestamp: new Date().toISOString(),
    metrics
  });
});

router.get('/metrics', authMiddleware, (req: Request, res: Response) => {
  res.json({ success: true, data: getSystemMetrics() });
});

// ==================== SESSION ROUTES ====================

router.get('/sessions', (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('sessions') });
});

router.post('/session/create', async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    const session = await baileysService.createSession(name);
    res.json({ success: true, message: 'Session created successfully', data: session });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/session/scan', async (req: Request, res: Response) => {
  try {
    const { sessionId, phone } = req.body;
    const session = await baileysService.simulateScanQR(sessionId, phone);
    res.json({ success: true, message: 'Session connected successfully', data: session });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/session/restart', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.body;
    const session = await baileysService.restartSession(sessionId);
    res.json({ success: true, message: 'Session restart initiated', data: session });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/session/rename', async (req: Request, res: Response) => {
  try {
    const { sessionId, name } = req.body;
    const session = await baileysService.renameSession(sessionId, name);
    res.json({ success: true, message: 'Session renamed', data: session });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/session/delete', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.body;
    await baileysService.deleteSession(sessionId);
    res.json({ success: true, message: 'Session deleted successfully' });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// ==================== SEND MESSAGE REST API (API KEY PROTECTED OR UI BINDING) ====================

router.post('/send/text', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, text, message } = req.body;
    const content = text || message;
    if (!to || !content) {
      return res.status(400).json({ success: false, error: 'Missing required parameters: "to" and "text"' });
    }
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'text',
      content
    });
    res.json({ success: true, message: 'Text message queued & sent', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/image', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, mediaUrl, image, caption } = req.body;
    const url = mediaUrl || image;
    if (!to || !url) {
      return res.status(400).json({ success: false, error: 'Missing required parameters: "to" and "mediaUrl"' });
    }
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'image',
      content: caption || 'Image Attachment',
      mediaUrl: url,
      caption
    });
    res.json({ success: true, message: 'Image message sent successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/video', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, mediaUrl, video, caption } = req.body;
    const url = mediaUrl || video;
    if (!to || !url) {
      return res.status(400).json({ success: false, error: 'Missing parameters: "to" and "mediaUrl"' });
    }
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'video',
      content: caption || 'Video Attachment',
      mediaUrl: url,
      caption
    });
    res.json({ success: true, message: 'Video message sent successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/audio', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, mediaUrl, audio, ptt } = req.body;
    const url = mediaUrl || audio;
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: ptt ? 'voice_note' : 'audio',
      content: ptt ? '🎤 Voice Note' : '🎵 Audio Track',
      mediaUrl: url
    });
    res.json({ success: true, message: 'Audio message sent successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/sticker', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, mediaUrl } = req.body;
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'sticker',
      content: 'Sticker Attachment',
      mediaUrl
    });
    res.json({ success: true, message: 'Sticker sent successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/document', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, mediaUrl, fileName } = req.body;
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'document',
      content: fileName || 'Document.pdf',
      mediaUrl
    });
    res.json({ success: true, message: 'Document sent successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/location', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, latitude, longitude, name, address } = req.body;
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'location',
      content: `📍 ${name || 'Shared Location'}\n${address || ''}\nLat: ${latitude}, Long: ${longitude}`
    });
    res.json({ success: true, message: 'Location sent successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/poll', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, question, options } = req.body;
    const optsFormatted = Array.isArray(options) ? options.join(', ') : options;
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'poll',
      content: `📊 Poll: ${question}\nOptions: ${optsFormatted}`
    });
    res.json({ success: true, message: 'Poll created successfully', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/send/button', apiKeyMiddleware('send'), async (req: Request, res: Response) => {
  try {
    const { sessionId, to, text, buttons, footer } = req.body;
    const msg = await baileysService.sendMessage({
      sessionId,
      to,
      type: 'button',
      content: `${text}\n\nButtons: ${JSON.stringify(buttons)}\n_${footer || ''}_`
    });
    res.json({ success: true, message: 'Button message sent', data: msg });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// ==================== BROADCAST ENGINE ====================

router.get('/broadcasts', authMiddleware, (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('broadcastJobs') });
});

router.post('/broadcast', apiKeyMiddleware('broadcast'), async (req: Request, res: Response) => {
  try {
    const { name, type, targets, messageType, messageContent, mediaUrl, minDelayMs, maxDelayMs } = req.body;

    if (!targets || !Array.isArray(targets) || targets.length === 0) {
      return res.status(400).json({ success: false, error: 'Targets array is required' });
    }

    const job = createBroadcast({
      name: name || `Broadcast ${new Date().toLocaleDateString()}`,
      type: type || 'contact',
      targets,
      messageType: messageType || 'text',
      messageContent: messageContent || '',
      mediaUrl,
      minDelayMs: minDelayMs || 2000,
      maxDelayMs: maxDelayMs || 5000,
      totalTargets: targets.length
    });

    // Start background processing
    startBroadcast(job.id, async (target, mType, mContent, mUrl) => {
      const msg = await baileysService.sendMessage({
        to: target,
        type: mType as any,
        content: mContent,
        mediaUrl: mUrl
      });
      return !!msg;
    });

    res.json({ success: true, message: 'Broadcast campaign started', data: job });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.post('/broadcast/pause', authMiddleware, (req: Request, res: Response) => {
  try {
    pauseBroadcast(req.body.jobId);
    res.json({ success: true, message: 'Broadcast paused' });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/broadcast/stop', authMiddleware, (req: Request, res: Response) => {
  try {
    stopBroadcast(req.body.jobId);
    res.json({ success: true, message: 'Broadcast stopped' });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// ==================== CONTACTS & GROUPS ====================

router.get('/contacts', (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('contacts') });
});

router.post('/contact/add', authMiddleware, (req: Request, res: Response) => {
  const { name, phone } = req.body;
  const newContact = {
    id: `cnt_${Date.now()}`,
    jid: `${phone.replace(/[^0-9]/g, '')}@s.whatsapp.net`,
    name,
    phone,
    isBlocked: false,
    createdAt: new Date().toISOString()
  };
  db.update(d => d.contacts.push(newContact));
  res.json({ success: true, data: newContact });
});

router.post('/contact/block', authMiddleware, (req: Request, res: Response) => {
  const { id } = req.body;
  db.update(d => {
    const c = d.contacts.find(x => x.id === id);
    if (c) c.isBlocked = true;
  });
  res.json({ success: true, message: 'Contact blocked' });
});

router.post('/contact/unblock', authMiddleware, (req: Request, res: Response) => {
  const { id } = req.body;
  db.update(d => {
    const c = d.contacts.find(x => x.id === id);
    if (c) c.isBlocked = false;
  });
  res.json({ success: true, message: 'Contact unblocked' });
});

router.get('/groups', (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('groups') });
});

router.post('/group/create', apiKeyMiddleware('group'), (req: Request, res: Response) => {
  const { subject, description, members } = req.body;
  const newGroup = {
    id: `grp_${Date.now()}`,
    jid: `${Date.now()}@g.us`,
    subject: subject || 'New Group',
    description: description || '',
    ownerJid: '6281234567890@s.whatsapp.net',
    creationTime: new Date().toISOString(),
    membersCount: Array.isArray(members) ? members.length + 1 : 1,
    members: Array.isArray(members) ? members.map((m: string) => ({ jid: `${m}@s.whatsapp.net`, role: 'member' as const })) : [],
    inviteCode: `https://chat.whatsapp.com/inv_${Math.random().toString(36).substring(2, 10)}`
  };
  db.update(d => d.groups.unshift(newGroup));
  res.json({ success: true, message: 'Group created successfully', data: newGroup });
});

// ==================== AUTO REPLIES & WEBHOOKS ====================

router.get('/auto-reply', (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('autoReplies') });
});

router.post('/auto-reply', authMiddleware, (req: Request, res: Response) => {
  const rule = req.body;
  db.update(d => {
    if (rule.id) {
      const idx = d.autoReplies.findIndex(r => r.id === rule.id);
      if (idx !== -1) d.autoReplies[idx] = { ...d.autoReplies[idx], ...rule };
    } else {
      d.autoReplies.unshift({
        id: `reply_${Date.now()}`,
        name: rule.name || 'New Rule',
        matchType: rule.matchType || 'keyword',
        keyword: rule.keyword || 'hello',
        caseSensitive: !!rule.caseSensitive,
        responseType: rule.responseType || 'text',
        responseContent: rule.responseContent || 'Auto reply message',
        mediaUrl: rule.mediaUrl,
        isActive: rule.isActive ?? true,
        createdAt: new Date().toISOString()
      });
    }
  });
  res.json({ success: true, message: 'Auto reply rule saved' });
});

router.delete('/auto-reply/:id', authMiddleware, (req: Request, res: Response) => {
  db.update(d => {
    d.autoReplies = d.autoReplies.filter(r => r.id !== req.params.id);
  });
  res.json({ success: true, message: 'Auto reply rule deleted' });
});

router.get('/webhooks', authMiddleware, (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('webhooks') });
});

router.post('/webhook', authMiddleware, (req: Request, res: Response) => {
  const wh = req.body;
  db.update(d => {
    if (wh.id) {
      const idx = d.webhooks.findIndex(w => w.id === wh.id);
      if (idx !== -1) d.webhooks[idx] = { ...d.webhooks[idx], ...wh };
    } else {
      d.webhooks.unshift({
        id: `wh_${Date.now()}`,
        name: wh.name || 'Webhook Endpoint',
        url: wh.url,
        events: wh.events || ['messages.upsert', 'connection.update'],
        secretKey: wh.secretKey || `whsec_${Math.random().toString(36).substring(2, 10)}`,
        bearerToken: wh.bearerToken,
        isActive: wh.isActive ?? true,
        lastStatus: 200
      });
    }
  });
  res.json({ success: true, message: 'Webhook saved successfully' });
});

router.post('/webhook/test', authMiddleware, async (req: Request, res: Response) => {
  const { event, payload } = req.body;
  await dispatchWebhook(event || 'messages.upsert', payload || { test: true, message: 'Test webhook payload from Watsdor' });
  res.json({ success: true, message: 'Test webhook event dispatched' });
});

router.delete('/webhook/:id', authMiddleware, (req: Request, res: Response) => {
  db.update(d => {
    d.webhooks = d.webhooks.filter(w => w.id !== req.params.id);
  });
  res.json({ success: true, message: 'Webhook deleted' });
});

// ==================== API KEY MANAGER ====================

router.get('/api-keys', authMiddleware, (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('apiKeys') });
});

router.post('/api-key', authMiddleware, (req: Request, res: Response) => {
  const { name, permissions, rateLimitPerMin } = req.body;
  const newKey = {
    id: `ak_${Date.now()}`,
    key: `wtd_live_${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}`,
    name: name || 'API Key',
    permissions: permissions || ['send', 'read'],
    rateLimitPerMin: rateLimitPerMin || 120,
    usageCount: 0,
    isActive: true,
    createdAt: new Date().toISOString()
  };
  db.update(d => d.apiKeys.unshift(newKey));
  res.json({ success: true, message: 'API key generated', data: newKey });
});

router.post('/api-key/revoke', authMiddleware, (req: Request, res: Response) => {
  const { id } = req.body;
  db.update(d => {
    const k = d.apiKeys.find(x => x.id === id);
    if (k) k.isActive = false;
  });
  res.json({ success: true, message: 'API key revoked' });
});

// ==================== PLUGINS ====================

router.get('/plugins', authMiddleware, (req: Request, res: Response) => {
  res.json({ success: true, data: pluginManager.getPlugins() });
});

router.post('/plugin/toggle', authMiddleware, (req: Request, res: Response) => {
  const newState = pluginManager.togglePlugin(req.body.id);
  res.json({ success: true, enabled: newState });
});

router.post('/plugin/save', authMiddleware, (req: Request, res: Response) => {
  const saved = pluginManager.savePlugin(req.body);
  res.json({ success: true, message: 'Plugin saved and hot-reloaded', data: saved });
});

router.delete('/plugin/:id', authMiddleware, (req: Request, res: Response) => {
  pluginManager.deletePlugin(req.params.id);
  res.json({ success: true, message: 'Plugin deleted' });
});

// ==================== LOGS & SETTINGS ====================

router.get('/logs', authMiddleware, (req: Request, res: Response) => {
  res.json({ success: true, data: getRecentLogs() });
});

router.get('/settings', (req: Request, res: Response) => {
  res.json({ success: true, data: db.get('settings') });
});

router.post('/settings', authMiddleware, (req: Request, res: Response) => {
  db.update(d => {
    d.settings = { ...d.settings, ...req.body };
  });
  res.json({ success: true, message: 'Settings updated successfully', data: db.get('settings') });
});

export default router;
