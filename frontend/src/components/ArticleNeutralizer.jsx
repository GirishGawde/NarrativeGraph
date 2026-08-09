import React, { useState } from 'react';
import { Wand2, Loader2, CheckCircle2, FileText, ArrowRight } from 'lucide-react';

const ArticleNeutralizer = ({ articleText }) => {
  const [loading, setLoading] = useState(false);
  const [neutralizedData, setNeutralizedData] = useState(null);

  const handleNeutralize = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://narrativegraph-api.onrender.com/api/neutralize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: articleText || "Sample article text..." })
      });
      const data = await res.json();
      setNeutralizedData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!neutralizedData) {
    return (
      <div className="glass-panel p-6 mt-6 flex flex-col items-center justify-center text-center border-dashed border-2">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
          <Wand2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-textMain mb-2">Neutralize Article Tone</h3>
        <p className="text-sm text-textMuted max-w-md mb-6">
          Use AI to strip away emotional adjectives, partisan framing, and sensationalism to reveal the objective facts underneath.
        </p>
        <button
          onClick={handleNeutralize}
          disabled={loading}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Neutralizing...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" /> Re-write in Neutral Tone
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 mt-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-success" /> Neutralization Complete
        </h3>
        <div className="flex gap-4 text-sm font-semibold">
          <span className="text-danger bg-danger/10 px-2 py-1 rounded">
            -{neutralizedData.removed_phrases_count} Biased Phrases
          </span>
          <span className="text-success bg-success/10 px-2 py-1 rounded">
            {neutralizedData.objectivity_gain} Objectivity
          </span>
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 relative h-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase">
            <Wand2 className="w-4 h-4" /> AI Neutralized Version
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(neutralizedData.neutral_text);
              import('react-hot-toast').then(({ toast }) => toast.success("Neutralized text copied to clipboard!"));
            }}
            className="text-xs font-bold bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full transition-colors border border-white/10 flex items-center gap-2"
          >
            <FileText className="w-3 h-3" /> Copy
          </button>
        </div>
        <h4 className="font-bold text-lg text-textMain mb-4">{neutralizedData.neutral_headline}</h4>
        <div className="text-sm text-textMain leading-relaxed font-medium whitespace-pre-wrap">
          {neutralizedData.neutral_text}
        </div>
      </div>
    </div>
  );
};

export default ArticleNeutralizer;
