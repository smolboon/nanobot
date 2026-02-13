import { useState } from 'react'
import { useUIStore, useProjectStore } from '../../stores'
import { Settings, User, Palette, Bell, Shield, Database, Download, Upload, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SettingsPanel() {
  const [activeSection, setActiveSection] = useState('general')
  const { theme, setTheme } = useUIStore()
  const { projects } = useProjectStore()

  const sections = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'profile', label: 'Profile', icon: <User size={18} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { id: 'privacy', label: 'Privacy', icon: <Shield size={18} /> },
    { id: 'data', label: 'Data', icon: <Database size={18} /> },
  ]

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
            <h3 className="text-lg font-semibold">General Settings</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                <div>
                  <h4 className="font-medium">Auto-save</h4>
                  <p className="text-sm text-dark-textMuted">Automatically save changes</p>
                </div>
                <Toggle defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-dark-surface rounded-lg">
                <div>
                  <h4 className="font-medium">Enable telemetry</h4>
                  <p className="text-sm text-dark-textMuted">Help improve nanobot</p>
                </div>
                <Toggle defaultChecked={false} />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'appearance' && (
          <div className="max-w-2xl space-y-6">
            <h3 className="text-lg font-semibold">Appearance</h3>
            
            <div>
              <h4 className="font-medium mb-3">Theme</h4>
              <div className="flex gap-3">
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
                  <div className="text-sm">Dark</div>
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
                  <div className="text-sm">Light</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'data' && (
          <div className="max-w-2xl space-y-6">
            <h3 className="text-lg font-semibold">Data Management</h3>
            
            <div className="space-y-3">
              <button className="flex items-center gap-3 w-full p-4 bg-dark-surface hover:bg-dark-border rounded-lg transition-colors">
                <Download size={18} />
                <div className="text-left">
                  <div className="font-medium">Export Data</div>
                  <div className="text-sm text-dark-textMuted">Download all your projects and settings</div>
                </div>
              </button>

              <button className="flex items-center gap-3 w-full p-4 bg-dark-surface hover:bg-dark-border rounded-lg transition-colors">
                <Upload size={18} />
                <div className="text-left">
                  <div className="font-medium">Import Data</div>
                  <div className="text-sm text-dark-textMuted">Restore from a backup</div>
                </div>
              </button>

              <button className="flex items-center gap-3 w-full p-4 bg-red-600/10 hover:bg-red-600/20 border border-red-600/30 rounded-lg transition-colors">
                <Trash2 size={18} className="text-red-400" />
                <div className="text-left">
                  <div className="font-medium text-red-400">Clear All Data</div>
                  <div className="text-sm text-dark-textMuted">Delete all projects and settings</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {activeSection !== 'general' && activeSection !== 'appearance' && activeSection !== 'data' && (
          <div className="flex items-center justify-center h-full text-dark-textMuted">
            <p>Settings for {activeSection} coming soon</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Toggle({ defaultChecked }: { defaultChecked: boolean }) {
  const [checked, setChecked] = useState(defaultChecked)
  
  return (
    <button
      onClick={() => setChecked(!checked)}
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
  )
}