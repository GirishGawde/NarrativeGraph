import React, { useState } from 'react';
import { GitCompare, Loader2, Search, ArrowRight, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';

const CompareView = () => {
  const [topic, setTopic] = useState('');
  const [outletA, setOutletA] = useState('');
  const [outletB, setOutletB] = useState('');
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState(null);

  const outlets = [
    "Global News", "The Daily Chronicle", "Centrist Times", "Echo Chamber Weekly", "TruthLine", "Daily Bulletin"
  ];

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!topic || !outletA || !outletB) return;
    
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/compare-outlets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outlet_a: outletA, outlet_b: outletB, topic })
      });
      const data = await res.json();
      setComparison(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentBar = (sentiment) => {
    const width = Math.abs(sentiment) * 100;
    const isPositive = sentiment >= 0;
    return (
      <div className="w-full h-4 bg-background rounded-full overflow-hidden flex relative border border-border">
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border z-10" />
        <div className="flex-1 flex justify-end">
          {!isPositive && (
            <div className="h-full bg-danger" style={{ width: `${width}%` }} />
          )}
        </div>
        <div className="flex-1">
          {isPositive && (
            <div className="h-full bg-success" style={{ width: `${width}%` }} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-primary/20 text-primary rounded-lg">
            <GitCompare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Media Clash</h2>
            <p className="text-textMuted text-sm">Compare narrative framing between two outlets on a specific topic.</p>
          </div>
        </div>

        <form onSubmit={handleCompare} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-textMuted uppercase mb-1">Topic</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-4 h-4" />
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Election 2026"
                className="w-full bg-background border border-border text-textMain rounded-lg py-2.5 pl-10 pr-4 focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </div>
          </div>
          
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-textMuted uppercase mb-1">Outlet A</label>
            <select 
              value={outletA} 
              onChange={(e) => setOutletA(e.target.value)}
              className="w-full bg-background border border-border text-textMain rounded-lg py-2.5 px-4 focus:border-primary focus:ring-1 focus:ring-primary"
              required
            >
              <option value="" disabled>Select Outlet</option>
              {outlets.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          <div className="flex items-center justify-center pb-2 px-2 text-textMuted font-bold text-lg">VS</div>

          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-textMuted uppercase mb-1">Outlet B</label>
            <select 
              value={outletB} 
              onChange={(e) => setOutletB(e.target.value)}
              className="w-full bg-background border border-border text-textMain rounded-lg py-2.5 px-4 focus:border-primary focus:ring-1 focus:ring-primary"
              required
            >
              <option value="" disabled>Select Outlet</option>
              {outlets.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70 w-full md:w-auto"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Compare'}
          </button>
        </form>
      </div>

      {comparison && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          
          {/* Asymmetry Highlight */}
          <div className="bg-danger/10 border border-danger/20 p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-danger" />
              <div>
                <h4 className="font-bold text-danger">Asymmetry Alert</h4>
                <p className="text-sm text-danger">{comparison.asymmetry_gap}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Outlet A */}
            <div className="glass-panel p-6 border-t-4 border-t-success">
              <h3 className="text-2xl font-bold mb-4">{comparison.outlet_a.name}</h3>
              
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-1 text-textMuted">
                  <span>Coverage Volume</span>
                  <span className="font-bold text-textMain">{comparison.outlet_a.coverage_count} mentions</span>
                </div>
                <div className="w-full bg-background border border-border rounded-full h-2">
                  <div className="bg-success h-full rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex justify-between text-sm mb-1 text-textMuted">
                  <span>Targeted Sentiment</span>
                  <span className="font-bold text-textMain">{comparison.outlet_a.sentiment.toFixed(2)}</span>
                </div>
                {getSentimentBar(comparison.outlet_a.sentiment)}
                <div className="flex justify-between text-xs text-textMuted mt-1">
                  <span>Negative</span><span>Neutral</span><span>Positive</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-textMuted uppercase">Top Framing Words</span>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {comparison.outlet_a.top_words.map(w => (
                    <span key={w} className="bg-background text-textMain px-2.5 py-1 rounded-md text-sm border border-border">{w}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Outlet B */}
            <div className="glass-panel p-6 border-t-4 border-t-danger">
              <h3 className="text-2xl font-bold mb-4">{comparison.outlet_b.name}</h3>
              
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-1 text-textMuted">
                  <span>Coverage Volume</span>
                  <span className="font-bold text-textMain">{comparison.outlet_b.coverage_count} mentions</span>
                </div>
                <div className="w-full bg-background border border-border rounded-full h-2">
                  <div className="bg-danger h-full rounded-full" style={{ width: '15%' }}></div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex justify-between text-sm mb-1 text-textMuted">
                  <span>Targeted Sentiment</span>
                  <span className="font-bold text-textMain">{comparison.outlet_b.sentiment.toFixed(2)}</span>
                </div>
                {getSentimentBar(comparison.outlet_b.sentiment)}
                <div className="flex justify-between text-xs text-textMuted mt-1">
                  <span>Negative</span><span>Neutral</span><span>Positive</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-textMuted uppercase">Top Framing Words</span>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {comparison.outlet_b.top_words.map(w => (
                    <span key={w} className="bg-background text-textMain px-2.5 py-1 rounded-md text-sm border border-border">{w}</span>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default CompareView;
