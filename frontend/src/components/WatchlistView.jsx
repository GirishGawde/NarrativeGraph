import React, { useState } from 'react';
import { Bell, ShieldAlert, Trash2, Plus, AlertTriangle, CheckCircle } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const WatchlistView = () => {
  const [alerts, setAlerts] = useState([
    { id: 1, entity: 'Election 2026', threshold: 'Integrity Score < 50', status: 'Triggered' },
    { id: 2, entity: 'Climate Policy', threshold: 'Coverage Asymmetry > 0.6', status: 'Monitoring' }
  ]);
  const [newEntity, setNewEntity] = useState('');
  const [newThreshold, setNewThreshold] = useState('Integrity Score < 50');

  const handleCreateAlert = (e) => {
    e.preventDefault();
    if (!newEntity.trim()) return;
    
    const newAlert = {
      id: Date.now(),
      entity: newEntity,
      threshold: newThreshold,
      status: 'Monitoring'
    };
    
    setAlerts([...alerts, newAlert]);
    setNewEntity('');
  };

  const handleDelete = (id) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-2">
          <Bell className="text-primary w-6 h-6" />
          <h2 className="text-xl font-bold">Watchlist & Alerts</h2>
        </div>
        <p className="text-textMuted mb-8 text-sm">
          Track specific political entities or topics and set threshold alerts for bias shifts across the media ecosystem.
        </p>

        {/* Add Alert Form */}
        <div className="bg-surface/50 border border-border rounded-xl p-6 mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-textMuted mb-4">Create New Alert</h3>
          <form onSubmit={handleCreateAlert} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-textMuted mb-1.5 uppercase tracking-wide">Entity or Topic Name</label>
              <input 
                type="text" 
                value={newEntity}
                onChange={(e) => setNewEntity(e.target.value)}
                placeholder="e.g., Election 2026" 
                className="w-full bg-background border border-border rounded-lg py-2.5 px-4 text-sm text-textMain focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                required
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-textMuted mb-1.5 uppercase tracking-wide">Alert Threshold</label>
              <select 
                value={newThreshold}
                onChange={(e) => setNewThreshold(e.target.value)}
                className="w-full bg-background border border-border rounded-lg py-2.5 px-4 text-sm text-textMain focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
              >
                <option value="Integrity Score < 50">Integrity Score &lt; 50</option>
                <option value="Coverage Asymmetry > 0.6">Coverage Asymmetry &gt; 0.6</option>
                <option value="Toxicity > High">Toxicity &gt; High</option>
                <option value="Sentiment Differential > 0.5">Sentiment Differential &gt; 0.5</option>
              </select>
            </div>
            <button 
              type="submit"
              className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Create Alert
            </button>
          </form>
        </div>

        {/* Active Alerts Grid */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-textMuted mb-4">Active Alerts</h3>
          
          {alerts.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-border/50 rounded-xl bg-surface/30">
              <ShieldAlert className="w-12 h-12 text-textMuted mb-4 opacity-20" />
              <p className="text-textMuted text-sm font-medium">No active alerts. Create one above to start monitoring.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {alerts.map(alert => (
                <div key={alert.id} className="bg-white/5 border border-white/10 rounded-xl p-5 relative group flex flex-col">
                  <button 
                    onClick={() => handleDelete(alert.id)}
                    className="absolute top-4 right-4 text-textMuted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete Alert"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                      <Bell className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-bold text-textMain text-lg truncate pr-8">{alert.entity}</h4>
                  </div>
                  
                  <div className="text-xs text-textMuted uppercase tracking-wider font-semibold mb-1">Condition</div>
                  <div className="text-sm text-textMain font-medium font-mono bg-black/30 py-1.5 px-3 rounded border border-white/5 mb-4 inline-block w-fit">
                    {alert.threshold}
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs text-textMuted font-medium">Status</span>
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold",
                      alert.status === 'Monitoring' ? "bg-success/10 text-success border border-success/20" : "bg-danger/10 text-danger border border-danger/20"
                    )}>
                      {alert.status === 'Monitoring' ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                      {alert.status === 'Monitoring' ? 'Monitoring' : 'Triggered: Bias Detected'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WatchlistView;
