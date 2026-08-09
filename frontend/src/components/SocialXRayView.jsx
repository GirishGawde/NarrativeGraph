import React, { useState } from 'react';
import { UploadCloud, Link as LinkIcon, Loader2, AlertTriangle, CheckCircle, XCircle, Info, ShieldCheck, Download, Activity, TrendingUp, Clock, Users, Share2, Milestone } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import CommunityNotes from './CommunityNotes';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const SocialXRayView = () => {
  const [activeTab, setActiveTab] = useState('image'); // 'image' or 'text'
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [textInput, setTextInput] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selected);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
  };

  const handleAudit = async (e) => {
    e.preventDefault();
    if (activeTab === 'image' && !file) return;
    if (activeTab === 'text' && !textInput.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      if (activeTab === 'image') {
        formData.append('file', file);
      } else {
        if (textInput.startsWith('http')) {
          formData.append('url', textInput);
        } else {
          formData.append('claim_text', textInput);
        }
      }

      const res = await fetch('http://localhost:8000/api/analyze-social', {
        method: 'POST',
        body: formData, // Fetch automatically sets multipart/form-data with boundary
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Audit failed');
      
      setResult(data);
      import('react-hot-toast').then(({ toast }) => toast.success("Viral claim audited successfully!"));
    } catch (err) {
      console.error(err);
      setError(err.message);
      import('react-hot-toast').then(({ toast }) => toast.error(err.message || "Failed to audit viral claim"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Input Section */}
        <div className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <h2 className="text-xl font-bold mb-2 text-textMain">Viral Social X-Ray</h2>
            <p className="text-textMuted mb-6 text-sm">
              Upload a WhatsApp screenshot or paste a viral social media link to instantly run OCR, verify claims, and expose manipulation.
            </p>

            <div className="flex bg-surface p-1 rounded-lg border border-border mb-6 w-fit">
              <button 
                onClick={() => setActiveTab('image')}
                className={cn("px-4 py-2 text-sm font-medium rounded-md transition-colors", activeTab === 'image' ? 'bg-primary text-white shadow-sm' : 'text-textMuted hover:text-textMain hover:bg-background')}
              >
                📷 Upload Screenshot
              </button>
              <button 
                onClick={() => setActiveTab('text')}
                className={cn("px-4 py-2 text-sm font-medium rounded-md transition-colors", activeTab === 'text' ? 'bg-primary text-white shadow-sm' : 'text-textMuted hover:text-textMain hover:bg-background')}
              >
                🔗 Paste Link / Claim
              </button>
            </div>

            <form onSubmit={handleAudit}>
              {activeTab === 'image' ? (
                <div className="mb-6">
                  {!preview ? (
                    <label 
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.add('border-primary', 'bg-primary/5');
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('border-primary', 'bg-primary/5');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('border-primary', 'bg-primary/5');
                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                          const selected = e.dataTransfer.files[0];
                          if (selected.type.startsWith('image/')) {
                            setFile(selected);
                            const reader = new FileReader();
                            reader.onloadend = () => setPreview(reader.result);
                            reader.readAsDataURL(selected);
                            import('react-hot-toast').then(({ toast }) => toast.success("Image attached!"));
                          } else {
                            import('react-hot-toast').then(({ toast }) => toast.error("Please drop an image file."));
                          }
                        }
                      }}
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-white/10 rounded-xl cursor-pointer bg-surface hover:border-primary/50 hover:bg-white/5 transition-all group"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-12 h-12 mb-4 text-textMuted group-hover:text-primary transition-colors" />
                        <p className="mb-2 text-sm text-textMain"><span className="font-semibold text-primary">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-textMuted font-medium tracking-wide uppercase">PNG, JPG, WEBP (Max 5MB)</p>
                      </div>
                      <input type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={(e) => {
                        handleFileChange(e);
                        import('react-hot-toast').then(({ toast }) => toast.success("Image attached!"));
                      }} />
                    </label>
                  ) : (
                    <div className="relative rounded-xl overflow-hidden border border-white/10 group bg-black/40 flex justify-center items-center h-48 backdrop-blur-md">
                      <img src={preview} alt="Upload preview" className="max-h-full object-contain" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
                        <button type="button" onClick={() => {
                          clearFile();
                          import('react-hot-toast').then(({ toast }) => toast("Image removed", { icon: '🗑️' }));
                        }} className="px-6 py-2 bg-danger/20 border border-danger/50 text-danger text-sm font-bold rounded-full hover:bg-danger/30 hover:scale-105 transition-all flex items-center gap-2">
                          <XCircle className="w-4 h-4" /> Remove Image
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-6 relative">
                  <LinkIcon className="absolute left-3 top-3 text-textMuted w-5 h-5" />
                  <textarea 
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Paste a viral YouTube/Twitter URL or drop in the raw WhatsApp forwarded text here..."
                    className="w-full h-32 bg-background border border-border rounded-lg py-3 pl-10 pr-4 text-textMain focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                    required
                  ></textarea>
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading || (activeTab === 'image' && !file) || (activeTab === 'text' && !textInput)}
                className="w-full bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-bold transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Gemini Vision scanning screenshot & verifying claims...</span>
                  </>
                ) : 'Audit Viral Claim'}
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
        </div>

        {/* Results Section */}
        <div className="flex-1">
          {result ? (
            <div className="glass-panel overflow-hidden border border-border/50 shadow-xl shadow-black/20">
              
              {/* Header Badge */}
              <div className={cn(
                "p-4 text-center border-b border-white/10",
                result.verdict === 'TRUE' ? 'bg-success/20' : 
                result.verdict === 'FALSE' ? 'bg-danger/20' : 
                result.verdict === 'MISLEADING' ? 'bg-accent/20' : 'bg-surface'
              )}>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/30 backdrop-blur-sm border border-white/10">
                  {result.verdict === 'TRUE' && <CheckCircle className="w-4 h-4 text-success" />}
                  {result.verdict === 'FALSE' && <XCircle className="w-4 h-4 text-danger" />}
                  {(result.verdict === 'MISLEADING' || result.verdict === 'UNVERIFIED') && <AlertTriangle className={result.verdict === 'MISLEADING' ? 'text-accent w-4 h-4' : 'text-textMuted w-4 h-4'} />}
                  <span className={cn(
                    "font-bold uppercase tracking-widest text-sm",
                    result.verdict === 'TRUE' ? 'text-success' : 
                    result.verdict === 'FALSE' ? 'text-danger' : 
                    result.verdict === 'MISLEADING' ? 'text-accent' : 'text-textMuted'
                  )}>
                    Verdict: {result.verdict}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                
                {/* Extracted Claim */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-2">Extracted Claim (Translated to English)</h4>
                  <div className="bg-background border-l-4 border-l-primary p-4 rounded-r-lg">
                    <p className="text-textMain font-medium italic">"{result.extracted_claim_english || result.extracted_claim}"</p>
                  </div>
                </div>

                {/* News Description */}
                {result.news_description_english && (
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-2">News Context</h4>
                    <p className="text-sm text-textMain leading-relaxed">
                      {result.news_description_english}
                    </p>
                  </div>
                )}

                {/* Reasoning */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-2">Fact-Check Reasoning</h4>
                  <p className="text-sm text-textMain leading-relaxed">
                    {result.reasoning}
                  </p>
                </div>

                {/* Scores & Bias */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-surface border border-border p-4 rounded-lg text-center">
                     <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-1">Truth Probability</h4>
                     <div className="text-3xl font-black text-textMain">
                       {result.truth_probability ?? (result.verdict === 'TRUE' ? 100 : result.verdict === 'FALSE' ? 0 : 50)}<span className="text-sm text-textMuted font-normal">%</span>
                     </div>
                  </div>
                  <div className="bg-surface border border-border p-4 rounded-lg text-center">
                     <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-1">Integrity Score</h4>
                     <div className="text-3xl font-black text-textMain">{result.integrity_score}<span className="text-sm text-textMuted font-normal">/100</span></div>
                  </div>
                  <div className="bg-surface border border-border p-4 rounded-lg text-center">
                     <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-1">Bias Rating</h4>
                     <div className={cn(
                        "text-lg font-bold mt-2",
                        result.bias_rating === 'Neutral' ? 'text-success' : 
                        result.bias_rating === 'Extreme' ? 'text-danger' : 
                        result.bias_rating === 'Right-Leaning' ? 'text-info' : 
                        result.bias_rating === 'Left-Leaning' ? 'text-primary' : 'text-textMain'
                     )}>
                       {result.bias_rating}
                     </div>
                  </div>
                </div>

                {/* Manipulation Tags */}
                {result.manipulation_signals && result.manipulation_signals.length > 0 && (
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-3">Detected Manipulation Tactics</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.manipulation_signals.map((tag, i) => (
                        <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-danger/10 border border-danger/30 text-danger text-xs font-semibold">
                          <AlertTriangle className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Velocity & Cascade Engine */}
                {result.velocity_metrics && (
                  <div className="border-t border-white/10 pt-6 space-y-6">
                    <h3 className="font-bold text-lg text-white flex items-center gap-2">
                      <Activity className="w-5 h-5 text-primary" /> Bias Spread Velocity
                    </h3>
                    
                    {/* Velocity Key Metrics */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                        <TrendingUp className="w-6 h-6 text-danger mb-2" />
                        <div className="text-sm font-bold text-white mb-1">{result.velocity_metrics.amplification_factor}</div>
                        <div className="text-[10px] uppercase tracking-wider text-textMuted">Amplification Factor</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                        <Clock className="w-6 h-6 text-accent mb-2" />
                        <div className="text-sm font-bold text-white mb-1">{result.velocity_metrics.peak_virality_time}</div>
                        <div className="text-[10px] uppercase tracking-wider text-textMuted">Peak Virality Time</div>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                        <Users className="w-6 h-6 text-info mb-2" />
                        <div className="text-sm font-bold text-white mb-1">{result.velocity_metrics.estimated_reach}</div>
                        <div className="text-[10px] uppercase tracking-wider text-textMuted">Estimated Reach</div>
                      </div>
                    </div>

                    {/* Spread LineChart */}
                    {result.velocity_metrics.propagation_timeline && (
                      <div className="bg-black/20 border border-white/10 rounded-xl p-5">
                        <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-4">Spread Trajectory</h4>
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={result.velocity_metrics.propagation_timeline}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                              <XAxis dataKey="hour" stroke="#a1a1aa" fontSize={10} tickMargin={10} />
                              <YAxis stroke="#a1a1aa" fontSize={10} tickFormatter={(value) => `${value / 1000}k`} />
                              <RechartsTooltip 
                                contentStyle={{ backgroundColor: '#18181b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                              />
                              <Legend wrapperStyle={{ fontSize: '12px' }} />
                              <Line type="monotone" name="Framed Narrative" dataKey="framed_spread" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                              <Line type="monotone" name="Neutral Fact-Check" dataKey="neutral_spread" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Platform Cascade Order */}
                    {result.velocity_metrics.platform_cascade_order && (
                      <div>
                        <h4 className="text-xs uppercase tracking-wider text-textMuted font-semibold mb-3">Cross-Platform Cascade Rate</h4>
                        <div className="flex flex-col gap-3 relative">
                          <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-white/10"></div>
                          {result.velocity_metrics.platform_cascade_order.map((stage, idx) => (
                            <div key={idx} className="flex items-center gap-4 relative z-10">
                              <div className="w-8 h-8 rounded-full bg-surface border border-white/20 flex items-center justify-center shrink-0">
                                <Share2 className="w-4 h-4 text-primary" />
                              </div>
                              <div className="flex-1 bg-white/5 border border-white/10 rounded-lg p-3 flex justify-between items-center">
                                <div>
                                  <div className="font-bold text-sm text-white">{stage.platform}</div>
                                  <div className="text-xs text-textMuted">{stage.status}</div>
                                </div>
                                <div className="text-xs font-mono font-bold bg-white/10 px-2 py-1 rounded text-primary">
                                  {stage.stage}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
              </div>
              
              {/* Footer */}
              <div className="p-4 bg-background border-t border-border flex justify-between items-center">
                 <div className="flex items-center gap-2 text-textMuted text-xs">
                   <ShieldCheck className="w-4 h-4 text-success" />
                   Verified by Gemini Vision
                 </div>
                 <button 
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
                    const downloadAnchorNode = document.createElement('a');
                    downloadAnchorNode.setAttribute("href", dataStr);
                    downloadAnchorNode.setAttribute("download", "viral_audit_report.json");
                    document.body.appendChild(downloadAnchorNode);
                    downloadAnchorNode.click();
                    downloadAnchorNode.remove();
                  }}
                  className="flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
                 >
                   <Download className="w-3 h-3" /> Save Audit Report
                 </button>
              </div>

              <CommunityNotes url={textInput || (file ? `screenshot_${file.name}` : 'unknown_social_post')} />

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-textMuted glass-panel p-10 text-center border-dashed border-2 border-border/50">
              <ShieldCheck className="w-16 h-16 mb-4 opacity-20" />
              <h3 className="text-xl font-bold text-textMain mb-2 opacity-60">Ready to Verify</h3>
              <p className="max-w-xs text-sm opacity-60">
                Upload a screenshot or paste a link on the left to generate a high-density verification card.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SocialXRayView;
