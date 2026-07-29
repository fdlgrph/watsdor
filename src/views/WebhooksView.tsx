import React, { useState } from 'react';
import { Webhook, Plus, Send, CheckCircle2, ShieldAlert, Key, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { WebhookConfig } from '../types';

interface WebhooksViewProps {
  webhooks: WebhookConfig[];
  onRefresh: () => void;
}

export const WebhooksView: React.FC<WebhooksViewProps> = ({ webhooks, onRefresh }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('https://api.mycompany.com/v1/whatsapp/webhook');
  const [secretKey, setSecretKey] = useState(`whsec_${Math.random().toString(36).substring(2, 10)}`);
  const [bearerToken, setBearerToken] = useState('');
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/webhook', {
        method: 'POST',
        body: JSON.stringify({ name, url, secretKey, bearerToken, events: ['messages.upsert', 'connection.update'] })
      });
      setIsAdding(false);
      setName('');
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTest = async () => {
    setTestResult('Dispatching test event payload...');
    try {
      const res = await apiFetch('/webhook/test', {
        method: 'POST',
        body: JSON.stringify({ event: 'messages.upsert', payload: { message: 'Test message event payload from Watsdor Gateway' } })
      });
      setTestResult(res.message || 'Test event dispatched successfully!');
      onRefresh();
    } catch (e) {
      setTestResult('Failed to dispatch test webhook');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/webhook/${id}`, { method: 'DELETE' });
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Webhook className="w-5 h-5 text-[#25D366]" />
            <span>Webhook Notification Engine</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Forward real-time events (`messages.upsert`, `connection.update`) to your server HTTP endpoints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTest}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#141b1f] border border-[#1d272e] text-emerald-400 font-semibold text-xs hover:bg-[#1a251e]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Test Webhook Event</span>
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Webhook</span>
          </button>
        </div>
      </div>

      {testResult && (
        <div className="p-3 bg-[#131e17] border border-[#25D366]/30 text-[#25D366] text-xs font-mono rounded-xl">
          {testResult}
        </div>
      )}

      <div className="space-y-4">
        {webhooks.map((wh) => (
          <div key={wh.id} className="p-5 rounded-2xl bg-[#0e1418] border border-[#1d272e] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase">ID: {wh.id}</span>
                <h3 className="text-sm font-bold text-white">{wh.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                  wh.lastStatus === 200 ? 'bg-[#25D366]/20 text-[#25D366]' : 'bg-rose-500/20 text-rose-400'
                }`}>
                  HTTP {wh.lastStatus || 200}
                </span>
                <button onClick={() => handleDelete(wh.id)} className="text-zinc-500 hover:text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-3 bg-[#131b20] rounded-xl border border-[#202c34] font-mono text-xs text-emerald-400 truncate">
              URL: {wh.url}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono text-zinc-400">
              <div className="p-2.5 rounded-xl bg-[#12191d] border border-[#1a2329]">
                <span className="text-zinc-500 text-[10px] block">HMAC Secret Key Signature:</span>
                <span className="text-white text-[11px] font-mono">{wh.secretKey}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#12191d] border border-[#1a2329]">
                <span className="text-zinc-500 text-[10px] block">Events Handled:</span>
                <span className="text-[#25D366] text-[11px] font-mono">{wh.events.join(', ')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md bg-[#0e1418] border border-[#1d272e] rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white">Tambah Webhook Endpoint Baru</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">Nama Webhook</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Production Webhook"
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Endpoint URL (POST)</label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">HMAC Secret Signature Key</label>
                <input
                  type="text"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Bearer Authorization Token (Optional)</label>
                <input
                  type="text"
                  value={bearerToken}
                  onChange={(e) => setBearerToken(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 rounded-xl bg-[#141c21] text-zinc-400 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#25D366] text-black font-bold text-xs"
                >
                  Simpan Webhook
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
