import React, { useState, useEffect } from 'react';
import CommunityNotes from './CommunityNotes';
import { Search, Loader2, AlertTriangle, Info } from 'lucide-react';
import OwnershipCard from './OwnershipCard';
import ArticleNeutralizer from './ArticleNeutralizer';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const LexiconXRayView = ({ initialUrl }) => {
  const [url, setUrl] = useState(initialUrl || '');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialUrl && initialUrl !== url) {
      setUrl(initialUrl);
      handleAnalyzeEvent(initialUrl);
    } else if (initialUrl && !analysis && !loading) {
      handleAnalyzeEvent(initialUrl);
    }
  }, [initialUrl]);

  const handleAnalyzeEvent = async (targetUrl) => {
    if (!targetUrl) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch('https://narrativegraph-api.onrender.com/api/analyze-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Analysis failed');
      }
      setAnalysis(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = (e) => {
    e.preventDefault();
    handleAnalyzeEvent(url);
  };

  const getSentimentColor = (sentiment) => {
    if (sentiment > 0.3) return 'bg-success/10 border-success/30 text-success';
    if (sentiment < -0.3) return 'bg-danger/10 border-danger/30 text-danger';
    return 'bg-background border-border text-textMain';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="glass-panel p-6">
        <h2 className="text-xl font-bold mb-2">Fact & Bias Check</h2>
        <p className="text-textMuted mb-6">Enter an article URL to detect manipulative prose, emotional framing, and entity targeting.</p>

        <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://news.example.com/article..."
              className="w-full bg-background border border-border rounded-lg py-3 pl-10 pr-4 text-textMain focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Analyze'}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/30 text-danger p-4 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold">Analysis Error</h4>
            <p className="text-sm opacity-90">{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
          <div className="col-span-2 space-y-6">
            <div className="glass-panel p-6">
              <div className="h-8 bg-white/5 rounded-md w-3/4 mb-4 animate-pulse"></div>
              <div className="h-4 bg-white/5 rounded-md w-1/3 mb-8 animate-pulse"></div>
              <div className="space-y-3">
                <div className="h-4 bg-white/5 rounded-md w-full animate-pulse delay-75"></div>
                <div className="h-4 bg-white/5 rounded-md w-11/12 animate-pulse delay-100"></div>
                <div className="h-4 bg-white/5 rounded-md w-full animate-pulse delay-150"></div>
                <div className="h-4 bg-white/5 rounded-md w-5/6 animate-pulse delay-200"></div>
              </div>
            </div>
            <div className="glass-panel p-6 bg-white/5 h-48 animate-pulse border-dashed border-2 border-white/10 flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-primary font-bold animate-pulse">1. Scraping raw article text...</p>
              <p className="text-textMuted text-sm mt-1">2. Executing Gemini NLP entity extraction...</p>
            </div>
          </div>
          <div className="col-span-1 space-y-6">
            <div className="glass-panel p-6 h-32 animate-pulse bg-white/5"></div>
            <div className="glass-panel p-6 h-64 animate-pulse bg-white/5"></div>
          </div>
        </div>
      )}

      {analysis && !loading && (
        <div className="flex flex-col xl:flex-row gap-6">
          {/* Left Pane: Raw Scraped Article */}
          <div className="flex-1 min-w-[50%] flex flex-col gap-6">
            <div className="glass-panel p-6 flex-1">
              <div className="mb-6 flex flex-col sm:flex-row justify-between items-start gap-4 sm:gap-0">
                <div className="w-full sm:w-auto">
                  <h3 className="text-2xl font-bold mb-2 text-textMain">{analysis.title}</h3>
                  <p className="text-sm text-textMuted mb-2">
                    By {analysis.authors.length > 0 ? analysis.authors.join(', ') : 'Unknown'} • {analysis.publish_date || 'Unknown Date'}
                  </p>
                  <div className="flex items-center gap-2">
                    {analysis.is_mock && (
                      <span className="inline-block px-2 py-1 bg-accent/10 text-accent text-xs rounded border border-accent/20">
                        Mock Data (Fallback)
                      </span>
                    )}
                    <button
                      onClick={() => {
                        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysis, null, 2));
                        const downloadAnchorNode = document.createElement('a');
                        downloadAnchorNode.setAttribute("href", dataStr);
                        downloadAnchorNode.setAttribute("download", "narrativegraph_audit_report.json");
                        document.body.appendChild(downloadAnchorNode);
                        downloadAnchorNode.click();
                        downloadAnchorNode.remove();
                      }}
                      className="inline-block px-3 py-1 bg-primary/10 hover:bg-primary/20 text-primary text-xs rounded border border-primary/20 transition-colors"
                    >
                      📥 Download Audit Report
                    </button>
                  </div>
                </div>

                {/* Circular Gauge */}
                <div className="flex flex-col items-center self-start sm:self-auto shrink-0">
                  <div className="relative w-16 h-16 flex items-center justify-center rounded-full border-4 border-white/5 mb-1 bg-surface shadow-inner">
                    <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                      <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/5" />
                      <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="175" strokeDashoffset={175 - (175 * Math.max(0, analysis.overall_sentiment + 1)) / 2} className={cn(
                        "transition-all duration-1000 ease-out",
                        analysis.overall_sentiment > 0.1 ? 'text-success' : analysis.overall_sentiment < -0.1 ? 'text-danger' : 'text-textMuted'
                      )} />
                    </svg>
                    <span className="relative z-10 font-bold text-lg text-textMain">{Math.round(((analysis.overall_sentiment + 1) / 2) * 100)}</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-textMuted font-bold">Integrity</span>
                </div>
              </div>

              <div className="space-y-3 leading-relaxed text-sm">
                <h4 className="text-xs uppercase tracking-wider text-textMuted font-bold mb-3 flex items-center gap-2">
                  <Search className="w-4 h-4 text-primary" /> X-Ray Analysis
                </h4>
                {analysis.sentences.map((s, i) => (
                  <span
                    key={i}
                    className={cn(
                      "inline-block rounded px-1.5 py-0.5 mx-0.5 border cursor-help hover:scale-[1.02] transition-transform relative group",
                      getSentimentColor(s.sentiment),
                      s.is_toxic && "ring-2 ring-danger ring-offset-1 ring-offset-surface"
                    )}
                  >
                    {s.text}
                    {/* Custom Hover Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-zinc-900 border border-white/10 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="font-bold text-white mb-1 border-b border-white/10 pb-1">AI Flag Reason</span>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Sentiment:</span>
                          <span className={s.sentiment > 0 ? 'text-success' : s.sentiment < 0 ? 'text-danger' : 'text-zinc-400'}>{s.sentiment.toFixed(2)}</span>
                        </div>
                        {s.entities.length > 0 && (
                          <div className="flex justify-between">
                            <span className="text-zinc-400">Targets:</span>
                            <span className="text-primary truncate ml-2">{s.entities.join(', ')}</span>
                          </div>
                        )}
                        {s.is_toxic && (
                          <div className="flex items-center gap-1 text-danger font-bold mt-1">
                            <AlertTriangle className="w-3 h-3" /> Charged Language
                          </div>
                        )}
                      </div>
                    </div>
                  </span>
                ))}
              </div>
            </div>

            <CommunityNotes url={url} />
          </div>

          {/* Right Pane: AI Neutralized and Metadata */}
          <div className="flex-1 flex flex-col gap-6">
            <ArticleNeutralizer articleText={analysis.sentences.map(s => s.text).join(' ')} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <OwnershipCard />

              <div className="glass-panel p-6">
                <h4 className="font-semibold text-lg flex items-center gap-2 mb-4 text-textMain">
                  <AlertTriangle className="text-accent w-5 h-5" /> Targeted Entities
                </h4>
                <div className="space-y-3">
                  {Object.entries(analysis.top_entities).map(([entity, count]) => (
                    <div key={entity} className="flex justify-between items-center p-2 rounded bg-white/5 border border-white/10">
                      <span className="font-medium text-sm capitalize text-textMain">{entity}</span>
                      <span className="text-xs bg-surface border border-white/10 px-2 py-1 rounded-full text-textMuted">{count}</span>
                    </div>
                  ))}
                  {Object.keys(analysis.top_entities).length === 0 && (
                    <p className="text-sm text-textMuted">No prominent entities extracted.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="glass-panel p-6">
              <h4 className="font-semibold text-lg flex items-center gap-2 mb-4 text-textMain">
                <Info className="text-primary w-5 h-5" /> Legend
              </h4>
              <ul className="flex flex-wrap gap-4 text-sm text-textMuted">
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-success/20 border border-success"></span> Positive Framing</li>
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-surface border border-border"></span> Neutral</li>
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-danger/20 border border-danger"></span> Negative Framing</li>
                <li className="flex items-center gap-2"><span className="w-4 h-4 rounded border-2 border-danger"></span> Toxic Language</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LexiconXRayView;
