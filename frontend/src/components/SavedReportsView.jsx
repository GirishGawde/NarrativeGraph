import React, { useState, useEffect } from 'react';
import { Bookmark, FolderOpen, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const SavedReportsView = () => {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('saved_reports');
      if (saved) {
        setReports(JSON.parse(saved));
      } else {
        // Provide mock data if nothing is saved for demonstration
        setReports([
          {
            id: 1,
            publisher: 'Global News Network',
            date: '2026-08-01',
            headline: 'Major Policy Shifts Announced Ahead of Summit: What You Need to Know',
            integrity_score: 85,
            bias_rating: 'Neutral'
          },
          {
            id: 2,
            publisher: 'The Daily Chronicle',
            date: '2026-08-04',
            headline: 'Shocking Revelations in Ongoing Investigation Threaten Current Leadership',
            integrity_score: 42,
            bias_rating: 'Left-Leaning'
          },
          {
            id: 3,
            publisher: 'Conservative Outlook',
            date: '2026-08-08',
            headline: 'Economic Boom Ignored by Mainstream Media Despite Clear Indicators',
            integrity_score: 61,
            bias_rating: 'Right-Leaning'
          }
        ]);
      }
    } catch (e) {
      console.error('Failed to parse saved reports', e);
    }
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-2">
          <Bookmark className="text-primary w-6 h-6" />
          <h2 className="text-xl font-bold">Saved Reports</h2>
        </div>
        <p className="text-textMuted mb-8 text-sm">
          Access your bookmarked Fact & Bias Check audits for offline review and deep analysis.
        </p>

        {reports.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center border-2 border-dashed border-border/50 rounded-xl bg-surface/30 text-center px-4">
            <FolderOpen className="w-16 h-16 text-textMuted mb-6 opacity-20" />
            <h3 className="text-xl font-bold text-textMain mb-2">No reports saved yet</h3>
            <p className="text-textMuted text-sm font-medium max-w-md">
              Head over to the Fact & Bias Check to audit and save your first article.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => (
              <div key={report.id} className="bg-white/5 border border-white/10 rounded-xl p-5 flex flex-col hover:border-primary/30 transition-colors group">
                
                {/* Top Row */}
                <div className="flex justify-between items-start mb-3">
                  <div className="text-xs font-semibold text-textMuted uppercase tracking-wider">{report.publisher}</div>
                  <div className="text-xs text-textMuted font-mono">{report.date}</div>
                </div>
                
                {/* Headline */}
                <h4 className="font-bold text-textMain text-base mb-6 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                  {report.headline}
                </h4>
                
                {/* Bottom Row - Metrics */}
                <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex gap-2 items-center">
                    <div className={cn(
                      "inline-flex items-center justify-center w-8 h-8 rounded text-xs font-black",
                      report.integrity_score >= 80 ? "bg-success/20 text-success border border-success/30" : 
                      report.integrity_score >= 60 ? "bg-accent/20 text-accent border border-accent/30" : 
                      "bg-danger/20 text-danger border border-danger/30"
                    )}>
                      {report.integrity_score}
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded text-xs font-bold border",
                      report.bias_rating === 'Neutral' ? "bg-success/10 text-success border-success/20" : 
                      report.bias_rating === 'Extreme' ? "bg-danger/10 text-danger border-danger/20" : 
                      report.bias_rating === 'Right-Leaning' ? "bg-info/10 text-info border-info/20" : 
                      "bg-primary/10 text-primary border-primary/20"
                    )}>
                      {report.bias_rating}
                    </div>
                  </div>
                </div>

                {/* Action */}
                <button className="mt-4 w-full py-2 bg-surface hover:bg-white/10 border border-border text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors">
                  View Full X-Ray <ArrowRight className="w-4 h-4" />
                </button>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedReportsView;
