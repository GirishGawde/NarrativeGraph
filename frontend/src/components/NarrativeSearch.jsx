import React, { useState } from 'react';
import { Search, Loader2, ArrowRight, Activity, BookOpen, AlertCircle, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const NarrativeSearch = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch('http://localhost:8000/api/search-perspectives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Search failed');
      
      setResults(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderArticleCard = (article, type) => {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-4 hover:border-primary/50 hover:bg-white/10 transition-colors shadow-sm">
        <h4 className="font-bold text-textMain text-sm mb-2">{article.title}</h4>
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="font-semibold text-textMuted">{article.source}</span>
          <span className={cn(
            "px-2 py-0.5 rounded border font-bold uppercase tracking-wide",
            type === 'governing' ? "bg-primary/10 text-primary border-primary/20" : "bg-danger/10 text-danger border-danger/20"
          )}>
            {article.bias}
          </span>
        </div>
        <p className="text-zinc-300 text-sm leading-relaxed">{article.summary}</p>
        <button className="mt-4 flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors">
          Read Analysis <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      
      {/* Header & Search Bar */}
      <div className="glass-panel p-8 text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 border border-primary/30 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
          <Search className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-3xl font-black text-white mb-3 tracking-tight">Narrative Search</h2>
        <p className="text-zinc-400 max-w-xl mb-8">
          Explore how different political factions and media outlets are framing today's biggest stories. We group the news into structural narratives.
        </p>

        <form onSubmit={handleSearch} className="w-full max-w-2xl relative group">
          <input 
            type="text" 
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search topics (e.g. 'Economic Reform', 'Climate Policy')"
            className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-6 pr-32 text-white focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-colors text-lg font-medium shadow-sm"
          />
          <button 
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-2 top-2 bottom-2 bg-primary hover:bg-primary/90 text-white px-6 rounded-full font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/30 text-danger p-4 rounded-lg flex items-center justify-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Results Grid */}
      {results && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Column 1: Governing */}
          <div className="glass-panel p-6 border-t-4 border-t-primary">
            <h3 className="font-bold text-lg text-white mb-1 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" /> Governing Alignment
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Perspectives framing the topic favorably toward the establishment.</p>
            <div>
              {results.governing?.map((article, i) => <div key={i}>{renderArticleCard(article, 'governing')}</div>)}
            </div>
          </div>

          {/* Column 2: Consensus */}
          <div className="glass-panel p-6 border-t-4 border-t-success bg-success/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Activity className="w-24 h-24 text-success" />
            </div>
            <h3 className="font-bold text-lg text-white mb-1 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-success" /> AI Objective Consensus
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Synthesized, facts-only breakdown stripped of partisan framing.</p>
            
            <div className="bg-white/5 border border-success/30 p-5 rounded-xl relative z-10 shadow-sm backdrop-blur-sm">
              <p className="text-sm text-zinc-300 leading-relaxed mb-4">
                {results.consensus?.summary}
              </p>
              <h4 className="text-xs uppercase tracking-wider text-success font-bold mb-3">Key Facts</h4>
              <ul className="space-y-3">
                {results.consensus?.key_facts?.map((fact, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-zinc-300">
                    <span className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 3: Opposition */}
          <div className="glass-panel p-6 border-t-4 border-t-danger">
            <h3 className="font-bold text-lg text-white mb-1 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-danger" /> Opposition Alignment
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Perspectives favoring alternative viewpoints or critical of the establishment.</p>
            <div>
              {results.opposition?.map((article, i) => <div key={i}>{renderArticleCard(article, 'opposition')}</div>)}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default NarrativeSearch;
