import React, { useState } from 'react';
import { Award, TrendingUp, TrendingDown, Minus, Search, Filter, ExternalLink, ShieldAlert, BarChart2 } from 'lucide-react';

const LeaderboardView = ({ leaderboard }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('All'); // 'All', 'High Integrity', 'High Bias'

  if (!leaderboard || !Array.isArray(leaderboard)) {
    return (
      <div className="flex flex-col items-center justify-center py-32 animate-in fade-in">
        <ShieldAlert className="w-16 h-16 text-textMuted mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-textMain mb-2">No Outlets Analyzed Yet</h3>
        <p className="text-textMuted max-w-md text-center mb-6">
          The database is currently empty. Head over to the Fact & Bias Check tab to scan your first article and automatically generate the leaderboard.
        </p>
      </div>
    );
  }

  const filteredData = leaderboard.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.domain.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesFilter = true;
    if (filterMode === 'High Integrity') {
      matchesFilter = item.integrity_score >= 80;
    } else if (filterMode === 'High Bias') {
      matchesFilter = item.integrity_score < 65;
    }
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="glass-panel p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Award className="text-accent w-6 h-6" />
            <h2 className="text-xl font-bold">Media Integrity Leaderboard</h2>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            
            {/* Filter Chips */}
            <div className="flex flex-wrap bg-surface p-1 rounded-lg border border-border">
              {['All', 'High Integrity', 'High Bias'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    filterMode === mode 
                    ? 'bg-primary text-white shadow-sm' 
                    : 'text-textMuted hover:text-textMain hover:bg-background'
                  }`}
                >
                  {mode === 'High Integrity' ? '> 80' : mode === 'High Bias' ? '< 65' : 'All Outlets'}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64 mt-3 sm:mt-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-4 h-4" />
              <input 
                type="text"
                placeholder="Search domain or name..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-background border border-border text-textMain rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>
        
        {leaderboard.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center border-t border-border border-dashed mt-6">
            <BarChart2 className="w-12 h-12 text-textMuted mb-3 opacity-30" />
            <p className="text-textMuted">No data available yet. Analyze an article first.</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto pb-4">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-border text-textMuted text-xs tracking-wider uppercase">
                  <th className="py-4 px-4 font-semibold">Rank</th>
                  <th className="py-4 px-4 font-semibold">Outlet & Domain</th>
                  <th className="py-4 px-4 font-semibold">Articles</th>
                  <th className="py-4 px-4 font-semibold min-w-[150px]">Avg. Integrity Score</th>
                  <th className="py-4 px-4 font-semibold">Primary Bias</th>
                  <th className="py-4 px-4 font-semibold">Coverage Parity</th>
                  <th className="py-4 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredData.length > 0 ? filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 px-4 text-textMuted font-medium">#{idx + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden shrink-0 border border-white/10">
                          {item.domain ? (
                            <img src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`} alt={item.name} className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                          ) : (
                            <Award className="w-4 h-4 text-textMuted" />
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-textMain group-hover:text-primary transition-colors">{item.name}</span>
                          <span className="text-xs text-textMuted">{item.domain}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center justify-center bg-white/5 border border-white/10 rounded-full w-8 h-8 text-xs font-bold text-textMain">
                        {item.articles_analyzed || 0}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-textMain min-w-[28px]">{item.integrity_score || 0}</span>
                        <div className="flex-1 h-2 bg-white/5 border border-white/10 rounded-full overflow-hidden max-w-[100px]">
                          <div 
                            className={`h-full rounded-full ${
                              item.integrity_score > 80 ? 'bg-success' : item.integrity_score > 50 ? 'bg-accent' : 'bg-danger'
                            }`}
                            style={{ width: `${item.integrity_score || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-full border whitespace-nowrap ${
                        item.bias_rating === 'Neutral' ? 'bg-success/10 text-success border-success/20' :
                        item.bias_rating === 'Extreme' ? 'bg-danger/10 text-danger border-danger/20' :
                        item.bias_rating === 'Right-Leaning' ? 'bg-info/10 text-info border-info/20' :
                        item.bias_rating === 'Left-Leaning' ? 'bg-primary/10 text-primary border-primary/20' :
                        'bg-white/5 text-textMain border-white/10'
                      }`}>
                        {item.bias_rating || 'Neutral'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-textMuted font-mono">
                      {item.omission_rate || '1.0x'}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button 
                        onClick={() => {
                          if (item.domain && item.domain !== 'social.viral') {
                            window.open(`https://${item.domain}`, '_blank');
                          } else {
                            alert("This is a viral social media category, not a specific website!");
                          }
                        }}
                        className="inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-bold text-textMain bg-white/5 border border-white/10 rounded hover:border-primary/50 hover:text-primary transition-colors hover:bg-white/10"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-textMuted border-t border-dashed border-border/50">
                      No outlets found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardView;
