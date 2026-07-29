import React, { useState } from 'react';
import {
  Send,
  Image as ImageIcon,
  Video,
  Mic,
  FileText,
  MapPin,
  UserCheck,
  List,
  Sliders,
  CheckCheck,
  Smile,
  Paperclip,
  PhoneCall,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { WASession } from '../types';

interface SendMessageViewProps {
  sessions: WASession[];
}

export const SendMessageView: React.FC<SendMessageViewProps> = ({ sessions }) => {
  const [selectedSession, setSelectedSession] = useState(sessions[0]?.id || 'default-session');
  const [to, setTo] = useState('6281122334455');
  const [msgType, setMsgType] = useState<string>('text');
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [latitude, setLatitude] = useState('-6.2088');
  const [longitude, setLongitude] = useState('106.8456');
  const [pollQuestion, setPollQuestion] = useState('Pilih jadwal meeting gateway?');
  const [pollOptions, setPollOptions] = useState('Senin 10:00, Rabu 14:00, Jumat 09:00');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const messageTypes = [
    { id: 'text', label: 'Text Message', icon: FileText },
    { id: 'image', label: 'Image', icon: ImageIcon },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'audio', label: 'Voice Note / Audio', icon: Mic },
    { id: 'document', label: 'Document / PDF', icon: FileText },
    { id: 'location', label: 'Location', icon: MapPin },
    { id: 'contact', label: 'VCard Contact', icon: UserCheck },
    { id: 'poll', label: 'Poll Survey', icon: List },
    { id: 'button', label: 'Interactive Button', icon: Sliders },
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    let endpoint = `/send/${msgType}`;
    let payload: any = { sessionId: selectedSession, to };

    if (msgType === 'text') payload.text = content;
    else if (msgType === 'image') { payload.mediaUrl = mediaUrl || 'https://images.unsplash.com/photo-1614680376593-902f749f7112?w=800'; payload.caption = caption || content; }
    else if (msgType === 'video') { payload.mediaUrl = mediaUrl || 'https://www.w3schools.com/html/mov_bbb.mp4'; payload.caption = caption || content; }
    else if (msgType === 'audio') { payload.mediaUrl = mediaUrl; payload.ptt = true; }
    else if (msgType === 'document') { payload.mediaUrl = mediaUrl; payload.fileName = 'Document_Report.pdf'; }
    else if (msgType === 'location') { payload.latitude = latitude; payload.longitude = longitude; payload.name = 'Watsdor HQ Jakarta'; }
    else if (msgType === 'poll') { payload.question = pollQuestion; payload.options = pollOptions.split(',').map(s => s.trim()); }
    else if (msgType === 'button') { payload.text = content || 'Silakan pilih menu di bawah:'; payload.buttons = ['Konfirmasi', 'Bantuan', 'Batal']; }

    try {
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'x-api-key': 'wtd_live_982374982374982374982374982374' },
        body: JSON.stringify(payload)
      });

      if (res.success) {
        setStatusMessage({ type: 'success', text: 'Pesan berhasil dikirim via Baileys Engine!' });
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Gagal mengirim pesan' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Error jaringan server' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Composer Column */}
      <div className="lg:col-span-7 bg-[#0d1316] p-6 rounded-2xl border border-[#1a2329] space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Send className="w-5 h-5 text-[#25D366]" />
            <span>Interactive Message Composer</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Uji coba kirim berbagai tipe pesan WhatsApp secara realtime.</p>
        </div>

        {statusMessage && (
          <div className={`p-3 rounded-xl border text-xs font-medium ${
            statusMessage.type === 'success'
              ? 'bg-[#25D366]/10 border-[#25D366]/30 text-[#25D366]'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            {statusMessage.text}
          </div>
        )}

        <form onSubmit={handleSend} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Pilih Session WA Sender</label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#25D366]"
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.phone || s.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Nomor Tujuan (JID / Group)</label>
              <input
                type="text"
                required
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="6281234567890"
                className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#25D366] font-mono"
              />
            </div>
          </div>

          {/* Message Type Selector Pills */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-2">Tipe Pesan WhatsApp</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {messageTypes.map((t) => {
                const Icon = t.icon;
                const active = msgType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMsgType(t.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                      active
                        ? 'bg-[#18231c] border-[#25D366]/40 text-[#25D366] font-bold shadow-sm'
                        : 'bg-[#12181c] border-[#1d272e] text-zinc-400 hover:text-white hover:bg-[#161f25]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditional Inputs */}
          {msgType === 'text' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Isi Pesan Text</label>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Halo, terima kasih telah menggunakan Watsdor Gateway API..."
                className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-3 rounded-xl focus:outline-none focus:border-[#25D366]"
              />
            </div>
          )}

          {(msgType === 'image' || msgType === 'video' || msgType === 'audio' || msgType === 'document') && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Media URL (Gambar / Video / Audio / Doc)</label>
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://example.com/file.png"
                  className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#25D366] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Caption / Keterangan</label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Keterangan lampiran media..."
                  className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#25D366]"
                />
              </div>
            </div>
          )}

          {msgType === 'location' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Latitude</label>
                <input
                  type="text"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Longitude</label>
                <input
                  type="text"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>
            </div>
          )}

          {msgType === 'poll' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Pertanyaan Poll</label>
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Opsi Pilihan (Pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={pollOptions}
                  onChange={(e) => setPollOptions(e.target.value)}
                  className="w-full bg-[#12191d] border border-[#1f2b32] text-xs text-white p-2.5 rounded-xl font-mono"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20be5a] text-black font-bold text-xs transition-all shadow-[0_0_20px_rgba(37,211,102,0.25)] flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Kirim Pesan via Baileys</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Live Phone Mockup Preview Column */}
      <div className="lg:col-span-5 bg-[#0b0e10] p-6 rounded-2xl border border-[#1a2329] flex flex-col items-center justify-center relative">
        <div className="w-full max-w-xs bg-[#0b141a] rounded-[36px] border-[6px] border-[#1e2a31] overflow-hidden shadow-2xl relative">
          {/* Phone Speaker Notch */}
          <div className="bg-[#1e2a31] h-5 w-32 mx-auto rounded-b-xl mb-1 flex items-center justify-center">
            <div className="w-10 h-1 bg-[#0b141a] rounded-full"></div>
          </div>

          {/* Chat Header */}
          <div className="bg-[#1f2c34] p-3 flex items-center gap-3 border-b border-[#2b3942]">
            <div className="w-8 h-8 rounded-full bg-[#25D366] text-black flex items-center justify-center font-bold text-xs">
              W
            </div>
            <div>
              <p className="text-xs font-bold text-white leading-tight">Watsdor Gateway</p>
              <p className="text-[10px] text-[#25D366] font-mono">online</p>
            </div>
          </div>

          {/* Chat Canvas Area */}
          <div className="p-3 space-y-3 min-h-[340px] bg-[radial-gradient(#1c2930_1px,transparent_1px)] [background-size:16px_16px] flex flex-col justify-end">
            <div className="self-end max-w-[85%] bg-[#005c4b] text-white p-3 rounded-2xl rounded-tr-none shadow-md text-xs relative">
              <p className="whitespace-pre-wrap">{content || 'Halo! Ini simulasi tampilan pesan WhatsApp Gateway Watsdor.'}</p>
              {msgType === 'image' && (
                <div className="mt-2 rounded-lg overflow-hidden border border-emerald-600/30">
                  <img src={mediaUrl || 'https://images.unsplash.com/photo-1614680376593-902f749f7112?w=800'} alt="preview" className="w-full h-32 object-cover" />
                </div>
              )}
              {msgType === 'poll' && (
                <div className="mt-2 p-2 bg-[#024a3c] rounded-lg space-y-1">
                  <p className="font-bold text-[11px] text-emerald-200">📊 {pollQuestion}</p>
                  {pollOptions.split(',').map((opt, idx) => (
                    <div key={idx} className="p-1 rounded bg-[#01382d] text-[10px] text-zinc-300 flex items-center justify-between">
                      <span>{opt.trim()}</span>
                      <span className="text-emerald-400">0%</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-end gap-1 text-[9px] text-emerald-200 mt-1">
                <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <CheckCheck className="w-3 h-3 text-[#34b7f1]" />
              </div>
            </div>
          </div>

          {/* Chat Footer Mock */}
          <div className="p-2.5 bg-[#1f2c34] flex items-center gap-2 border-t border-[#2b3942]">
            <Smile className="w-4 h-4 text-zinc-400" />
            <Paperclip className="w-4 h-4 text-zinc-400" />
            <div className="bg-[#2a3942] rounded-full px-3 py-1 flex-1 text-[11px] text-zinc-400">Ketik pesan...</div>
            <div className="w-7 h-7 rounded-full bg-[#25D366] text-black flex items-center justify-center">
              <Mic className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
