import React from 'react';
import { LayoutDashboard, BookOpen, Trophy, Activity, GitCompare, Calculator, Smartphone, Search, Bell, Bookmark, Settings, HelpCircle } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const Sidebar = ({ activeTab, setActiveTab }) => {
  const sections = [
    {
      title: "APPS & PAGES",
      items: [
        { id: 'dashboard', label: 'Dashboards', icon: LayoutDashboard },
        { id: 'narrative-search', label: 'Narrative Search', icon: Search },
        { id: 'xray', label: 'Fact & Bias Check', icon: BookOpen },
        { id: 'social-xray', label: 'Viral Social X-Ray', icon: Smartphone },
        { id: 'compare', label: 'Media Clash', icon: GitCompare },
        { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
        { id: 'methodology', label: 'Math Engine', icon: Calculator },
        { id: 'watchlist', label: 'Watchlist & Alerts', icon: Bell },
        { id: 'saved', label: 'Saved Reports', icon: Bookmark },
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'docs', label: 'Help & Docs', icon: HelpCircle },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-surface backdrop-blur-xl border-r border-white/5 h-screen sticky top-0 flex flex-col shrink-0 z-40">
      
      {/* Brand */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
          <Activity className="w-5 h-5 text-primary font-black" />
        </div>
        <span className="font-bold text-2xl tracking-tight text-textMain">
          NarrativeGraph
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-6">
        {sections.map((section, idx) => (
          <div key={idx} className="mb-6">
            <h3 className="px-6 text-[10px] font-bold text-textMuted uppercase tracking-widest mb-3">
              {section.title}
            </h3>
            <ul className="space-y-1.5 px-3">
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-2.5 rounded-full transition-all duration-300 text-sm font-semibold relative group overflow-hidden",
                        isActive 
                          ? "bg-primary text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] border border-primary/50" 
                          : "text-textMuted hover:text-textMain hover:bg-white/10 border border-transparent"
                      )}
                    >
                      {isActive && (
                         <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 translate-x-[-100%] animate-[shimmer_2s_infinite]" />
                      )}
                      <Icon className={cn("w-5 h-5 transition-colors relative z-10", isActive ? "text-white" : "text-textMuted group-hover:text-primary")} />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
