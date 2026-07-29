import React, { useState } from 'react';
import { UsersRound, Plus, Link as LinkIcon, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { WAGroup } from '../types';

interface GroupsViewProps {
  groups: WAGroup[];
  onRefresh: () => void;
}

export const GroupsView: React.FC<GroupsViewProps> = ({ groups, onRefresh }) => {
  const [selectedGroup, setSelectedGroup] = useState<WAGroup | null>(groups[0] || null);
  const [isCreating, setIsCreating] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/group/create', {
        method: 'POST',
        headers: { 'x-api-key': 'wtd_live_982374982374982374982374982374' },
        body: JSON.stringify({ subject, description, members: ['6281122334455'] })
      });
      setSubject('');
      setDescription('');
      setIsCreating(false);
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
            <UsersRound className="w-5 h-5 text-purple-400" />
            <span>Group Manager</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Kelola grup WhatsApp, peserta, dan invite link otomatis.</p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Grup Baru</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Groups Sidebar */}
        <div className="lg:col-span-5 space-y-3">
          {groups.map((grp) => {
            const active = selectedGroup?.id === grp.id;
            return (
              <div
                key={grp.id}
                onClick={() => setSelectedGroup(grp)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  active
                    ? 'bg-[#121a1f] border-[#25D366]/40 shadow-md'
                    : 'bg-[#0e1418] border-[#1d272e] hover:border-[#25c460]/20'
                }`}
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-bold text-white">{grp.subject}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/20 text-purple-300">
                    {grp.membersCount} Anggota
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{grp.description || 'Tidak ada deskripsi'}</p>
                <p className="text-[10px] font-mono text-zinc-500 mt-2">JID: {grp.jid}</p>
              </div>
            );
          })}
        </div>

        {/* Group Details Panel */}
        <div className="lg:col-span-7 bg-[#0e1418] p-6 rounded-2xl border border-[#1d272e] space-y-4">
          {selectedGroup ? (
            <>
              <div>
                <span className="text-[10px] font-mono text-purple-400 uppercase tracking-wider">JID: {selectedGroup.jid}</span>
                <h3 className="text-xl font-bold text-white mt-0.5">{selectedGroup.subject}</h3>
                <p className="text-xs text-zinc-400 mt-1">{selectedGroup.description || 'Grup Komunitas WhatsApp Gateway'}</p>
              </div>

              {/* Invite Link Box */}
              <div className="p-3 bg-[#131b20] border border-[#202c34] rounded-xl flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 truncate">
                  <LinkIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                  <span className="font-mono text-zinc-300 truncate">{selectedGroup.inviteCode}</span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedGroup.inviteCode || '');
                    alert('Invite link disalin!');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#25D366]/20 text-[#25D366] font-bold text-[11px] shrink-0 hover:bg-[#25D366]/30"
                >
                  Copy Link
                </button>
              </div>

              {/* Members List */}
              <div>
                <h4 className="text-xs font-bold text-white mb-2">Daftar Anggota Grup ({selectedGroup.members?.length || 0})</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedGroup.members?.map((m, idx) => (
                    <div key={idx} className="p-2.5 bg-[#12191d] rounded-xl border border-[#1a2329] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#25D366]/20 text-[#25D366] flex items-center justify-center font-bold text-[10px]">
                          {m.name ? m.name[0] : 'U'}
                        </div>
                        <span className="text-zinc-200 font-mono">{m.jid}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        m.role === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-zinc-500">Pilih grup untuk melihat detail anggota dan link invite.</p>
          )}
        </div>
      </div>

      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm bg-[#0e1418] border border-[#1d272e] rounded-2xl p-5 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-white mb-3">Buat Grup WhatsApp Baru</h3>
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Nama Grup (Subject)</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Deskripsi Grup</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#141c21] text-zinc-400 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366] text-black font-bold text-xs"
                >
                  Buat Grup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
