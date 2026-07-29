import React from 'react';
import {
  Search,
  Bell,
  Cpu,
  Zap,
  User,
  LogOut,
  ExternalLink,
  ShieldAlert,
  Menu
} from 'lucide-react';

interface TopbarProps {
  user: any;
  onLogout: () => void;
  metrics: any;
  onOpenLogin: () => void;
  onToggleMobileMenu?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  user,
  onLogout,
  metrics,
  onOpenLogin,
  onToggleMobileMenu
}) => {
  return (
    <header className="h-16 border-b border-[#1a2227] bg-[#0c1012]/80 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left controls: Mobile menu toggle + Search */}
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={onToggleMobileMenu}
          className="p-2 rounded-xl bg-[#12171a] border border-[#1d262c] text-zinc-300 md:hidden hover:text-white"
          aria-label="Toggle mobile menu"
        >
          <Menu className="w-5 h-5 text-[#25D366]" />
        </button>

        <div className="relative w-36 sm:w-64 md:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari endpoint, kontak..."
            className="w-full bg-[#12171a] border border-[#1d262c] text-xs text-white pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-[#25D366] transition-colors placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* Topbar Right Quick Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Latency & Ping */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#12171a] border border-[#1d262c] text-xs text-zinc-300 font-mono">
          <Zap className="w-3.5 h-3.5 text-[#25D366]" />
          <span>{metrics?.pingMs || 18}ms</span>
          <span className="text-zinc-600">|</span>
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>CPU {metrics?.cpuUsagePercent || 12}%</span>
        </div>

        {/* API Docs Button */}
        <a
          href="#apidocs"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#17221b] border border-[#25D366]/30 text-xs font-semibold text-[#25D366] hover:bg-[#1f2f25] transition-colors"
        >
          <span>Swagger API</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        {/* User Auth Info */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-[#1a2227]">
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#12171a] border border-[#1d262c]">
              <div className="w-7 h-7 rounded-lg bg-[#25D366]/20 border border-[#25D366]/40 flex items-center justify-center text-[#25D366] text-xs font-bold">
                A
              </div>
              <div className="text-left text-xs hidden lg:block">
                <p className="text-white font-medium leading-none">{user.username || 'Admin'}</p>
                <p className="text-[10px] text-[#25D366] font-mono mt-0.5">Super Administrator</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              title="Logout"
              className="p-2 rounded-xl bg-[#161c20] hover:bg-rose-500/20 hover:text-rose-400 text-zinc-400 border border-[#1d262c] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl bg-[#25D366] text-black font-semibold text-xs hover:bg-[#20bd5a] transition-all shadow-[0_0_15px_rgba(37,211,102,0.2)]"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Login Portal</span>
          </button>
        )}
      </div>
    </header>
  );
};
