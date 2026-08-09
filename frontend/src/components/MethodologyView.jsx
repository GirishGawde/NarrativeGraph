import React, { useState } from 'react';
import { Calculator, Variable, FunctionSquare, Layers } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const MethodologyView = () => {
  const [mentionsA, setMentionsA] = useState(25);
  const [mentionsB, setMentionsB] = useState(15);
  const [sentimentA, setSentimentA] = useState(0.4);
  const [sentimentB, setSentimentB] = useState(-0.2);
  const [loadedWords, setLoadedWords] = useState(15);

  const calculateScores = () => {
    // CAI (Coverage Asymmetry Index)
    const cai = mentionsB === 0 ? mentionsA : mentionsA / mentionsB;
    
    // Delta S (Sentiment Differential)
    const deltaS = sentimentA - sentimentB;
    
    // MIS (Media Integrity Score)
    const baseScore = 100;
    // Penalty for large coverage asymmetry
    const coveragePenalty = Math.min(30, Math.abs(1 - cai) * 10);
    // Penalty for high sentiment differential
    const sentimentPenalty = Math.min(40, Math.abs(deltaS) * 20);
    // Penalty for loaded words
    const toxicityPenalty = loadedWords;
    
    const mis = Math.max(0, Math.round(baseScore - coveragePenalty - sentimentPenalty - toxicityPenalty));
    
    return {
      cai: cai.toFixed(2),
      deltaS: deltaS.toFixed(2),
      mis
    };
  };

  const scores = calculateScores();

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/20 text-primary rounded-lg">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Methodology & Math Engine</h2>
              <p className="text-textMuted text-sm">How NarrativeGraph calculates bias and integrity.</p>
            </div>
          </div>
          <p className="text-textMain leading-relaxed mb-6">
            Unlike traditional tools that rely solely on generic document-level sentiment, NarrativeGraph uses <strong className="text-primary">Asymmetric Discourse Analysis</strong>. We break down articles to the sentence level, extract specific entities, and measure how those targets are framed compared to the broader coverage landscape.
          </p>

          <div className="glass-panel p-6 border-l-4 border-l-primary mb-6">
            <h4 className="font-bold mb-2 flex items-center gap-2"><FunctionSquare className="w-4 h-4 text-primary"/> Coverage Asymmetry Index (CAI)</h4>
            <div className="bg-white/5 border border-white/10 p-4 rounded-lg font-mono text-sm text-primary overflow-x-auto">
              {"$CAI = \\frac{Mentions_{Party A}}{Mentions_{Party B}}$"}
            </div>
            <p className="text-sm text-textMuted mt-2">Measures Bias of Omission by comparing entity visibility against a baseline or opposing entity.</p>
          </div>

          <div className="glass-panel p-6 border-l-4 border-l-danger mb-6">
            <h4 className="font-bold mb-2 flex items-center gap-2"><FunctionSquare className="w-4 h-4 text-danger"/> Sentiment Differential (ΔS)</h4>
            <div className="bg-white/5 border border-white/10 p-4 rounded-lg font-mono text-sm text-danger overflow-x-auto">
              {"$\\Delta S = TSS_{Party A} - TSS_{Party B}$"}
            </div>
            <p className="text-sm text-textMuted mt-2">Calculates the difference in Targeted Sentiment Scores (TSS) to reveal framing inequality.</p>
          </div>

          <div className="glass-panel p-6 border-l-4 border-l-success">
            <h4 className="font-bold mb-2 flex items-center gap-2"><FunctionSquare className="w-4 h-4 text-success"/> Media Integrity Score (MIS)</h4>
            <div className="bg-white/5 border border-white/10 p-4 rounded-lg font-mono text-sm text-success overflow-x-auto">
              {"$MIS = 100 - (P_{coverage} + P_{sentiment} + P_{toxicity})$"}
            </div>
            <p className="text-sm text-textMuted mt-2">The final unified score, dynamically penalized for asymmetry, polarization, and loaded language.</p>
          </div>
        </div>

        {/* Interactive Math Engine Playground */}
        <div className="flex-1 space-y-6">
          <div className="glass-panel p-6 bg-primary/5 border-primary/20">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Variable className="w-5 h-5 text-primary"/> Math Engine Playground</h3>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1 text-textMain font-medium">
                    <span>Mentions Party A</span>
                    <span>{mentionsA}</span>
                  </div>
                  <input type="range" min="0" max="50" step="1" value={mentionsA} onChange={(e) => setMentionsA(parseInt(e.target.value))} className="w-full accent-primary" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1 text-textMain font-medium">
                    <span>Mentions Party B</span>
                    <span>{mentionsB}</span>
                  </div>
                  <input type="range" min="1" max="50" step="1" value={mentionsB} onChange={(e) => setMentionsB(parseInt(e.target.value))} className="w-full accent-primary" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1 text-textMain font-medium">
                    <span>Sentiment A (TSS)</span>
                    <span>{sentimentA.toFixed(1)}</span>
                  </div>
                  <input type="range" min="-1.0" max="1.0" step="0.1" value={sentimentA} onChange={(e) => setSentimentA(parseFloat(e.target.value))} className="w-full accent-danger" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1 text-textMain font-medium">
                    <span>Sentiment B (TSS)</span>
                    <span>{sentimentB.toFixed(1)}</span>
                  </div>
                  <input type="range" min="-1.0" max="1.0" step="0.1" value={sentimentB} onChange={(e) => setSentimentB(parseFloat(e.target.value))} className="w-full accent-danger" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1 text-textMain font-medium">
                  <span>Loaded Word Density %</span>
                  <span>{loadedWords}%</span>
                </div>
                <input type="range" min="0" max="50" step="1" value={loadedWords} onChange={(e) => setLoadedWords(parseInt(e.target.value))} className="w-full accent-accent" />
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
                  <span className="font-semibold text-textMuted text-sm">Coverage Asymmetry (CAI)</span>
                  <span className="font-mono font-bold text-primary">{scores.cai}</span>
                </div>
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
                  <span className="font-semibold text-textMuted text-sm">Sentiment Diff (ΔS)</span>
                  <span className="font-mono font-bold text-danger">{scores.deltaS}</span>
                </div>

                <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border-2 border-primary/20 shadow-sm mt-4">
                  <span className="font-bold text-textMain text-lg">Integrity Score (MIS)</span>
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white",
                      scores.mis > 80 ? 'bg-success' : scores.mis > 50 ? 'bg-accent' : 'bg-danger'
                    )}>
                      {scores.mis > 80 ? 'High' : scores.mis > 50 ? 'Moderate' : 'Low'}
                    </span>
                    <span className={cn(
                      "text-4xl font-black",
                      scores.mis > 80 ? 'text-success' : scores.mis > 50 ? 'text-accent' : 'text-danger'
                    )}>
                      {scores.mis}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="glass-panel p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Layers className="w-5 h-5 text-primary"/> Tech Stack</h3>
            <ul className="space-y-3">
              <li className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/10">
                <span className="font-semibold text-textMain">Backend API</span>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20">FastAPI + Supabase</span>
              </li>
              <li className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/10">
                <span className="font-semibold text-textMain">Live NLP Processor</span>
                <span className="text-xs bg-success/10 text-success px-2 py-1 rounded border border-success/20">Google Gemini API</span>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MethodologyView;
