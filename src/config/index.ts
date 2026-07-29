import path from 'path';
import fs from 'fs';

export const ROOT_DIR = process.cwd();
export const SESSIONS_DIR = path.join(ROOT_DIR, 'sessions');
export const MEDIA_DIR = path.join(ROOT_DIR, 'media');
export const LOGS_DIR = path.join(ROOT_DIR, 'logs');
export const CACHE_DIR = path.join(ROOT_DIR, 'cache');
export const PLUGINS_DIR = path.join(ROOT_DIR, 'plugins');
export const DB_FILE = path.join(ROOT_DIR, 'src', 'database', 'watsdor.db.json');

// Ensure base directories exist
[SESSIONS_DIR, MEDIA_DIR, LOGS_DIR, CACHE_DIR, PLUGINS_DIR, path.dirname(DB_FILE)].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

export const JWT_SECRET = process.env.JWT_SECRET || 'watsdor-secret-key-2026-whatsapp-gateway';
export const DEFAULT_ADMIN_USER = process.env.ADMIN_USER || 'admin';
export const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASS || 'watsdor123';
