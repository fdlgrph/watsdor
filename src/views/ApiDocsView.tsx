import React, { useState } from 'react';
import { Code2, Send, Copy, Check, Play, Terminal, BookOpen, Layers } from 'lucide-react';

export const ApiDocsView: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('send_text');
  const [selectedLang, setSelectedLang] = useState<'curl' | 'js' | 'python' | 'php'>('curl');
  const [apiKeyInput, setApiKeyInput] = useState('wtd_live_982374982374982374982374982374');
  const [copied, setCopied] = useState(false);
  const [requestBody, setRequestBody] = useState(
    JSON.stringify({ to: '6281122334455', text: 'Halo! Pesan dikirim melalui REST API Watsdor Gateway.' }, null, 2)
  );
  const [responseResult, setResponseResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const endpoints = [
    { id: 'send_text', method: 'POST', path: '/api/send/text', desc: 'Kirim pesan teks WhatsApp ke nomor atau JID grup' },
    { id: 'send_image', method: 'POST', path: '/api/send/image', desc: 'Kirim media gambar dengan caption' },
    { id: 'send_video', method: 'POST', path: '/api/send/video', desc: 'Kirim media video' },
    { id: 'send_audio', method: 'POST', path: '/api/send/audio', desc: 'Kirim rekaman suara (Voice Note)' },
    { id: 'send_document', method: 'POST', path: '/api/send/document', desc: 'Kirim dokumen PDF, Excel, ZIP' },
    { id: 'send_location', method: 'POST', path: '/api/send/location', desc: 'Kirim lokasi peta GPS' },
    { id: 'send_poll', method: 'POST', path: '/api/send/poll', desc: 'Kirim jajak pendapat (Poll)' },
    { id: 'send_button', method: 'POST', path: '/api/send/button', desc: 'Kirim pesan tombol interaktif' },
    { id: 'broadcast', method: 'POST', path: '/api/broadcast', desc: 'Jalankan campaign broadcast massal' },
    { id: 'get_status', method: 'GET', path: '/api/status', desc: 'Cek status gateway dan statistik server' },
    { id: 'get_sessions', method: 'GET', path: '/api/sessions', desc: 'Ambil daftar semua session WhatsApp' },
    { id: 'get_contacts', method: 'GET', path: '/api/contacts', desc: 'Ambil semua kontak terdaftar' },
    { id: 'get_groups', method: 'GET', path: '/api/groups', desc: 'Ambil daftar grup WhatsApp' }
  ];

  const currentEp = endpoints.find(e => e.id === selectedEndpoint) || endpoints[0];

  const generateSnippet = () => {
    const url = `http://localhost:3000${currentEp.path}`;
    if (selectedLang === 'curl') {
      return `curl -X ${currentEp.method} "${url}" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${apiKeyInput}" ${currentEp.method === 'POST' ? `\\\n  -d '${requestBody.replace(/\n/g, '')}'` : ''}`;
    } else if (selectedLang === 'js') {
      return `// Node.js (fetch)
const response = await fetch("${url}", {
  method: "${currentEp.method}",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${apiKeyInput}"
  }${currentEp.method === 'POST' ? `,\n  body: JSON.stringify(${requestBody})` : ''}
});
const data = await response.json();
console.log(data);`;
    } else if (selectedLang === 'python') {
      return `# Python (requests)
import requests

headers = {
    "x-api-key": "${apiKeyInput}",
    "Content-Type": "application/json"
}
${currentEp.method === 'POST' ? `payload = ${requestBody}\nresponse = requests.post("${url}", json=payload, headers=headers)` : `response = requests.get("${url}", headers=headers)`}
print(response.json())`;
    } else if (selectedLang === 'php') {
      return `// PHP (cURL)
$ch = curl_init("${url}");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
  "Content-Type: application/json",
  "x-api-key: ${apiKeyInput}"
]);
${currentEp.method === 'POST' ? `curl_setopt($ch, CURLOPT_POST, true);\ncurl_setopt($ch, CURLOPT_POSTFIELDS, '${requestBody.replace(/\n/g, '')}');` : ''}
$response = curl_exec($ch);
curl_close($ch);
echo $response;`;
    }
    return '';
  };

  const handleExecute = async () => {
    setLoading(true);
    setResponseResult(null);

    try {
      const options: RequestInit = {
        method: currentEp.method,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKeyInput
        }
      };

      if (currentEp.method === 'POST') {
        options.body = requestBody;
      }

      const res = await fetch(currentEp.path, options);
      const json = await res.json();
      setResponseResult({ status: res.status, ok: res.ok, data: json });
    } catch (err: any) {
      setResponseResult({ status: 500, ok: false, data: { error: err.message || 'Network error' } });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEp = (id: string) => {
    setSelectedEndpoint(id);
    const ep = endpoints.find(e => e.id === id);
    if (ep) {
      if (id === 'send_text') setRequestBody(JSON.stringify({ to: '6281122334455', text: 'Halo dari REST API Watsdor!' }, null, 2));
      else if (id === 'send_image') setRequestBody(JSON.stringify({ to: '6281122334455', mediaUrl: 'https://images.unsplash.com/photo-1614680376593-902f749f7112?w=800', caption: 'Logo Watsdor API' }, null, 2));
      else if (id === 'send_poll') setRequestBody(JSON.stringify({ to: '6281122334455', question: 'Topik Workshop?', options: ['Baileys v6', 'Docker VPS', 'Webhook Dev'] }, null, 2));
      else if (id === 'broadcast') setRequestBody(JSON.stringify({ name: 'Flash Sale API', targets: ['6281122334455', '6285566778899'], messageContent: 'Promo Diskon Gateway!' }, null, 2));
      else setRequestBody('{}');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#0d1316] p-5 rounded-2xl border border-[#1a2329] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#25D366]" />
            <span>Swagger Interactive REST API Documentation</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Dokumentasi Swagger-like sandbox untuk menguji seluruh endpoint REST API Watsdor Gateway secara langsung.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#12191d] p-2 rounded-xl border border-[#1d272e]">
          <span className="text-[11px] text-zinc-400 font-mono">API Key:</span>
          <input
            type="text"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            className="bg-[#182329] border border-[#24333d] text-xs text-emerald-400 font-mono px-2 py-1 rounded-lg w-48 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Endpoint Navigation List */}
        <div className="lg:col-span-4 bg-[#0e1418] rounded-2xl border border-[#1d272e] p-3 space-y-1.5 max-h-[600px] overflow-y-auto">
          {endpoints.map((ep) => {
            const active = selectedEndpoint === ep.id;
            return (
              <button
                key={ep.id}
                onClick={() => handleSelectEp(ep.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#15221a] border-[#25D366]/40 text-white shadow-sm'
                    : 'bg-[#12181c] border-[#1a2227] text-zinc-400 hover:text-white hover:bg-[#161f24]'
                }`}
              >
                <div className="truncate">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      ep.method === 'POST' ? 'bg-[#25D366]/20 text-[#25D366]' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {ep.method}
                    </span>
                    <span className="text-xs font-mono font-bold text-white truncate">{ep.path}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1 truncate">{ep.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Endpoint Testing & Code Generator Panel */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0e1418] border border-[#1d272e] space-y-4">
            <div className="flex items-center justify-between border-b border-[#1a2329] pb-3">
              <div className="flex items-center gap-2 font-mono">
                <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                  currentEp.method === 'POST' ? 'bg-[#25D366]/20 text-[#25D366]' : 'bg-blue-500/20 text-blue-400'
                }`}>
                  {currentEp.method}
                </span>
                <span className="text-sm font-bold text-white">{currentEp.path}</span>
              </div>
              <button
                onClick={handleExecute}
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-[#25D366] text-black font-bold text-xs hover:bg-[#20be5a] flex items-center gap-1.5 shadow-[0_0_15px_rgba(37,211,102,0.2)]"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>{loading ? 'Executing...' : 'Execute Request'}</span>
              </button>
            </div>

            <p className="text-xs text-zinc-300">{currentEp.desc}</p>

            {/* Code Generator Language Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400">Code Snippet Generator:</span>
                <div className="flex items-center gap-1 bg-[#131b20] p-1 rounded-xl border border-[#202c34]">
                  {(['curl', 'js', 'python', 'php'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold uppercase transition-colors ${
                        selectedLang === lang ? 'bg-[#25D366] text-black' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <pre className="p-4 bg-[#090d0f] border border-[#1d272e] rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto">
                  {generateSnippet()}
                </pre>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generateSnippet());
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#141d22] text-zinc-400 hover:text-white border border-[#202c34]"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#25D366]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Request Body Editor */}
            {currentEp.method === 'POST' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">JSON Payload Request Body</label>
                <textarea
                  rows={5}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full bg-[#090d0f] border border-[#1d272e] rounded-xl p-3 text-xs font-mono text-zinc-200 focus:outline-none focus:border-[#25D366]"
                />
              </div>
            )}

            {/* Live Response Inspector */}
            {responseResult && (
              <div className="p-4 bg-[#090d0f] rounded-xl border border-[#1e2a31] space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">Response Output:</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${
                    responseResult.ok ? 'bg-[#25D366]/20 text-[#25D366]' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    HTTP {responseResult.status}
                  </span>
                </div>
                <pre className="text-xs font-mono text-zinc-300 overflow-x-auto max-h-60">
                  {JSON.stringify(responseResult.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
