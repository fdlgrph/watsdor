import React, { useState } from 'react';
import { Bot, Plus, Trash2, Edit2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { AutoReplyRule } from '../types';

interface AutoReplyViewProps {
  rules: AutoReplyRule[];
  onRefresh: () => void;
}

export const AutoReplyView: React.FC<AutoReplyViewProps> = ({ rules, onRefresh }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [keyword, setKeyword] = useState('');
  const [matchType, setMatchType] = useState<AutoReplyRule['matchType']>('keyword');
  const [responseContent, setResponseContent] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/auto-reply', {
        method: 'POST',
        body: JSON.stringify({
          name,
          keyword,
          matchType,
          responseType: 'text',
          responseContent,
          caseSensitive,
          isActive: true
        })
      });
      setIsAdding(false);
      setName('');
      setKeyword('');
      setResponseContent('');
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/auto-reply/${id}`, { method: 'DELETE' });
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
            <Bot className="w-5 h-5 text-[#25D366]" />
            <span>Auto Reply Rule Engine</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Konfigurasi balasan otomatis berdasarkan Keyword, Exact Match, Regex, Starts With, atau Contains.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Rule Auto Reply</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((rule) => (
          <div key={rule.id} className="p-5 rounded-2xl bg-[#0e1418] border border-[#1d272e] flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#25D366]/20 text-[#25D366] font-semibold border border-[#25D366]/30">
                  {rule.matchType.toUpperCase()}
                </span>
                <button
                  onClick={() => handleDelete(rule.id)}
                  className="text-zinc-500 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-sm font-bold text-white">{rule.name}</h3>
              <p className="text-xs font-mono text-emerald-400 mt-1">Keyword Trigger: "{rule.keyword}"</p>
              <div className="mt-3 p-3 rounded-xl bg-[#131b20] border border-[#202c34] text-xs text-zinc-300">
                <p className="font-semibold text-zinc-400 text-[10px] uppercase mb-1">Response Content:</p>
                <p className="whitespace-pre-wrap">{rule.responseContent}</p>
              </div>
            </div>

            <div className="text-[10px] font-mono text-zinc-500 flex items-center justify-between pt-2 border-t border-[#1a2329]">
              <span>Case Sensitive: {rule.caseSensitive ? 'Ya' : 'Tidak'}</span>
              <span>Status: Active</span>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md bg-[#0e1418] border border-[#1d272e] rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white">Tambah Rule Auto Reply</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">Nama Aturan</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Info Katalog produk"
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Keyword Pemicu</label>
                <input
                  type="text"
                  required
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Contoh: harga"
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Tipe Pencocokan (Match Type)</label>
                <select
                  value={matchType}
                  onChange={(e) => setMatchType(e.target.value as any)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                >
                  <option value="keyword">Keyword Contains</option>
                  <option value="exact">Exact Match (Sama Persis)</option>
                  <option value="startsWith">Starts With (Diawali)</option>
                  <option value="endsWith">Ends With (Diakhiri)</option>
                  <option value="regex">Regex Expression</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Isi Pesan Balasan Auto Reply</label>
                <textarea
                  rows={4}
                  required
                  value={responseContent}
                  onChange={(e) => setResponseContent(e.target.value)}
                  className="w-full bg-[#131b20] border border-[#202c34] text-xs text-white p-2.5 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="cs"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="rounded border-[#202c34] bg-[#131b20] text-[#25D366]"
                />
                <label htmlFor="cs" className="text-xs text-zinc-400">Peka Huruf Besar/Kecil (Case Sensitive)</label>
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
                  Simpan Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
