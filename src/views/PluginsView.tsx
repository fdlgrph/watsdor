import React, { useState } from 'react';
import { Boxes, Plus, ToggleLeft, ToggleRight, RefreshCw, Code, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { WatsdorPlugin } from '../types';

interface PluginsViewProps {
  plugins: WatsdorPlugin[];
  onRefresh: () => void;
}

export const PluginsView: React.FC<PluginsViewProps> = ({ plugins, onRefresh }) => {
  const [selectedPlugin, setSelectedPlugin] = useState<WatsdorPlugin | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [command, setCommand] = useState('.custom');
  const [code, setCode] = useState(`module.exports = {
  name: 'Custom Handler',
  command: ['.custom'],
  run: async (m, { conn }) => {
    m.reply('Custom plugin response!');
  }
};`);

  const handleToggle = async (id: string) => {
    try {
      await apiFetch('/plugin/toggle', {
        method: 'POST',
        body: JSON.stringify({ id })
      });
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSavePlugin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/plugin/save', {
        method: 'POST',
        body: JSON.stringify({ name, command, code })
      });
      setIsAdding(false);
      setName('');
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/plugin/${id}`, { method: 'DELETE' });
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
            <Boxes className="w-5 h-5 text-[#25D366]" />
            <span>Neoxr-style Plugin Architecture System</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Arsitektur plugin Neoxr Bot (`plugins/`), Register Command, Event Listener, dan Hot Reload tanpa restart server.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Plugin</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plugins.map((plg) => (
          <div key={plg.id} className="p-5 rounded-2xl bg-[#0e1418] border border-[#1d272e] flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase">v{plg.version}</span>
                <button onClick={() => handleToggle(plg.id)} className="text-[#25D366]">
                  {plg.enabled ? (
                    <ToggleRight className="w-6 h-6 text-[#25D366]" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-zinc-600" />
                  )}
                </button>
              </div>

              <h3 className="text-base font-bold text-white">{plg.name}</h3>
              <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{plg.description}</p>
              <div className="mt-3 p-2 bg-[#12191e] rounded-xl font-mono text-xs text-emerald-400 border border-[#1a2329]">
                Trigger Command: {plg.command}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#1a2329]">
              <button
                onClick={() => setSelectedPlugin(plg)}
                className="px-3 py-1.5 rounded-xl bg-[#141d22] text-xs text-zinc-300 hover:text-white border border-[#202c34] flex items-center gap-1"
              >
                <Code className="w-3.5 h-3.5 text-[#25D366]" />
                <span>View Source</span>
              </button>

              <button onClick={() => handleDelete(plg.id)} className="text-zinc-500 hover:text-rose-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View Source Modal */}
      {selectedPlugin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-2xl bg-[#0e1418] border border-[#1d272e] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Source Code: {selectedPlugin.name}</h3>
              <button onClick={() => setSelectedPlugin(null)} className="text-zinc-500 hover:text-white">✕</button>
            </div>
            <pre className="p-4 bg-[#090d0f] rounded-xl border border-[#1d272e] text-xs font-mono text-emerald-400 overflow-x-auto max-h-96">
              {selectedPlugin.code}
            </pre>
          </div>
        </div>
      )}

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg bg-[#0e1418] border border-[#1d272e] rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Buat Plugin Neoxr Baru</h3>
            <form onSubmit={handleSavePlugin} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">Nama Plugin</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Trigger Command</label>
                <input
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Plugin Code (Node.js CommonJS)</label>
                <textarea
                  rows={8}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-[#090d0f] border border-[#202c34] text-xs text-emerald-400 font-mono p-3 rounded-xl"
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
                  Hot Reload & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
