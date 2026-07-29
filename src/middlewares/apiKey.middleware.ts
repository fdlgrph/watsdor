import { Request, Response, NextFunction } from 'express';
import { db } from '../database';
import { incrementApiCount } from '../services/metrics.service';
import { addLog } from '../helpers/logger';

export interface ApiKeyRequest extends Request {
  apiKeyInfo?: any;
}

export function apiKeyMiddleware(requiredPermission: string = 'send') {
  return (req: ApiKeyRequest, res: Response, next: NextFunction) => {
    incrementApiCount();

    const apiKeyHeader = req.headers['x-api-key'] || req.query.api_key || (req.headers.authorization?.startsWith('Bearer wtd_') ? req.headers.authorization.split(' ')[1] : null);

    if (!apiKeyHeader || typeof apiKeyHeader !== 'string') {
      addLog('request', `API Access Rejected: Missing x-api-key header on ${req.method} ${req.path}`);
      return res.status(401).json({
        success: false,
        error: 'Unauthorized API Access: Missing or invalid x-api-key header or api_key parameter'
      });
    }

    const apiKeys = db.get('apiKeys');
    const matchedKey = apiKeys.find(k => k.key === apiKeyHeader && k.isActive);

    if (!matchedKey) {
      addLog('request', `API Access Rejected: Invalid or revoked key "${apiKeyHeader.substring(0, 10)}..."`);
      return res.status(401).json({
        success: false,
        error: 'Unauthorized API Access: Invalid, inactive, or revoked API key'
      });
    }

    // Check permissions
    if (requiredPermission && !matchedKey.permissions.includes('*') && !matchedKey.permissions.includes(requiredPermission)) {
      addLog('request', `API Permission Denied: Key "${matchedKey.name}" lacks permission "${requiredPermission}"`);
      return res.status(403).json({
        success: false,
        error: `Forbidden: API key lacks required permission "${requiredPermission}"`
      });
    }

    // Update usage stats
    db.update(d => {
      const item = d.apiKeys.find(k => k.id === matchedKey.id);
      if (item) {
        item.usageCount++;
        item.lastAccessAt = new Date().toISOString();
      }
    });

    req.apiKeyInfo = matchedKey;
    next();
  };
}
