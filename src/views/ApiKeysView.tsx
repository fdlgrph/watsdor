import React, { useState } from 'react';
import { Key, Plus, Copy, ShieldAlert, Check, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { ApiKeyConfig } from '../types';

interface ApiKeysViewProps {
  apiKeys: ApiKeyConfig[];
  onRefresh: () => void;
}

export const ApiKeysView: React.FC<ApiKeysViewProps> = ({ apiKeys, onRefresh }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [rateLimit, setRateLimit] = useState(120);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api-key', {
        method: 'POST',
        body: JSON.stringify({
          name: name || 'Primary Production API Key',
          permissions: ['send', 'broadcast', 'group', 'session', 'read'],
          rateLimitPerMin: rateLimit
        })
      });
      setIsAdding(false);
      setName('');
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin mencabut (revoke) API Key ini?')) return;
    try {
      await apiFetch('/api-key/revoke', {
        method: 'POST',
        body: JSON.stringify({ id })
      });
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const copyToClipboard = (keyStr: string, id: string) => {
    navigator.clipboard.writeText(keyStr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Key className="w-5 h-5 text-[#25D366]" />
            <span>API Key Credentials & Access Control</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Buat API key aman dengan pembatasan rate limit dan izin (send, broadcast, group, session).
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
        >
          <Plus className="w-4 h-4" />
          <span>Generate API Key Baru</span>
        </button>
      </div>

      <div className="space-y-4">
        {apiKeys.map((ak) => (
          <div key={ak.id} className="p-5 rounded-2xl bg-[#0e1418] border border-[#1d272e] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase">ID: {ak.id}</span>
                <h3 className="text-sm font-bold text-white">{ak.name}</h3>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                ak.isActive ? 'bg-[#25D366]/20 text-[#25D366]' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {ak.isActive ? 'Active Key' : 'Revoked'}
              </span>
            </div>

            {/* Key String Display */}
            <div className="p-3 bg-[#131b20] rounded-xl border border-[#202c34] flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-emerald-400 truncate">{ak.key}</span>
              <button
                onClick={() => copyToClipboard(ak.key, ak.id)}
                className="px-3 py-1.5 rounded-lg bg-[#25D366]/20 text-[#25D366] font-bold text-xs flex items-center gap-1.5 shrink-0 hover:bg-[#25D366]/30"
              >
                {copiedId === ak.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === ak.id ? 'Copied' : 'Copy Key'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono text-zinc-400 pt-1">
              <div>
                <span className="text-zinc-500 text-[10px] block">Rate Limit:</span>
                <span className="text-white font-semibold">{ak.rateLimitPerMin} req/min</span>
              </div>
              <div>
                <span className="text-zinc-500 text-[10px] block">Total Usage:</span>
                <span className="text-[#25D366] font-semibold">{ak.usageCount} requests</span>
              </div>
              <div>
                <span className="text-zinc-500 text-[10px] block">Permissions:</span>
                <span className="text-zinc-300 font-semibold">{ak.permissions.join(', ')}</span>
              </div>
              <div className="text-right">
                {ak.isActive && (
                  <button
                    onClick={() => handleRevoke(ak.id)}
                    className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 text-[11px] font-semibold hover:bg-rose-500/30"
                  >
                    Revoke Key
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm bg-[#0e1418] border border-[#1d272e] rounded-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-white">Generate API Key Baru</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Nama API Key</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Production App Key"
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Rate Limit Per Menit</label>
                <input
                  type="number"
                  value={rateLimit}
                  onChange={(e) => setRateLimit(Number(e.target.value))}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#141c21] text-zinc-400 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366] text-black font-bold text-xs"
                >
                  Generate Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
