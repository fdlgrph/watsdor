import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { LoginModal } from './components/LoginModal';
import { DashboardView } from './views/DashboardView';
import { SessionsView } from './views/SessionsView';
import { SendMessageView } from './views/SendMessageView';
import { ContactsView } from './views/ContactsView';
import { GroupsView } from './views/GroupsView';
import { BroadcastView } from './views/BroadcastView';
import { AutoReplyView } from './views/AutoReplyView';
import { WebhooksView } from './views/WebhooksView';
import { ApiKeysView } from './views/ApiKeysView';
import { ApiDocsView } from './views/ApiDocsView';
import { PluginsView } from './views/PluginsView';
import { LogsView } from './views/LogsView';
import { SettingsView } from './views/SettingsView';
import { useSocket } from './hooks/useSocket';
import { apiFetch, getAuthToken, removeAuthToken } from './lib/api';
import { WASession, WAContact, WAGroup, BroadcastJob, AutoReplyRule, WebhookConfig, ApiKeyConfig, WatsdorPlugin, GatewaySettings } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<any>({ username: 'admin', role: 'admin' });
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const { socket, isConnected, metrics, logs: socketLogs } = useSocket();

  // State
  const [sessions, setSessions] = useState<WASession[]>([]);
  const [contacts, setContacts] = useState<WAContact[]>([]);
  const [groups, setGroups] = useState<WAGroup[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastJob[]>([]);
  const [autoReplies, setAutoReplies] = useState<AutoReplyRule[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKeyConfig[]>([]);
  const [plugins, setPlugins] = useState<WatsdorPlugin[]>([]);
  const [settings, setSettings] = useState<GatewaySettings | null>(null);
  const [allLogs, setAllLogs] = useState<any[]>([]);

  const fetchAllData = async () => {
    try {
      const [
        sessRes, cntRes, grpRes, bcRes, arRes, whRes, akRes, plgRes, stRes, logRes
      ] = await Promise.all([
        apiFetch('/sessions'),
        apiFetch('/contacts'),
        apiFetch('/groups'),
        apiFetch('/broadcasts'),
        apiFetch('/auto-reply'),
        apiFetch('/webhooks'),
        apiFetch('/api-keys'),
        apiFetch('/plugins'),
        apiFetch('/settings'),
        apiFetch('/logs')
      ]);

      if (sessRes.data) setSessions(sessRes.data);
      if (cntRes.data) setContacts(cntRes.data);
      if (grpRes.data) setGroups(grpRes.data);
      if (bcRes.data) setBroadcasts(bcRes.data);
      if (arRes.data) setAutoReplies(arRes.data);
      if (whRes.data) setWebhooks(whRes.data);
      if (akRes.data) setApiKeys(akRes.data);
      if (plgRes.data) setPlugins(plgRes.data);
      if (stRes.data) setSettings(stRes.data);
      if (logRes.data) setAllLogs(logRes.data);
    } catch (e) {
      console.error('Failed to load gateway data:', e);
    }
  };

  useEffect(() => {
    fetchAllData();

    // Verify token if present
    const token = getAuthToken();
    if (token) {
      apiFetch('/auth/me').then(res => {
        if (res.success && res.user) setUser(res.user);
      });
    }
  }, []);

  // Update real-time log list when socket emits
  useEffect(() => {
    if (socketLogs.length > 0) {
      setAllLogs(prev => [socketLogs[0], ...prev].slice(0, 300));
    }
  }, [socketLogs]);

  const handleLogout = () => {
    removeAuthToken();
    setUser(null);
  };

  const connectedCount = sessions.filter(s => s.status === 'CONNECTED').length;

  return (
    <div className="min-h-screen bg-[#090d0f] text-zinc-100 flex font-sans antialiased selection:bg-[#25D366] selection:text-black">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sessionCount={sessions.length}
        connectedCount={connectedCount}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <Topbar
          user={user}
          onLogout={handleLogout}
          metrics={metrics}
          onOpenLogin={() => setIsLoginOpen(true)}
          onToggleMobileMenu={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="p-3 sm:p-6 max-w-7xl mx-auto w-full space-y-6 flex-1 min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              sessions={sessions}
              metrics={metrics}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'sessions' && (
            <SessionsView
              sessions={sessions}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'send' && (
            <SendMessageView sessions={sessions} />
          )}

          {activeTab === 'contacts' && (
            <ContactsView
              contacts={contacts}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'groups' && (
            <GroupsView
              groups={groups}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'broadcast' && (
            <BroadcastView
              broadcasts={broadcasts}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'autoreply' && (
            <AutoReplyView
              rules={autoReplies}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'webhooks' && (
            <WebhooksView
              webhooks={webhooks}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'apikeys' && (
            <ApiKeysView
              apiKeys={apiKeys}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'apidocs' && <ApiDocsView />}

          {activeTab === 'plugins' && (
            <PluginsView
              plugins={plugins}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'logs' && <LogsView logs={allLogs} />}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings!}
              onRefresh={fetchAllData}
            />
          )}
        </main>
      </div>

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={(u) => setUser(u)}
      />
    </div>
  );
}
