export type SessionStatus = 'CONNECTED' | 'CONNECTING' | 'QR_WAITING' | 'DISCONNECTED' | 'LOGGED_OUT';

export interface WASession {
  id: string;
  name: string;
  phone?: string;
  pushName?: string;
  status: SessionStatus;
  battery?: number;
  platform?: string;
  qrCode?: string;
  qrCountdown?: number;
  lastSeen?: string;
  pingMs?: number;
  uptimeSeconds?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WAMessage {
  id: string;
  sessionId: string;
  from: string;
  to: string;
  pushName?: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'voice_note' | 'sticker' | 'gif' | 'document' | 'location' | 'contact' | 'button' | 'list' | 'template' | 'reaction' | 'poll' | 'newsletter' | 'status';
  content: string;
  mediaUrl?: string;
  caption?: string;
  timestamp: string;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  isGroup: boolean;
  groupJid?: string;
  quotedMessageId?: string;
  reaction?: string;
}

export interface WAContact {
  id: string;
  jid: string;
  name: string;
  phone: string;
  isBlocked: boolean;
  avatarUrl?: string;
  about?: string;
  createdAt: string;
}

export interface WAGroup {
  id: string;
  jid: string;
  subject: string;
  description?: string;
  ownerJid: string;
  creationTime: string;
  membersCount: number;
  members: Array<{ jid: string; role: 'admin' | 'superadmin' | 'member'; name?: string }>;
  inviteCode?: string;
}

export interface BroadcastJob {
  id: string;
  name: string;
  type: 'contact' | 'group';
  targets: string[];
  messageType: string;
  messageContent: string;
  mediaUrl?: string;
  minDelayMs: number;
  maxDelayMs: number;
  totalTargets: number;
  sentCount: number;
  failedCount: number;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'stopped';
  createdAt: string;
  completedAt?: string;
}

export interface AutoReplyRule {
  id: string;
  name: string;
  matchType: 'exact' | 'contains' | 'startsWith' | 'endsWith' | 'regex' | 'keyword';
  keyword: string;
  caseSensitive: boolean;
  responseType: 'text' | 'image' | 'button' | 'list';
  responseContent: string;
  mediaUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  secretKey: string;
  bearerToken?: string;
  isActive: boolean;
  lastStatus?: number;
  lastTriggeredAt?: string;
}

export interface ApiKeyConfig {
  id: string;
  key: string;
  name: string;
  permissions: string[];
  rateLimitPerMin: number;
  usageCount: number;
  expiresAt?: string;
  lastAccessAt?: string;
  isActive: boolean;
  createdAt: string;
}

export interface WatsdorPlugin {
  id: string;
  name: string;
  filename: string;
  version: string;
  description: string;
  author: string;
  command?: string;
  events?: string[];
  enabled: boolean;
  code: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  category: 'info' | 'success' | 'warning' | 'error' | 'request' | 'webhook' | 'broadcast' | 'message' | 'qr' | 'connection';
  message: string;
  metadata?: any;
}

export interface GatewaySettings {
  companyName: string;
  logoUrl: string;
  faviconUrl: string;
  theme: 'dark' | 'light' | 'system';
  timezone: string;
  language: string;
  defaultWebhookUrl: string;
  defaultDelayMs: number;
  mediaCompression: boolean;
  autoReconnect: boolean;
  maxSessionsLimit: number;
}

export interface AuthUser {
  username: string;
  role: 'admin';
  token?: string;
}
