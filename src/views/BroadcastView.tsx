import React, { useState } from 'react';
import { Radio, Play, Pause, Square, Plus, Users, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { BroadcastJob } from '../types';

interface BroadcastViewProps {
  broadcasts: BroadcastJob[];
  onRefresh: () => void;
}

export const BroadcastView: React.FC<BroadcastViewProps> = ({ broadcasts, onRefresh }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [targetInput, setTargetInput] = useState('6281122334455, 6285566778899, 6289988776655');
  const [messageContent, setMessageContent] = useState('');
  const [minDelay, setMinDelay] = useState(2000);
  const [maxDelay, setMaxDelay] = useState(5000);
  const [loading, setLoading] = useState(false);

  const handleStartBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const targets = targetInput.split(',').map(s => s.trim()).filter(Boolean);

    try {
      await apiFetch('/broadcast', {
        method: 'POST',
        headers: { 'x-api-key': 'wtd_live_982374982374982374982374982374' },
        body: JSON.stringify({
          name: name || `Campaign ${new Date().toLocaleDateString()}`,
          targets,
          messageType: 'text',
          messageContent: messageContent || 'Pesan Broadcast Otomatis Watsdor Gateway',
          minDelayMs: minDelay,
          maxDelayMs: maxDelay
        })
      });
      setIsCreating(false);
      setName('');
      setMessageContent('');
      onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async (jobId: string) => {
    await apiFetch('/broadcast/pause', { method: 'POST', body: JSON.stringify({ jobId }) });
    onRefresh();
  };

  const handleStop = async (jobId: string) => {
    await apiFetch('/broadcast/stop', { method: 'POST', body: JSON.stringify({ jobId }) });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-[#25D366]" />
            <span>Broadcast Engine & Anti-Spam Manager</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Kirim pesan massal dengan jeda acak (random anti-spam delay) dan kontrol status realtime.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Broadcast Baru</span>
        </button>
      </div>

      {/* Active Broadcast Campaigns */}
      <div className="space-y-4">
        {broadcasts.map((job) => {
          const progressPercent = Math.round(((job.sentCount + job.failedCount) / (job.totalTargets || 1)) * 100);
          return (
            <div key={job.id} className="p-5 rounded-2xl bg-[#0e1418] border border-[#1d272e] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-zinc-500">{job.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      job.status === 'running'
                        ? 'bg-[#25D366]/20 text-[#25D366]'
                        : job.status === 'completed'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {job.status.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{job.name}</h3>
                </div>

                {job.status === 'running' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePause(job.id)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-semibold text-xs flex items-center gap-1 hover:bg-amber-500/30"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                    <button
                      onClick={() => handleStop(job.id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 font-semibold text-xs flex items-center gap-1 hover:bg-rose-500/30"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>Stop</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-zinc-300 mb-1.5">
                  <span>Progress: {job.sentCount} Sukses / {job.failedCount} Gagal</span>
                  <span className="text-[#25D366] font-bold">{progressPercent}%</span>
                </div>
                <div className="w-full bg-[#151d22] h-2.5 rounded-full overflow-hidden p-0.5 border border-[#222c32]">
                  <div
                    className="bg-[#25D366] h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-3 bg-[#131b20] rounded-xl border border-[#202c34] text-xs text-zinc-300 font-mono flex items-center justify-between">
                <span>Anti-Spam Delay Range: {job.minDelayMs}ms - {job.maxDelayMs}ms</span>
                <span>Total Target: {job.totalTargets}</span>
              </div>
            </div>
          );
        })}
      </div>

      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg bg-[#0e1418] border border-[#1d272e] rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Buat Campaign Broadcast WhatsApp</h3>
            <form onSubmit={handleStartBroadcast} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nama Campaign</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Promo Diskon Akhir Bulan"
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Daftar Nomor Target (Pisahkan dengan koma)</label>
                <textarea
                  rows={3}
                  required
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Isi Pesan Broadcast</label>
                <textarea
                  rows={4}
                  required
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="Halo *{name}*, dapatkan promo diskon..."
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Min Delay (ms)</label>
                  <input
                    type="number"
                    value={minDelay}
                    onChange={(e) => setMinDelay(Number(e.target.value))}
                    className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Max Delay (ms)</label>
                  <input
                    type="number"
                    value={maxDelay}
                    onChange={(e) => setMaxDelay(Number(e.target.value))}
                    className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 rounded-xl bg-[#141c21] text-zinc-400 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
                >
                  Jalankan Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
