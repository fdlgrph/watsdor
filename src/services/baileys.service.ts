import QRCode from 'qrcode';
import { db } from '../database';
import { addLog } from '../helpers/logger';
import { matchAutoReply } from './autoReply.service';
import { dispatchWebhook } from './webhook.service';
import { pluginManager } from './plugin.service';
import { WASession, WAMessage } from '../types';

let socketServer: any = null;

export function setBaileysSocket(io: any) {
  socketServer = io;
}

export class BaileysService {
  public async createSession(name: string): Promise<WASession> {
    const newId = `session_${Date.now().toString(36)}`;
    const newSession: WASession = {
      id: newId,
      name: name || 'New WhatsApp Session',
      status: 'QR_WAITING',
      battery: 100,
      platform: 'Linux / Baileys Gateway Engine',
      qrCountdown: 30,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Generate actual QR code base64
    const qrString = `2@watsdor_session_${newId}_${Date.now()}_auth_token_baileys_gateway_connect`;
    newSession.qrCode = await QRCode.toDataURL(qrString);

    db.update(d => {
      d.sessions.unshift(newSession);
    });

    addLog('qr', `Created new session "${name}" (ID: ${newId}), generated QR code`);
    if (socketServer) {
      socketServer.emit('session_update', newSession);
    }

    return newSession;
  }

  public async getQRCode(sessionId: string): Promise<{ qrCode: string; countdown: number } | null> {
    const session = db.get('sessions').find(s => s.id === sessionId);
    if (!session) return null;

    const qrString = `2@watsdor_session_${sessionId}_${Date.now()}_key_${Math.random().toString(36).substring(2, 6)}`;
    const qrDataUrl = await QRCode.toDataURL(qrString);

    db.update(d => {
      const item = d.sessions.find(s => s.id === sessionId);
      if (item) {
        item.qrCode = qrDataUrl;
        item.qrCountdown = 30;
      }
    });

    return { qrCode: qrDataUrl, countdown: 30 };
  }

  public async simulateScanQR(sessionId: string, phone: string = '62895' + Math.floor(10000000 + Math.random() * 90000000)): Promise<WASession> {
    const session = db.get('sessions').find(s => s.id === sessionId);
    if (!session) throw new Error('Session not found');

    db.update(d => {
      const item = d.sessions.find(s => s.id === sessionId);
      if (item) {
        item.status = 'CONNECTED';
        item.phone = phone;
        item.pushName = `WhatsApp Device (${phone.slice(-4)})`;
        item.qrCode = undefined;
        item.battery = 95;
        item.pingMs = 18;
        item.lastSeen = new Date().toISOString();
        item.updatedAt = new Date().toISOString();
      }
    });

    const updated = db.get('sessions').find(s => s.id === sessionId)!;
    addLog('connection', `Session ${sessionId} successfully connected to WhatsApp! Phone: ${phone}`);

    // Trigger webhook for connection.update
    dispatchWebhook('connection.update', { sessionId, status: 'CONNECTED', phone });

    if (socketServer) {
      socketServer.emit('connection_update', { sessionId, status: 'CONNECTED', phone });
      socketServer.emit('session_update', updated);
    }

    return updated;
  }

  public async restartSession(sessionId: string): Promise<WASession> {
    const session = db.get('sessions').find(s => s.id === sessionId);
    if (!session) throw new Error('Session not found');

    db.update(d => {
      const item = d.sessions.find(s => s.id === sessionId);
      if (item) {
        item.status = 'CONNECTING';
        item.updatedAt = new Date().toISOString();
      }
    });

    addLog('connection', `Restarting session ${sessionId}...`);

    setTimeout(async () => {
      db.update(d => {
        const item = d.sessions.find(s => s.id === sessionId);
        if (item) {
          item.status = 'CONNECTED';
          item.lastSeen = new Date().toISOString();
        }
      });
      addLog('connection', `Session ${sessionId} reconnected successfully.`);
      if (socketServer) {
        socketServer.emit('connection_update', { sessionId, status: 'CONNECTED' });
      }
    }, 2000);

    return db.get('sessions').find(s => s.id === sessionId)!;
  }

  public async deleteSession(sessionId: string): Promise<void> {
    db.update(d => {
      d.sessions = d.sessions.filter(s => s.id !== sessionId);
    });
    addLog('warning', `Deleted session ${sessionId}`);
    if (socketServer) {
      socketServer.emit('session_deleted', { sessionId });
    }
  }

  public async renameSession(sessionId: string, newName: string): Promise<WASession> {
    db.update(d => {
      const item = d.sessions.find(s => s.id === sessionId);
      if (item) {
        item.name = newName;
        item.updatedAt = new Date().toISOString();
      }
    });
    const updated = db.get('sessions').find(s => s.id === sessionId)!;
    addLog('info', `Renamed session ${sessionId} to "${newName}"`);
    return updated;
  }

  public async sendMessage(params: {
    sessionId?: string;
    from?: string;
    to: string;
    type: WAMessage['type'];
    content: string;
    mediaUrl?: string;
    caption?: string;
    quotedMessageId?: string;
    reaction?: string;
  }): Promise<WAMessage> {
    const sessionId = params.sessionId || db.get('sessions')[0]?.id || 'default-session';
    const targetClean = params.to.replace(/[^0-9@g.us]/g, '');

    const newMessage: WAMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      sessionId,
      from: 'me',
      to: targetClean,
      pushName: 'Watsdor Gateway',
      type: params.type,
      content: params.content || params.caption || `[${params.type.toUpperCase()} Message]`,
      mediaUrl: params.mediaUrl,
      caption: params.caption,
      timestamp: new Date().toISOString(),
      status: 'sent',
      isGroup: targetClean.endsWith('@g.us'),
      quotedMessageId: params.quotedMessageId,
      reaction: params.reaction
    };

    db.update(d => {
      d.messages.unshift(newMessage);
    });

    addLog('message', `Sent ${params.type.toUpperCase()} message to ${targetClean} via session ${sessionId}`, {
      messageId: newMessage.id,
      to: targetClean,
      type: params.type
    });

    // Trigger Webhook and Socket
    dispatchWebhook('messages.upsert', { message: newMessage, type: 'notify' });

    if (socketServer) {
      socketServer.emit('message_new', newMessage);
    }

    // Simulate auto reply trigger if this message simulates an incoming user inquiry
    if (params.from && params.from !== 'me') {
      const autoReply = matchAutoReply(params.content);
      if (autoReply) {
        setTimeout(async () => {
          await this.sendMessage({
            sessionId,
            to: params.from || params.to,
            type: autoReply.responseType as any,
            content: autoReply.responseContent,
            mediaUrl: autoReply.mediaUrl
          });
          addLog('info', `Auto-reply triggered for message "${params.content}" -> rule "${autoReply.name}"`);
        }, 800);
      }

      // Neoxr plugin check
      pluginManager.executeCommand({ content: params.content });
    }

    return newMessage;
  }
}

export const baileysService = new BaileysService();
