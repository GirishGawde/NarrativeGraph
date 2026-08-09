import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Globe, FileText, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react';

const OutletLogo = ({ domain, name }) => {
  const cleanDomain = domain ? domain.replace(/^(https?:\/\/)?(www\.)?/, '') : '';
  const logoUrl = `https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=128`;
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full border border-border bg-surface overflow-hidden flex items-center justify-center shadow-sm">
        <img 
          src={logoUrl} 
          alt={name} 
          className="w-full h-full object-cover"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>
      <div>
        <span className="font-semibold text-sm text-textMain block">{name}</span>
        <span className="text-xs text-textMuted block">{cleanDomain}</span>
      </div>
    </div>
  );
};

const DashboardView = ({ leaderboard = [] }) => {
  
  // Compute High-Density Metrics
  const metrics = useMemo(() => {
    const outlets = leaderboard || [];
    const totalOutlets = outlets.length;
    let totalArticles = 0;
    let totalScore = 0;
    
    let biasCounts = {
      'Neutral': 0,
      'Left-Leaning': 0,
      'Right-Leaning': 0,
      'Extreme': 0
    };

    outlets.forEach(o => {
      totalArticles += (o.articles_analyzed || 0);
      totalScore += (o.integrity_score || 0);
      
      const bias = o.bias_rating || 'Neutral';
      if (biasCounts[bias] !== undefined) {
        biasCounts[bias]++;
      } else {
        biasCounts['Neutral']++; // fallback
      }
    });

    const avgIntegrity = totalOutlets > 0 ? (totalScore / totalOutlets).toFixed(1) : 0;
    
    const pieData = [
      { name: 'Neutral', value: biasCounts['Neutral'], fill: '#71dd37' },
      { name: 'Left-Leaning', value: biasCounts['Left-Leaning'], fill: '#696cff' },
      { name: 'Right-Leaning', value: biasCounts['Right-Leaning'], fill: '#03c3ec' },
      { name: 'Extreme', value: biasCounts['Extreme'], fill: '#ff3e1d' }
    ].filter(d => d.value > 0);

    return { totalOutlets, totalArticles, avgIntegrity, pieData };
  }, [leaderboard]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-textMain">Media Intelligence Command Center</h2>
      </div>

      {/* High-Density Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <Globe className="w-32 h-32" />
          </div>
          <div>
            <h4 className="text-textMuted font-medium mb-1">Outlets Monitored</h4>
            <div className="text-4xl font-black text-textMain">{metrics.totalOutlets}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <FileText className="w-32 h-32" />
          </div>
          <div>
            <h4 className="text-textMuted font-medium mb-1">Articles Analyzed</h4>
            <div className="text-4xl font-black text-textMain">{metrics.totalArticles}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-info/10 text-info flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <ShieldCheck className="w-32 h-32" />
          </div>
          <div>
            <h4 className="text-textMuted font-medium mb-1">Global Avg Integrity</h4>
            <div className="text-4xl font-black text-textMain">{metrics.avgIntegrity}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-success/10 text-success flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Real-Time Audit Stream */}
        <div className="md:col-span-8 glass-panel flex flex-col h-[400px]">
          <div className="p-6 border-b border-border/50 flex items-center justify-between">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-danger animate-pulse"></span>
              Real-Time Audit Stream
            </h3>
          </div>
          <div className="p-0 overflow-y-auto flex-1">
            {leaderboard && leaderboard.length > 0 ? (
              <ul className="divide-y divide-white/5">
                {leaderboard.map((item, idx) => (
                  <li key={item.id || idx} className="p-4 hover:bg-white/5 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-0 justify-between">
                    <OutletLogo domain={item.domain} name={item.name} />
                    <div className="flex items-center justify-between sm:justify-end gap-4 md:gap-6 w-full sm:w-auto border-t border-white/5 sm:border-0 pt-3 sm:pt-0">
                      <div className="text-right">
                        <div className="text-xs text-textMuted uppercase tracking-wider font-semibold mb-1">Integrity</div>
                        <div className={`font-bold ${item.integrity_score > 80 ? 'text-success' : item.integrity_score > 50 ? 'text-accent' : 'text-danger'}`}>
                          {item.integrity_score || 0}
                        </div>
                      </div>
                      <div className="text-right min-w-[100px]">
                        <div className="text-xs text-textMuted uppercase tracking-wider font-semibold mb-1">Bias</div>
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wide border ${
                          item.bias_rating === 'Neutral' ? 'bg-success/10 text-success border-success/20' :
                          item.bias_rating === 'Extreme' ? 'bg-danger/10 text-danger border-danger/20' :
                          item.bias_rating === 'Right-Leaning' ? 'bg-info/10 text-info border-info/20' :
                          item.bias_rating === 'Left-Leaning' ? 'bg-primary/10 text-primary border-primary/20' :
                          'bg-white/5 text-textMain border-white/10'
                        }`}>
                          {item.bias_rating || 'Neutral'}
                        </span>
                      </div>
                      <button 
                        className="text-textMuted hover:text-primary transition-colors"
                        onClick={() => {
                          if (item.domain && item.domain !== 'social.viral') {
                            window.open(`https://${item.domain}`, '_blank');
                          } else {
                            alert("This is a viral social media category, not a specific website!");
                          }
                        }}
                        title="Visit Outlet Website"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-textMuted p-6 text-center">
                <AlertTriangle className="w-12 h-12 mb-3 opacity-20" />
                <p>No audits yet. Run your first analysis in the Fact & Bias Check to start the stream.</p>
              </div>
            )}
          </div>
        </div>

        {/* Bias Distribution Chart */}
        <div className="md:col-span-4 glass-panel p-6 flex flex-col">
          <h3 className="font-bold text-lg mb-6 text-textMain">Bias Distribution</h3>
          
          {metrics.pieData.length > 0 ? (
            <div className="flex-1 flex flex-col justify-center items-center">
              <div className="h-48 w-full relative mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {metrics.pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#2b2c40', borderColor: '#435971', borderRadius: '8px', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="w-full grid grid-cols-2 gap-3 mt-auto">
                {metrics.pieData.map((entry, i) => (
                  <div key={i} className="flex items-center gap-2 bg-surface p-2 rounded border border-border">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.fill }}></span>
                    <span className="text-xs font-semibold text-textMain flex-1">{entry.name}</span>
                    <span className="text-xs font-mono text-textMuted">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
             <div className="h-full flex flex-col items-center justify-center text-textMuted p-6 text-center">
              <p>Insufficient data to render chart.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default DashboardView;
