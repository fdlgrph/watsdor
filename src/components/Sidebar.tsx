import React from 'react';
import {
  LayoutDashboard,
  Smartphone,
  Send,
  Users,
  UsersRound,
  Radio,
  Bot,
  Webhook,
  Key,
  Code2,
  Boxes,
  Terminal,
  Settings,
  ShieldCheck,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sessionCount: number;
  connectedCount: number;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  sessionCount,
  connectedCount,
  isOpen = false,
  onClose
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sessions', label: 'Multi Session & QR', icon: Smartphone, badge: `${connectedCount}/${sessionCount}` },
    { id: 'send', label: 'Send Message', icon: Send },
    { id: 'contacts', label: 'Contact Manager', icon: Users },
    { id: 'groups', label: 'Group Manager', icon: UsersRound },
    { id: 'broadcast', label: 'Broadcast Engine', icon: Radio },
    { id: 'autoreply', label: 'Auto Reply', icon: Bot },
    { id: 'webhooks', label: 'Webhooks', icon: Webhook },
    { id: 'apikeys', label: 'API Key Manager', icon: Key },
    { id: 'apidocs', label: 'REST API & Docs', icon: Code2 },
    { id: 'plugins', label: 'Plugin System', icon: Boxes },
    { id: 'logs', label: 'Realtime Logs', icon: Terminal },
    { id: 'settings', label: 'Settings & Deploy', icon: Settings },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    if (onClose) onClose();
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between border-b border-[#1a2227]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 flex items-center justify-center text-[#25D366] font-bold shadow-[0_0_15px_rgba(37,211,102,0.15)]">
              <span className="text-xl tracking-wider font-extrabold">W</span>
            </div>
            <div>
              <h1 className="font-bold text-white text-base tracking-wide flex items-center gap-1.5">
                WATSDOR <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30 font-semibold">v2.4</span>
              </h1>
              <p className="text-[11px] text-zinc-400 font-mono">WhatsApp Gateway API</p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1a2227]"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation items */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)] custom-scrollbar">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#18221c] text-[#25D366] border border-[#25D366]/30 font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-[#151c20]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#25D366]' : 'text-zinc-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`px-2 py-0.5 text-[10px] rounded-full font-mono font-medium ${
                    isActive ? 'bg-[#25D366]/20 text-[#25D366]' : 'bg-[#182025] text-zinc-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Status */}
      <div className="p-3.5 border-t border-[#1a2227] bg-[#090d0f]">
        <div className="flex items-center justify-between px-3 py-2 bg-[#12181c] rounded-xl border border-[#1d262c]">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#25D366]"></span>
            </span>
            <div className="text-[11px]">
              <p className="text-white font-medium">Gateway Active</p>
              <p className="text-zinc-400 text-[10px]">Baileys @itsliaaa</p>
            </div>
          </div>
          <ShieldCheck className="w-4 h-4 text-[#25D366]" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-[#0c1012] border-r border-[#1a2227] hidden md:flex flex-col h-screen sticky top-0 z-30 select-none shrink-0">
        {navContent}
      </aside>

      {/* Mobile Drawer Slide-over */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />

          {/* Sliding Panel */}
          <div className="relative w-72 max-w-[80vw] bg-[#0c1012] border-r border-[#1a2227] h-full shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
