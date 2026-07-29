import React, { useState } from 'react';
import { Users, Search, Plus, UserX, ShieldCheck, Download, Upload, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { WAContact } from '../types';

interface ContactsViewProps {
  contacts: WAContact[];
  onRefresh: () => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({ contacts, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.jid.includes(search)
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/contact/add', {
        method: 'POST',
        body: JSON.stringify({ name, phone })
      });
      setName('');
      setPhone('');
      setIsAdding(false);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleBlock = async (contact: WAContact) => {
    const endpoint = contact.isBlocked ? '/contact/unblock' : '/contact/block';
    try {
      await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ id: contact.id })
      });
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(contacts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `watsdor_contacts_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329]">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#25D366]" />
            <span>Contact Manager</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Kelola kontak penerima broadcast dan status blokir WhatsApp.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141b1f] border border-[#1d272e] text-zinc-300 text-xs hover:text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kontak</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari berdasarkan nama, nomor HP, atau JID..."
          className="w-full bg-[#0e1418] border border-[#1d272e] text-xs text-white pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#25D366]"
        />
      </div>

      {/* Table List */}
      <div className="bg-[#0e1418] rounded-2xl border border-[#1d272e] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-[#12191e] border-b border-[#1d272e] text-zinc-400 font-mono">
            <tr>
              <th className="p-3.5">NAMA KONTAK</th>
              <th className="p-3.5">NOMOR HP / JID</th>
              <th className="p-3.5">STATUS BLOKIR</th>
              <th className="p-3.5">DIBUAT PADA</th>
              <th className="p-3.5 text-right">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1a2329] text-zinc-300">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#12191d]">
                <td className="p-3.5 font-semibold text-white">{c.name}</td>
                <td className="p-3.5 font-mono text-zinc-400">{c.phone}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    c.isBlocked ? 'bg-rose-500/20 text-rose-400' : 'bg-[#25D366]/20 text-[#25D366]'
                  }`}>
                    {c.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="p-3.5 font-mono text-zinc-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                <td className="p-3.5 text-right">
                  <button
                    onClick={() => handleToggleBlock(c)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      c.isBlocked
                        ? 'bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/30'
                        : 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
                    }`}
                  >
                    {c.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm bg-[#0e1418] border border-[#1d272e] rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-3">Tambah Kontak Baru</h3>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Nama Kontak</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Nomor HP (WhatsApp)</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="6281234567890"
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
                  Simpan Kontak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
