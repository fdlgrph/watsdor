import fs from 'fs';
import { DB_FILE } from '../config';
import {
  WASession, WAContact, WAGroup, BroadcastJob,
  AutoReplyRule, WebhookConfig, ApiKeyConfig,
  WatsdorPlugin, GatewaySettings, WAMessage
} from '../types';

export interface DatabaseSchema {
  sessions: WASession[];
  contacts: WAContact[];
  groups: WAGroup[];
  broadcastJobs: BroadcastJob[];
  autoReplies: AutoReplyRule[];
  webhooks: WebhookConfig[];
  apiKeys: ApiKeyConfig[];
  plugins: WatsdorPlugin[];
  settings: GatewaySettings;
  messages: WAMessage[];
}

const defaultSettings: GatewaySettings = {
  companyName: 'Watsdor Gateway',
  logoUrl: 'https://images.unsplash.com/photo-1614680376593-902f749f7112?w=120&auto=format&fit=crop&q=80',
  faviconUrl: '/favicon.ico',
  theme: 'dark',
  timezone: 'Asia/Jakarta',
  language: 'id',
  defaultWebhookUrl: 'https://api.example.com/webhook/watsdor',
  defaultDelayMs: 3000,
  mediaCompression: true,
  autoReconnect: true,
  maxSessionsLimit: 10
};

const initialData: DatabaseSchema = {
  sessions: [
    {
      id: 'default-session',
      name: 'Primary Gateway',
      phone: '6281234567890',
      pushName: 'Watsdor Official',
      status: 'CONNECTED',
      battery: 98,
      platform: 'Linux / WhatsApp Web (Baileys)',
      lastSeen: new Date().toISOString(),
      pingMs: 24,
      uptimeSeconds: 84200,
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  contacts: [
    {
      id: 'cnt_1',
      jid: '6281122334455@s.whatsapp.net',
      name: 'Budi Santoso',
      phone: '6281122334455',
      isBlocked: false,
      about: 'Available for API queries',
      createdAt: new Date().toISOString()
    },
    {
      id: 'cnt_2',
      jid: '6285566778899@s.whatsapp.net',
      name: 'Siti Rahma',
      phone: '6285566778899',
      isBlocked: false,
      about: 'Busy',
      createdAt: new Date().toISOString()
    },
    {
      id: 'cnt_3',
      jid: '6289988776655@s.whatsapp.net',
      name: 'Spam Sender Demo',
      phone: '6289988776655',
      isBlocked: true,
      about: 'Blocked contact test',
      createdAt: new Date().toISOString()
    }
  ],
  groups: [
    {
      id: 'grp_1',
      jid: '1203630291029381@g.us',
      subject: 'Developer Community Indonesia',
      description: 'Grup Diskusi WhatsApp Gateway & Baileys Platform',
      ownerJid: '6281234567890@s.whatsapp.net',
      creationTime: new Date(Date.now() - 86400000 * 30).toISOString(),
      membersCount: 42,
      inviteCode: 'https://chat.whatsapp.com/ExAmPlEInViTe123',
      members: [
        { jid: '6281234567890@s.whatsapp.net', role: 'admin', name: 'Watsdor Bot' },
        { jid: '6281122334455@s.whatsapp.net', role: 'member', name: 'Budi Santoso' },
        { jid: '6285566778899@s.whatsapp.net', role: 'member', name: 'Siti Rahma' }
      ]
    }
  ],
  broadcastJobs: [],
  autoReplies: [
    {
      id: 'reply_1',
      name: 'Auto Welcome & Info',
      matchType: 'keyword',
      keyword: 'info',
      caseSensitive: false,
      responseType: 'text',
      responseContent: 'Halo! Terima kasih telah menghubungi Watsdor WhatsApp Gateway. Balas *MENU* untuk melihat daftar layanan.',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'reply_2',
      name: 'Price Catalog Reply',
      matchType: 'contains',
      keyword: 'harga',
      caseSensitive: false,
      responseType: 'text',
      responseContent: 'Layanan Watsdor Gateway API:\n1. Personal License - Rp 150k/bln\n2. Enterprise License - Rp 500k/bln\nKunjungi watsdor.io/pricing',
      isActive: true,
      createdAt: new Date().toISOString()
    }
  ],
  webhooks: [
    {
      id: 'wh_1',
      name: 'Production Server Webhook',
      url: 'https://api.mycompany.com/v1/whatsapp/events',
      events: ['messages.upsert', 'connection.update', 'presence.update'],
      secretKey: 'whsec_watsdor_9823748293748',
      bearerToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy',
      isActive: true,
      lastStatus: 200,
      lastTriggeredAt: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  apiKeys: [
    {
      id: 'ak_1',
      key: 'wtd_live_982374982374982374982374982374',
      name: 'Primary API Key',
      permissions: ['send', 'broadcast', 'group', 'session', 'read'],
      rateLimitPerMin: 120,
      usageCount: 1420,
      isActive: true,
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
      lastAccessAt: new Date().toISOString()
    }
  ],
  plugins: [
    {
      id: 'plg_1',
      name: 'AI Auto Assistant',
      filename: 'ai-assistant.js',
      version: '1.0.2',
      description: 'Menjawab pertanyaan pelanggan secara otomatis menggunakan AI model.',
      author: 'Watsdor Team',
      command: '.ai',
      events: ['messages.upsert'],
      enabled: true,
      code: `// Neoxr Plugin Format
module.exports = {
  name: 'AI Auto Assistant',
  command: ['.ai', '.ask'],
  tags: ['ai'],
  run: async (m, { conn, text }) => {
    if (!text) return m.reply('Ketik .ai <pertanyaan> untuk bertanya ke AI!');
    m.reply('🤖 AI sedang memproses pesan Anda: ' + text);
  }
};`
    },
    {
      id: 'plg_2',
      name: 'System Ping & Anti Spam',
      filename: 'ping.js',
      version: '1.0.0',
      description: 'Mengecek respon latensi gateway WhatsApp dan status server.',
      author: 'Watsdor Core',
      command: '.ping',
      events: ['messages.upsert'],
      enabled: true,
      code: `module.exports = {
  name: 'Ping Latency',
  command: ['.ping', '.status'],
  tags: ['main'],
  run: async (m, { conn }) => {
    const start = Date.now();
    await m.reply('⚡ *Watsdor Gateway Latency Check*');
    const latency = Date.now() - start;
    m.reply(\`Response Time: \${latency}ms\`);
  }
};`
    }
  ],
  settings: defaultSettings,
  messages: [
    {
      id: 'msg_1001',
      sessionId: 'default-session',
      from: '6281122334455',
      to: '6281234567890',
      pushName: 'Budi Santoso',
      type: 'text',
      content: 'Halo admin, apakah API kirim pesan gambar sudah aktif?',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      status: 'read',
      isGroup: false
    },
    {
      id: 'msg_1002',
      sessionId: 'default-session',
      from: '6281234567890',
      to: '6281122334455',
      pushName: 'Watsdor Official',
      type: 'text',
      content: 'Sudah aktif pak Budi! Anda dapat menggunakan endpoint POST /send/image dengan API key.',
      timestamp: new Date(Date.now() - 1500000).toISOString(),
      status: 'read',
      isGroup: false
    }
  ]
};

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    if (!fs.existsSync(DB_FILE)) {
      this.saveData(initialData);
      return initialData;
    }
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        ...initialData,
        ...parsed,
        settings: { ...defaultSettings, ...(parsed.settings || {}) }
      };
    } catch (err) {
      console.error('Failed to parse database file, resetting to initial dataset:', err);
      return initialData;
    }
  }

  private saveData(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  public get<K extends keyof DatabaseSchema>(key: K): DatabaseSchema[K] {
    return this.data[key];
  }

  public set<K extends keyof DatabaseSchema>(key: K, value: DatabaseSchema[K]): void {
    this.data[key] = value;
    this.saveData(this.data);
  }

  public update(updater: (data: DatabaseSchema) => void): void {
    updater(this.data);
    this.saveData(this.data);
  }
}

export const db = new Database();
