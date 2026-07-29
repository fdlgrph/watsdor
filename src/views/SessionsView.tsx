import React, { useState } from 'react';
import {
  Smartphone,
  Plus,
  RefreshCw,
  Trash2,
  Edit2,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Clock,
  Battery,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { WASession } from '../types';

interface SessionsViewProps {
  sessions: WASession[];
  onRefresh: () => void;
}

export const SessionsView: React.FC<SessionsViewProps> = ({ sessions, onRefresh }) => {
  const [newSessionName, setNewSessionName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [selectedQR, setSelectedQR] = useState<{ session: WASession; qrDataUrl?: string; countdown?: number } | null>(null);
  const [simulatedPhone, setSimulatedPhone] = useState('6281234567890');
  const [loading, setLoading] = useState(false);
  const [renameModal, setRenameModal] = useState<{ id: string; name: string } | null>(null);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionName) return;
    setLoading(true);
    try {
      const res = await apiFetch('/session/create', {
        method: 'POST',
        body: JSON.stringify({ name: newSessionName })
      });
      if (res.success && res.data) {
        setNewSessionName('');
        setIsAdding(false);
        onRefresh();
        // Show QR
        setSelectedQR({ session: res.data, qrDataUrl: res.data.qrCode, countdown: 30 });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleScanQR = async (sessionId: string) => {
    setLoading(true);
    try {
      const res = await apiFetch('/session/scan', {
        method: 'POST',
        body: JSON.stringify({ sessionId, phone: simulatedPhone })
      });
      if (res.success) {
        setSelectedQR(null);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = async (sessionId: string) => {
    try {
      await apiFetch('/session/restart', {
        method: 'POST',
        body: JSON.stringify({ sessionId })
      });
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (sessionId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus session WhatsApp ini?')) return;
    try {
      await apiFetch('/session/delete', {
        method: 'POST',
        body: JSON.stringify({ sessionId })
      });
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameModal) return;
    try {
      await apiFetch('/session/rename', {
        method: 'POST',
        body: JSON.stringify({ sessionId: renameModal.id, name: renameModal.name })
      });
      setRenameModal(null);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#25D366]" />
            <span>Multi Session Manager</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Kelola banyak nomor WhatsApp secara independen dengan Baileys Engine architecture.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20be5a] text-black font-bold text-xs transition-all shadow-[0_0_15px_rgba(37,211,102,0.2)]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Session Baru</span>
        </button>
      </div>

      {/* Session Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions.map((sess) => {
          const isConnected = sess.status === 'CONNECTED';
          return (
            <div
              key={sess.id}
              className={`p-5 rounded-2xl bg-[#0e1418] border transition-all flex flex-col justify-between ${
                isConnected ? 'border-[#25D366]/30 shadow-[0_0_20px_rgba(37,211,102,0.05)]' : 'border-[#1e282f]'
              }`}
            >
              <div>
                {/* Session Status Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">ID: {sess.id}</span>
                    <h3 className="text-base font-bold text-white">{sess.name}</h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                      isConnected
                        ? 'bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#25D366] animate-pulse' : 'bg-amber-400'}`}></span>
                    {sess.status}
                  </span>
                </div>

                {/* Device Specs & Info */}
                {isConnected ? (
                  <div className="space-y-2 p-3 rounded-xl bg-[#12191d] border border-[#1b242b] text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Nomor WA:</span>
                      <span className="font-mono font-bold text-[#25D366]">{sess.phone}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Push Name:</span>
                      <span className="font-medium text-white">{sess.pushName || '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Baterai:</span>
                      <span className="font-mono text-zinc-300 flex items-center gap-1">
                        <Battery className="w-3.5 h-3.5 text-[#25D366]" /> {sess.battery || 95}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Platform:</span>
                      <span className="text-zinc-300 truncate max-w-[140px]">{sess.platform || 'Linux Baileys'}</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#131a1f] border border-[#1e272e] text-center space-y-2">
                    <AlertCircle className="w-6 h-6 text-amber-400 mx-auto" />
                    <p className="text-xs text-zinc-300">Session belum terhubung ke WhatsApp.</p>
                    <button
                      onClick={() => setSelectedQR({ session: sess, qrDataUrl: sess.qrCode, countdown: 30 })}
                      className="px-3 py-1.5 rounded-lg bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a] transition-colors inline-flex items-center gap-1.5"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Scan QR Code</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#1a2329]">
                <button
                  onClick={() => setRenameModal({ id: sess.id, name: sess.name })}
                  className="p-2 rounded-xl bg-[#141b1f] hover:bg-[#1c262d] text-zinc-400 hover:text-white border border-[#202b32] transition-colors text-xs flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Rename</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRestart(sess.id)}
                    title="Restart Session"
                    className="p-2 rounded-xl bg-[#141b1f] hover:bg-[#1c262d] text-emerald-400 border border-[#202b32] transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(sess.id)}
                    title="Hapus Session"
                    className="p-2 rounded-xl bg-[#141b1f] hover:bg-rose-500/20 text-rose-400 border border-[#202b32] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Session Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0e1418] border border-[#1e282f] rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Tambah Session WhatsApp Baru</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Masukkan nama pengenal session (contoh: CS Utama, Sales Jakarta, Notification Bot).
            </p>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">Nama Session</label>
                <input
                  type="text"
                  required
                  value={newSessionName}
                  onChange={(e) => setNewSessionName(e.target.value)}
                  placeholder="Contoh: Gateway CS 01"
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-3 rounded-xl focus:outline-none focus:border-[#25D366]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 rounded-xl bg-[#141c21] text-zinc-400 hover:text-white text-xs border border-[#202b32]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
                >
                  {loading ? 'Memproses...' : 'Buat Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Scanner Modal */}
      {selectedQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-sm bg-[#0e1418] border border-[#25D366]/40 rounded-2xl p-6 text-center relative overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Scan QR Code WhatsApp</h3>
              <button
                onClick={() => setSelectedQR(null)}
                className="text-zinc-500 hover:text-white text-xs"
              >
                ✕ Close
              </button>
            </div>

            <p className="text-xs text-zinc-400 mb-4">
              Buka WhatsApp di HP Anda &gt; Menu &gt; Perangkat Tertaut &gt; Tautkan Perangkat.
            </p>

            {/* QR Display Frame */}
            <div className="p-4 bg-white rounded-2xl inline-block shadow-inner mb-4 relative">
              {selectedQR.qrDataUrl ? (
                <img src={selectedQR.qrDataUrl} alt="WhatsApp QR Code" className="w-56 h-56 mx-auto object-contain" />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-zinc-500 font-mono text-xs">
                  Generating QR...
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-mono text-zinc-400 mb-5">
              <Clock className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Auto Refresh dalam 30 detik</span>
            </div>

            {/* Simulator Quick Action */}
            <div className="p-3 bg-[#131b20] border border-[#202c34] rounded-xl text-left space-y-2">
              <p className="text-[11px] font-bold text-zinc-300">Simulasi Scan QR (Preview Mode):</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={simulatedPhone}
                  onChange={(e) => setSimulatedPhone(e.target.value)}
                  placeholder="Nomor WA (mis: 628123...)"
                  className="bg-[#182329] border border-[#24333d] text-xs text-white px-3 py-1.5 rounded-lg flex-1 font-mono focus:outline-none"
                />
                <button
                  onClick={() => handleScanQR(selectedQR.session.id)}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-lg bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
                >
                  Simulate Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-xs bg-[#0e1418] border border-[#1e282f] rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-3">Rename Session</h3>
            <form onSubmit={handleRename} className="space-y-3">
              <input
                type="text"
                value={renameModal.name}
                onChange={(e) => setRenameModal({ ...renameModal, name: e.target.value })}
                className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#25D366]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenameModal(null)}
                  className="px-3 py-1.5 rounded-lg bg-[#141c21] text-zinc-400 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366] text-black font-bold text-xs"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
