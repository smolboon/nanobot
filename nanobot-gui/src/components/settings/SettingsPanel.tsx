import { useState, useEffect } from 'react';
import { useUIStore, useProjectStore } from '../../stores';
import { Settings, User, Palette, Bell, Shield, Database, Download, Upload, Trash2, Save, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SettingsPanel() {
  const [activeSection, setActiveSection] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const { theme, setTheme, connectionStatus } = useUIStore();
  const { projects } = useProjectStore();
  
  // Settings state
  const [autoSave, setAutoSave] = useState(true);
  const [enableTelemetry, setEnableTelemetry] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [username, setUsername] = useState('User');
  const [email, setEmail] = useState('');

  const sections = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'profile', label: 'Profile', icon: <User size={18} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { id: 'privacy', label: 'Privacy', icon: <Shield size={18} /> },
    { id: 'data', label: 'Data', icon: <Database size={18} /> },
  ];

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
    }, 1000);
  };

  const handleExport = () => {
    const data = {
      projects,
      settings: {
        autoSave,
        enableTelemetry,
        notifications,
        theme,
      },
      exportDate: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nanobot-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target?.result as string);
            console.log('Import data:', data);
            alert('Import successful! (Demo only)');
          } catch {
            alert('Invalid file format');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <div className="w-56 border-r border-dark-border p-4">
        <h2 className="font-semibold mb-4">Settings</h2>
        <nav className="space-y-1">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                activeSection === section.id
                  ? "bg-primary-600 text-white"
                  : "hover:bg-dark-border text-dark-textMuted"
              )}
            >
              {section.icon}
              <span>{section.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeSection === 'general' && (
          <div className="max-w-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">General Settings</h3>
                <p className="text-sm text-dark-textMuted">Configure basic application settings</p>
              </div>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-lg transition-colors"
              >
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>Save</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                <div>
                  <h4 className="font-medium">Auto-save</h4>
                  <p className="text-sm text-dark-textMuted">Automatically save changes</p>
                </div>
                <Toggle checked={autoSave} onChange={setAutoSave} />
              </div>

              <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                <div>
                  <h4 className="font-medium">Enable telemetry</h4>
                  <p className="text-sm text-dark-textMuted">Help improve nanobot by sending usage data</p>
                </div>
                <Toggle checked={enableTelemetry} onChange={setEnableTelemetry} />
              </div>

              <div className="p-4 bg-dark-surface rounded-lg">
                <h4 className="font-medium mb-2">Gateway Status</h4>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    connectionStatus === 'connected' ? "bg-green-500" : 
                    connectionStatus === 'reconnecting' ? "bg-yellow-500 animate-pulse" : "bg-red-500"
                  )} />
                  <span className="text-sm text-dark-textMuted capitalize">{connectionStatus}</span>
                  <span className="text-xs text-dark-textMuted ml-auto">ws://localhost:18791</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'profile' && (
          <div className="max-w-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Profile</h3>
                <p className="text-sm text-dark-textMuted">Manage your account information</p>
              </div>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-lg transition-colors"
              >
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>Save</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-dark-surface rounded-lg">
                <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-2xl font-bold">
                  {username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-medium">Avatar</h4>
                  <p className="text-sm text-dark-textMuted">Based on your username</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'appearance' && (
          <div className="max-w-2xl space-y-6">
            <h3 className="text-lg font-semibold">Appearance</h3>
            
            <div>
              <h4 className="font-medium mb-3">Theme</h4>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTheme('dark')}
                  className={cn(
                    "flex-1 p-4 rounded-lg border-2 transition-colors",
                    theme === 'dark' 
                      ? 'border-primary-500 bg-primary-500/10' 
                      : 'border-dark-border hover:border-dark-textMuted'
                  )}
                >
                  <div className="text-2xl mb-2">🌙</div>
                  <div className="text-sm font-medium">Dark</div>
                  <div className="text-xs text-dark-textMuted">Easy on the eyes</div>
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={cn(
                    "flex-1 p-4 rounded-lg border-2 transition-colors",
                    theme === 'light' 
                      ? 'border-primary-500 bg-primary-500/10' 
                      : 'border-dark-border hover:border-dark-textMuted'
                  )}
                >
                  <div className="text-2xl mb-2">☀️</div>
                  <div className="text-sm font-medium">Light</div>
                  <div className="text-xs text-dark-textMuted">Classic look</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div className="max-w-2xl space-y-6">
            <h3 className="text-lg font-semibold">Notifications</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                <div>
                  <h4 className="font-medium">Enable notifications</h4>
                  <p className="text-sm text-dark-textMuted">Receive notifications for important events</p>
                </div>
                <Toggle checked={notifications} onChange={setNotifications} />
              </div>

              <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                <div>
                  <h4 className="font-medium">Task reminders</h4>
                  <p className="text-sm text-dark-textMuted">Get notified about task deadlines</p>
                </div>
                <Toggle checked={notifications} onChange={() => {}} />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'privacy' && (
          <div className="max-w-2xl space-y-6">
            <h3 className="text-lg font-semibold">Privacy & Security</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-dark-surface rounded-lg">
                <h4 className="font-medium mb-2">Data Storage</h4>
                <p className="text-sm text-dark-textMuted">
                  All your data is stored locally on your device. No data is sent to external servers 
                  except when communicating with AI providers.
                </p>
              </div>

              <div className="p-4 bg-dark-surface rounded-lg">
                <h4 className="font-medium mb-2">API Keys</h4>
                <p className="text-sm text-dark-textMuted">
                  API keys are stored in <code className="bg-dark-bg px-1 rounded">~/.nanobot/config.json</code> 
                  with restricted file permissions.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'data' && (
          <div className="max-w-2xl space-y-6">
            <h3 className="text-lg font-semibold">Data Management</h3>
            
            <div className="space-y-3">
              <button 
                onClick={handleExport}
                className="flex items-center gap-3 w-full p-4 bg-dark-surface hover:bg-dark-border rounded-lg transition-colors"
              >
                <Download size={18} />
                <div className="text-left">
                  <div className="font-medium">Export Data</div>
                  <div className="text-sm text-dark-textMuted">Download all your projects and settings</div>
                </div>
              </button>

              <button 
                onClick={handleImport}
                className="flex items-center gap-3 w-full p-4 bg-dark-surface hover:bg-dark-border rounded-lg transition-colors"
              >
                <Upload size={18} />
                <div className="text-left">
                  <div className="font-medium">Import Data</div>
                  <div className="text-sm text-dark-textMuted">Restore from a backup</div>
                </div>
              </button>

              <button 
                onClick={() => {
                  if (confirm('Are you sure you want to delete all data? This cannot be undone.')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="flex items-center gap-3 w-full p-4 bg-red-600/10 hover:bg-red-600/20 border border-red-600/30 rounded-lg transition-colors"
              >
                <Trash2 size={18} className="text-red-400" />
                <div className="text-left">
                  <div className="font-medium text-red-400">Clear All Data</div>
                  <div className="text-sm text-dark-textMuted">Delete all projects and settings</div>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        "w-12 h-6 rounded-full transition-colors relative",
        checked ? "bg-primary-600" : "bg-dark-border"
      )}
    >
      <div className={cn(
        "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
        checked ? "left-7" : "left-1"
      )} />
    </button>
  );
}