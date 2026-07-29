import fs from 'fs';
import path from 'path';
import { LOGS_DIR } from '../config';
import { SystemLog } from '../types';

let socketServer: any = null;

export function setSocketServer(io: any) {
  socketServer = io;
}

const logFilePath = path.join(LOGS_DIR, 'watsdor.log');

export function addLog(category: SystemLog['category'], message: string, metadata?: any): SystemLog {
  const log: SystemLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
    category,
    message,
    metadata
  };

  const line = `[${log.timestamp}] [${category.toUpperCase()}] ${message} ${metadata ? JSON.stringify(metadata) : ''}\n`;
  try {
    fs.appendFileSync(logFilePath, line, 'utf-8');
  } catch (err) {
    console.error('Failed to write log to file:', err);
  }

  if (socketServer) {
    socketServer.emit('system_log', log);
  }

  console.log(`[WATSDOR ${category.toUpperCase()}] ${message}`);
  return log;
}

export function getRecentLogs(limit: number = 100): SystemLog[] {
  if (!fs.existsSync(logFilePath)) return [];
  try {
    const content = fs.readFileSync(logFilePath, 'utf-8');
    const lines = content.trim().split('\n').filter(Boolean);
    const sliced = lines.slice(-limit);
    return sliced.map((line, idx) => {
      const match = line.match(/^\[(.*?)\] \[(.*?)\] (.*)$/);
      if (match) {
        return {
          id: `log_file_${idx}`,
          timestamp: match[1],
          category: match[2].toLowerCase() as any,
          message: match[3]
        };
      }
      return {
        id: `log_file_${idx}`,
        timestamp: new Date().toISOString(),
        category: 'info',
        message: line
      };
    }).reverse();
  } catch (err) {
    return [];
  }
}
