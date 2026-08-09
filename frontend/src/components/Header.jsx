import React, { useState } from 'react';
import { Search, Bell, User, Flame } from 'lucide-react';

const Header = ({ onQuickAnalyze, trending }) => {
  const [quickUrl, setQuickUrl] = useState('');

  const handleQuickAnalyze = (e) => {
    e.preventDefault();
    if (quickUrl.trim()) {
      onQuickAnalyze(quickUrl);
      setQuickUrl('');
    }
  };

  return (
    <div className="flex flex-col w-full z-10 sticky top-0">
      {/* Ticker */}
      {trending && trending.length > 0 && (
        <div className="bg-danger/10 border-b border-danger/20 px-4 py-1.5 flex items-center gap-3 overflow-hidden text-sm">
          <Flame className="w-4 h-4 text-danger shrink-0 animate-pulse" />
          <div className="flex gap-8 animate-[marquee_20s_linear_infinite] whitespace-nowrap text-danger">
            {trending.map((t, idx) => (
              <span key={idx}>
                <strong>🔥 {t.topic}:</strong> {t.asymmetry_level} Asymmetry Detected (Lead: {t.lead_outlet})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main Header */}
      <nav className="bg-surface/80 backdrop-blur-xl shadow-sm border-b border-white/5 h-16 flex items-center justify-between px-6">
        <form onSubmit={handleQuickAnalyze} className="relative flex-1 max-w-lg group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5 group-focus-within:text-primary transition-colors" />
          <input
            type="url"
            value={quickUrl}
            onChange={(e) => setQuickUrl(e.target.value)}
            className="w-full bg-white/5 border border-transparent text-textMain placeholder-textMuted pl-10 pr-4 py-2 rounded-full focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all text-sm font-medium"
            placeholder="Search or Quick Analyze URL..."
          />
        </form>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 bg-success/10 border border-success/20 px-3 py-1.5 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
            </span>
            <span className="text-[10px] uppercase tracking-widest font-bold text-success">AI Engine Live</span>
          </div>
          
          <div className="flex items-center gap-3 border-l border-white/10 pl-6">
            <button className="text-textMuted hover:text-white transition-colors p-2 rounded-full hover:bg-white/5">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden border border-primary/30">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;
