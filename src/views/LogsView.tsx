import React, { useState } from 'react';
import { Terminal, Search, Copy, Trash2, CheckCircle2 } from 'lucide-react';
import { SystemLog } from '../types';

interface LogsViewProps {
  logs: SystemLog[];
}

export const LogsView: React.FC<LogsViewProps> = ({ logs }) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const categories = ['all', 'info', 'success', 'warning', 'error', 'request', 'webhook', 'broadcast', 'message', 'qr', 'connection'];

  const filteredLogs = logs.filter((log) => {
    const matchCategory = filterCategory === 'all' || log.category === filterCategory;
    const matchSearch = log.message.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const copyLogs = () => {
    const text = filteredLogs.map(l => `[${l.timestamp}] [${l.category.toUpperCase()}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'success': return 'bg-[#25D366]/20 text-[#25D366] border-[#25D366]/30';
      case 'error': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'warning': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'webhook': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'broadcast': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'connection': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      default: return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[#25D366]" />
            <span>Realtime Gateway System Logs</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Streaming log aktivitas Socket.io, API requests, Baileys connection state, & webhook dispatch.
          </p>
        </div>

        <button
          onClick={copyLogs}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141b1f] border border-[#1d272e] text-zinc-200 text-xs hover:text-white font-semibold"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>{copied ? 'Copied All Logs' : 'Copy Log Stream'}</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase transition-all ${
                filterCategory === cat
                  ? 'bg-[#25D366] text-black shadow-sm'
                  : 'bg-[#0e1418] border border-[#1d272e] text-zinc-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search log stream..."
            className="w-full bg-[#0e1418] border border-[#1d272e] text-xs text-white pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-[#25D366]"
          />
        </div>
      </div>

      {/* Terminal Log Output Window */}
      <div className="bg-[#080b0d] border border-[#1d272e] rounded-2xl p-4 font-mono text-xs space-y-2 max-h-[550px] overflow-y-auto custom-scrollbar">
        {filteredLogs.length > 0 ? (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 hover:bg-[#0e1418] p-1.5 rounded transition-colors">
              <span className="text-zinc-500 shrink-0 text-[11px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase shrink-0 ${getCategoryBadge(log.category)}`}>
                {log.category}
              </span>
              <span className="text-zinc-200 break-all">{log.message}</span>
            </div>
          ))
        ) : (
          <p className="text-zinc-500 text-center py-10">Tidak ada log terdeteksi untuk filter ini.</p>
        )}
      </div>
    </div>
  );
};
