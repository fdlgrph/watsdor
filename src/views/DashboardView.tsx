import React from 'react';
import {
  Smartphone,
  BatteryCharging,
  Activity,
  MessageSquare,
  Users,
  UsersRound,
  Zap,
  Cpu,
  HardDrive,
  Send,
  Radio,
  Key,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { WASession } from '../types';

interface DashboardViewProps {
  sessions: WASession[];
  metrics: any;
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ sessions, metrics, onNavigate }) => {
  const primarySession = sessions.find(s => s.status === 'CONNECTED') || sessions[0];

  const formatUptime = (seconds: number = 0) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  return (
    <div className="space-y-6">
      {/* Hero Primary Gateway Status Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0d1411] via-[#0f1914] to-[#0c1215] border border-[#25D366]/30 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#25D366]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#25D366]/10 border border-[#25D366]/40 flex items-center justify-center text-[#25D366] shrink-0 shadow-[0_0_20px_rgba(37,211,102,0.2)]">
              <Smartphone className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30">
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse"></span>
                  {primarySession?.status || 'CONNECTED'}
                </span>
                <span className="text-xs text-zinc-400 font-mono">ID: {primarySession?.id || 'default-session'}</span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1">
                {primarySession?.name || 'Primary WhatsApp Gateway'}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Nomor Terhubung: <span className="text-[#25D366] font-mono font-medium">{primarySession?.phone || '+62 812-3456-7890'}</span> ({primarySession?.pushName || 'Watsdor Bot'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => onNavigate('send')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20be5a] text-black font-bold text-xs transition-all shadow-[0_0_20px_rgba(37,211,102,0.25)]"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Pesan</span>
            </button>
            <button
              onClick={() => onNavigate('broadcast')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#141b17] border border-[#25D366]/40 hover:bg-[#1a251f] text-[#25D366] font-semibold text-xs transition-colors"
            >
              <Radio className="w-4 h-4" />
              <span>Broadcast Campaign</span>
            </button>
          </div>
        </div>

        {/* Detailed Session Metrics Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-[#1a251e]">
          <div className="p-3 rounded-xl bg-[#090e0c]/80 border border-[#16221b]">
            <p className="text-[10px] text-zinc-400">Baterai Device</p>
            <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-white mt-0.5">
              <BatteryCharging className="w-4 h-4 text-[#25D366]" />
              <span>{primarySession?.battery || 98}%</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#090e0c]/80 border border-[#16221b]">
            <p className="text-[10px] text-zinc-400">Platform Device</p>
            <p className="text-xs font-semibold text-white mt-0.5 truncate">{primarySession?.platform || 'Linux / Baileys'}</p>
          </div>

          <div className="p-3 rounded-xl bg-[#090e0c]/80 border border-[#16221b]">
            <p className="text-[10px] text-zinc-400">Gateway Latency</p>
            <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-emerald-400 mt-0.5">
              <Zap className="w-4 h-4" />
              <span>{metrics?.pingMs || 18} ms</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#090e0c]/80 border border-[#16221b]">
            <p className="text-[10px] text-zinc-400">System Uptime</p>
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-white mt-0.5">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>{formatUptime(metrics?.uptimeSeconds || 84200)}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#090e0c]/80 border border-[#16221b]">
            <p className="text-[10px] text-zinc-400">API Traffic Today</p>
            <p className="text-sm font-mono font-bold text-[#25D366] mt-0.5">{metrics?.apiRequestsToday || 342} req</p>
          </div>

          <div className="p-3 rounded-xl bg-[#090e0c]/80 border border-[#16221b]">
            <p className="text-[10px] text-zinc-400">Engine Version</p>
            <p className="text-xs font-mono font-semibold text-zinc-300 mt-0.5">Baileys v6.7</p>
          </div>
        </div>
      </div>

      {/* Main Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#0e1316] border border-[#1a2227] hover:border-[#25D366]/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Total Messages</span>
            <div className="w-8 h-8 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-bold font-mono text-white mt-3">{metrics?.totalMessages || 1284}</h3>
          <p className="text-[11px] text-[#25D366] mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Realtime message store synced
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e1316] border border-[#1a2227] hover:border-[#25D366]/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Total Contacts</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-bold font-mono text-white mt-3">{metrics?.totalContacts || 184}</h3>
          <p className="text-[11px] text-zinc-400 mt-1">Direktori kontak aktif</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e1316] border border-[#1a2227] hover:border-[#25D366]/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Total Groups</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <UsersRound className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-bold font-mono text-white mt-3">{metrics?.totalGroups || 12}</h3>
          <p className="text-[11px] text-zinc-400 mt-1">Grup terdaftar & broadcast</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e1316] border border-[#1a2227] hover:border-[#25D366]/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Active Sessions</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-bold font-mono text-white mt-3">{sessions.length} / 10</h3>
          <p className="text-[11px] text-amber-400 mt-1">Unlimited Multi-Session Engine</p>
        </div>
      </div>

      {/* Resource Performance Monitor (CPU & RAM) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#0e1316] border border-[#1a2227]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#25D366]" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">CPU Usage Monitor</h3>
            </div>
            <span className="text-xs font-mono font-bold text-[#25D366]">{metrics?.cpuUsagePercent || 12}%</span>
          </div>
          <div className="w-full bg-[#161e23] h-3 rounded-full overflow-hidden p-0.5 border border-[#222c32]">
            <div
              className="bg-gradient-to-r from-[#25D366] to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(metrics?.cpuUsagePercent || 12, 100)}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2 font-mono">Node.js {metrics?.nodeVersion || 'v22.14.0'} | Multi-Core Worker</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e1316] border border-[#1a2227]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">RAM Memory Monitor</h3>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">
              {metrics?.usedMemMb || 240} MB / {metrics?.totalMemMb || 4096} MB ({metrics?.ramUsagePercent || 6}%)
            </span>
          </div>
          <div className="w-full bg-[#161e23] h-3 rounded-full overflow-hidden p-0.5 border border-[#222c32]">
            <div
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(metrics?.ramUsagePercent || 6, 100)}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2 font-mono">Free Memory: {metrics?.freeMemMb || 3856} MB</p>
        </div>
      </div>

      {/* Quick API Sandbox Link */}
      <div className="p-5 rounded-2xl bg-[#12191d] border border-[#1d272d] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 flex items-center justify-center text-[#25D366]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">REST API Gateway & Interactive Tester</h4>
            <p className="text-xs text-zinc-400">Gunakan API Key untuk mengirim pesan otomatis dari sistem backend atau web Anda.</p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('apidocs')}
          className="px-4 py-2 rounded-xl bg-[#25D366] text-black font-semibold text-xs hover:bg-[#20be5a] transition-colors whitespace-nowrap"
        >
          Buka Swagger REST API
        </button>
      </div>
    </div>
  );
};
