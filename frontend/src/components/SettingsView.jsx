import React, { useState, useEffect } from 'react';
import { Settings, Moon, Sun, Monitor, Shield, Globe, Trash2, Check } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const SettingsView = () => {
  const [theme, setTheme] = useState('dark');
  const [strictDetection, setStrictDetection] = useState(true);
  const [region, setRegion] = useState('Global');
  
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (t) => {
    if (t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
  };

  const handleClearCache = () => {
    if(window.confirm("Are you sure you want to clear all local cache and saved reports?")) {
      localStorage.removeItem('saved_reports');
      import('react-hot-toast').then(({ toast }) => toast.success("Local cache cleared successfully!"));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-2">
          <Settings className="text-primary w-6 h-6" />
          <h2 className="text-xl font-bold">Settings</h2>
        </div>
        <p className="text-textMuted mb-8 text-sm">
          Configure your preferences, theme, and account settings.
        </p>

        <div className="space-y-8">
          
          {/* Section 1: Appearance */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-textMuted mb-3 px-1">Appearance</h3>
            <div className="border border-white/10 rounded-xl divide-y divide-white/10 bg-surface/30">
              
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-textMain">App Theme</h4>
                  <p className="text-sm text-textMuted mt-0.5">Select how you want the dashboard to look.</p>
                </div>
                <div className="flex bg-black/40 p-1 rounded-lg border border-white/10 w-fit">
                  <button 
                    onClick={() => handleThemeChange('light')}
                    className={cn("px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2", theme === 'light' ? 'bg-white/10 text-textMain shadow-sm' : 'text-textMuted hover:text-textMain')}
                  >
                    <Sun className="w-4 h-4" /> Light
                  </button>
                  <button 
                    onClick={() => handleThemeChange('dark')}
                    className={cn("px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2", theme === 'dark' ? 'bg-white/10 text-textMain shadow-sm' : 'text-textMuted hover:text-textMain')}
                  >
                    <Moon className="w-4 h-4" /> Dark
                  </button>
                  <button 
                    onClick={() => handleThemeChange('system')}
                    className={cn("px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2", theme === 'system' ? 'bg-white/10 text-textMain shadow-sm' : 'text-textMuted hover:text-textMain')}
                  >
                    <Monitor className="w-4 h-4" /> System
                  </button>
                </div>
              </div>
              
            </div>
          </div>

          {/* Section 2: Audit Preferences */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-textMuted mb-3 px-1">Audit Preferences</h3>
            <div className="border border-white/10 rounded-xl divide-y divide-white/10 bg-surface/30">
              
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-textMuted" />
                    <h4 className="font-semibold text-textMain">Strict Omission Detection</h4>
                  </div>
                  <p className="text-sm text-textMuted mt-0.5">Flag even minor narrative imbalances as high-risk bias.</p>
                </div>
                <button 
                  onClick={() => setStrictDetection(!strictDetection)}
                  className={cn(
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background",
                    strictDetection ? "bg-primary" : "bg-white/10"
                  )}
                >
                  <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform", strictDetection ? "translate-x-6" : "translate-x-1")} />
                </button>
              </div>
              
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-textMuted" />
                    <h4 className="font-semibold text-textMain">Default Region</h4>
                  </div>
                  <p className="text-sm text-textMuted mt-0.5">Set the geographical context for the AI fact-checker.</p>
                </div>
                <select 
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="bg-background border border-border rounded-lg py-2 px-4 text-sm text-textMain focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none min-w-[150px]"
                >
                  <option value="Global">Global</option>
                  <option value="US">United States</option>
                  <option value="UK">United Kingdom</option>
                  <option value="India">India</option>
                </select>
              </div>

            </div>
          </div>

          {/* Section 3: Data Management */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-textMuted mb-3 px-1">Data Management</h3>
            <div className="border border-white/10 rounded-xl divide-y divide-white/10 bg-surface/30">
              
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-textMain">Clear Storage</h4>
                  <p className="text-sm text-textMuted mt-0.5">Remove all saved reports and cached alerts from this browser.</p>
                </div>
                <button 
                  onClick={handleClearCache}
                  className="px-4 py-2 border border-danger/50 text-danger hover:bg-danger/10 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" /> Clear Local Cache
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SettingsView;
