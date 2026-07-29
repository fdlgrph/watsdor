import React, { useState } from 'react';
import { Settings, Server, Terminal, Copy, Check, Save, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { GatewaySettings } from '../types';

interface SettingsViewProps {
  settings: GatewaySettings;
  onRefresh: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onRefresh }) => {
  const [activeTab, setActiveTab] = useState<'gateway' | 'deploy'>('gateway');
  const [companyName, setCompanyName] = useState(settings?.companyName || 'Watsdor Gateway');
  const [logoUrl, setLogoUrl] = useState(settings?.logoUrl || '');
  const [timezone, setTimezone] = useState(settings?.timezone || 'Asia/Jakarta');
  const [defaultDelayMs, setDefaultDelayMs] = useState(settings?.defaultDelayMs || 3000);
  const [autoReconnect, setAutoReconnect] = useState(settings?.autoReconnect ?? true);
  const [saved, setSaved] = useState(false);
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/settings', {
        method: 'POST',
        body: JSON.stringify({ companyName, logoUrl, timezone, defaultDelayMs, autoReconnect })
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const copyScript = (str: string, id: string) => {
    navigator.clipboard.writeText(str);
    setCopiedScript(id);
    setTimeout(() => setCopiedScript(null), 2000);
  };

  const pm2Config = `module.exports = {
  apps: [{
    name: "watsdor-gateway",
    script: "./dist/server.cjs",
    instances: 1,
    exec_mode: "fork",
    env: {
      NODE_ENV: "production",
      PORT: 3000,
      JWT_SECRET: "your_super_secret_jwt_key_here"
    }
  }]
};`;

  const dockerfileConfig = `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["node", "dist/server.cjs"]`;

  const dockerComposeConfig = `version: '3.8'
services:
  watsdor-gateway:
    build: .
    container_name: watsdor_whatsapp_gateway
    restart: always
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=production_watsdor_secret
    volumes:
      - ./sessions:/app/sessions
      - ./media:/app/media
      - ./logs:/app/logs`;

  const nginxConfig = `server {
    listen 80;
    server_name watsdor.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}`;

  const ubuntuSetupScript = `#!/bin/bash
# Watsdor WhatsApp Gateway Auto Installer for Ubuntu VPS
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs build-essential nginx
sudo npm install -g pm2

mkdir -p /var/www/watsdor
# Clone repo & setup
npm run build
pm2 start ecosystem.config.js
pm2 save && pm2 startup`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#25D366]" />
            <span>Gateway Settings & Production Deployment</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Branding platform, preferensi Baileys, dan script otomatisasi deployment Docker/PM2.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#12191d] p-1 rounded-xl border border-[#1d272e]">
          <button
            onClick={() => setActiveTab('gateway')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'gateway' ? 'bg-[#25D366] text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Gateway Settings
          </button>
          <button
            onClick={() => setActiveTab('deploy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'deploy' ? 'bg-[#25D366] text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Deployment Guide
          </button>
        </div>
      </div>

      {activeTab === 'gateway' ? (
        <form onSubmit={handleSaveSettings} className="p-6 rounded-2xl bg-[#0e1418] border border-[#1d272e] space-y-4 max-w-2xl">
          {saved && (
            <div className="p-3 bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] text-xs font-semibold rounded-xl flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>Pengaturan berhasil disimpan!</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Perusahaan / Gateway Platform</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Timezone Server</label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Default Delay Broadcast (ms)</label>
            <input
              type="number"
              value={defaultDelayMs}
              onChange={(e) => setDefaultDelayMs(Number(e.target.value))}
              className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="reconnect"
              checked={autoReconnect}
              onChange={(e) => setAutoReconnect(e.target.checked)}
              className="rounded border-[#202c34] bg-[#131b20] text-[#25D366]"
            />
            <label htmlFor="reconnect" className="text-xs text-zinc-300">Auto Reconnect Baileys Socket secara otomatis jika terputus</label>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a] flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan</span>
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="p-5 bg-[#0e1418] border border-[#1d272e] rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-[#25D366]" />
                <span>1. PM2 Production Config (`ecosystem.config.js`)</span>
              </h3>
              <button
                onClick={() => copyScript(pm2Config, 'pm2')}
                className="px-3 py-1 rounded-lg bg-[#25D366]/20 text-[#25D366] font-bold text-xs flex items-center gap-1"
              >
                {copiedScript === 'pm2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy</span>
              </button>
            </div>
            <pre className="p-4 bg-[#090d0f] border border-[#1d272e] rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto">
              {pm2Config}
            </pre>
          </div>

          <div className="p-5 bg-[#0e1418] border border-[#1d272e] rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-cyan-400" />
                <span>2. Docker & Docker Compose Setup</span>
              </h3>
              <button
                onClick={() => copyScript(dockerComposeConfig, 'docker')}
                className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-xs flex items-center gap-1"
              >
                {copiedScript === 'docker' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy</span>
              </button>
            </div>
            <pre className="p-4 bg-[#090d0f] border border-[#1d272e] rounded-xl text-xs font-mono text-cyan-300 overflow-x-auto">
              {dockerComposeConfig}
            </pre>
          </div>

          <div className="p-5 bg-[#0e1418] border border-[#1d272e] rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-purple-400" />
                <span>3. Nginx Reverse Proxy Config (`/etc/nginx/sites-available/watsdor`)</span>
              </h3>
              <button
                onClick={() => copyScript(nginxConfig, 'nginx')}
                className="px-3 py-1 rounded-lg bg-purple-500/20 text-purple-300 font-bold text-xs flex items-center gap-1"
              >
                {copiedScript === 'nginx' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy</span>
              </button>
            </div>
            <pre className="p-4 bg-[#090d0f] border border-[#1d272e] rounded-xl text-xs font-mono text-purple-300 overflow-x-auto">
              {nginxConfig}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
