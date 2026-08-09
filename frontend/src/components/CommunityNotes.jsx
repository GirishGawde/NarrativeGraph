import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, ThumbsDown, ShieldCheck, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const CommunityNotes = ({ url }) => {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (url) {
      fetchNotes();
    }
  }, [url]);

  const fetchNotes = async () => {
    try {
      const res = await fetch(`https://narrativegraph-api.onrender.com/api/community-notes?url=${encodeURIComponent(url)}`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data || []);
      }
    } catch (err) {
      console.error("Failed to fetch notes", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('https://narrativegraph-api.onrender.com/api/community-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ article_url: url, note_text: newNote })
      });
      if (res.ok) {
        setNewNote('');
        fetchNotes();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 2000);
      } else {
        const errorData = await res.json();
        console.error("Failed to save to database:", errorData);
        alert("Failed to save to database. Did you run the SQL command to create the table?");
      }
    } catch (err) {
      console.error("Failed to submit note", err);
      alert("Failed to save to database. Did you run the SQL command to create the table?");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (noteId, action) => {
    try {
      const res = await fetch(`https://narrativegraph-api.onrender.com/api/community-notes/${noteId}/vote?action=${action}`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchNotes();
      }
    } catch (err) {
      console.error("Failed to vote", err);
    }
  };

  // Find if there is any highly rated note
  const hasHelpfulContext = notes.some(note => note.upvotes >= 3);

  return (
    <div className="mt-8 border-t border-border pt-8 animate-in fade-in">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold text-textMain">Community Notes</h3>
        {hasHelpfulContext && (
          <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/10 text-success text-xs font-bold border border-success/20">
            <ShieldCheck className="w-4 h-4" />
            Helpful Context Added
          </span>
        )}
      </div>

      <div className="space-y-4 mb-6">
        {notes.length === 0 ? (
          <div className="text-center p-6 bg-white/5 border border-white/10 rounded-xl text-textMuted text-sm">
            No community notes yet. Be the first to add context!
          </div>
        ) : (
          notes.map(note => (
            <div key={note.id} className="bg-white/5 border border-white/10 p-4 rounded-xl flex gap-4">
              <div className="flex flex-col items-center gap-1 min-w-[40px]">
                <button onClick={() => handleVote(note.id, 'upvote')} className="text-textMuted hover:text-success transition-colors">
                  <ThumbsUp className="w-4 h-4" />
                </button>
                <span className={cn(
                  "font-bold text-sm",
                  note.upvotes >= 3 ? "text-success" : note.upvotes < 0 ? "text-danger" : "text-textMain"
                )}>
                  {note.upvotes}
                </span>
                <button onClick={() => handleVote(note.id, 'downvote')} className="text-textMuted hover:text-danger transition-colors">
                  <ThumbsDown className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1">
                <p className="text-sm text-textMain leading-relaxed">{note.note_text}</p>
                {note.upvotes >= 3 && (
                  <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2 py-0.5 rounded">
                    <ShieldCheck className="w-3 h-3" /> Readers found this helpful
                  </div>
                )}
                {note.upvotes <= -2 && (
                  <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-danger bg-danger/10 px-2 py-0.5 rounded">
                    <AlertTriangle className="w-3 h-3" /> Note disputed
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 p-6 rounded-xl">
        <h4 className="text-sm font-semibold text-textMain mb-3">Add Context or Dispute AI Verdict</h4>
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Provide sources, missing context, or point out inaccuracies..."
          className="w-full h-24 bg-black/20 border border-white/10 rounded-lg py-3 px-4 text-white text-sm focus:outline-none focus:border-primary/50 resize-none mb-4 transition-colors"
        ></textarea>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !newNote.trim() || submitted}
            className={cn(
              "px-4 py-2 rounded font-semibold text-sm transition-colors disabled:opacity-50",
              submitted ? "bg-success text-white" : "bg-primary hover:bg-primary/90 text-white"
            )}
          >
            {loading ? 'Submitting...' : submitted ? 'Submitted!' : 'Submit Note'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommunityNotes;
