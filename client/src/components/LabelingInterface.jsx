import React, { useState, useEffect, useCallback } from 'react';
import { ThumbsUp, Equal, FastForward, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export default function LabelingInterface({ annotatorId }) {
  const [currentPair, setCurrentPair] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [labeledCount, setLabeledCount] = useState(0);

  const fetchNextPair = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pairs/next?annotator_id=${encodeURIComponent(annotatorId)}`);
      if (res.status === 404) {
        setCurrentPair(null);
        setCompleted(true);
        return;
      }
      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }
      const data = await res.json();
      setCurrentPair(data);
      setCompleted(false);
    } catch (err) {
      console.error('Failed to fetch next pair:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [annotatorId]);

  useEffect(() => {
    fetchNextPair();
  }, [fetchNextPair]);

  const submitLabel = useCallback(async (choice) => {
    if (!currentPair || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/labels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pair_id: currentPair.id,
          annotator_id: annotatorId,
          chosen: choice,
        }),
      });

      if (!res.ok) {
        throw new Error(`Failed to submit label: ${res.status}`);
      }

      setLabeledCount((prev) => prev + 1);
      await fetchNextPair();
    } catch (err) {
      alert(`Error submitting choice: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }, [currentPair, submitting, annotatorId, fetchNextPair]);

  // Keyboard Shortcuts ('A', 'B', 'T', 'S')
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore key events when typing inside inputs
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const key = e.key.toUpperCase();
      if (key === 'A') submitLabel('A');
      else if (key === 'B') submitLabel('B');
      else if (key === 'T') submitLabel('tie');
      else if (key === 'S') submitLabel('skip');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitLabel]);

  if (loading && !currentPair) {
    return (
      <div className="glass-panel empty-state">
        <RefreshCw className="animate-spin" size={40} color="#818cf8" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: 16, color: 'var(--text-muted)' }}>Loading next prompt pair...</p>
      </div>
    );
  }

  if (completed || !currentPair) {
    return (
      <div className="glass-panel empty-state">
        <CheckCircle2 size={56} color="#10b981" style={{ margin: '0 auto 16px' }} />
        <h2 className="empty-title">All Caught Up!</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 500, margin: '0 auto 24px' }}>
          Annotator <strong style={{ color: '#38bdf8' }}>{annotatorId}</strong> has labeled all available prompt-response pairs.
        </p>
        <button className="action-btn btn-secondary" onClick={fetchNextPair} style={{ margin: '0 auto' }}>
          <RefreshCw size={16} /> Check for New Pairs
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header & Category */}
      <div className="glass-panel" style={{ padding: '18px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="category-badge">{currentPair.category}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Session Progress: <strong style={{ color: '#34d399' }}>{labeledCount}</strong> pairs labeled
          </span>
        </div>
        <div className="prompt-title">Prompt</div>
        <div className="prompt-text">{currentPair.prompt}</div>
      </div>

      {/* Side-by-side Response Comparison */}
      <div className="comparison-grid">
        {/* Response A */}
        <div className="response-card">
          <div className="response-header">
            <span className="response-title" style={{ color: '#818cf8' }}>Response A</span>
            <span className="kbd-badge">Press A</span>
          </div>
          <div className="response-content">{currentPair.response_a}</div>
        </div>

        {/* Response B */}
        <div className="response-card">
          <div className="response-header">
            <span className="response-title" style={{ color: '#34d399' }}>Response B</span>
            <span className="kbd-badge">Press B</span>
          </div>
          <div className="response-content">{currentPair.response_b}</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="glass-panel actions-bar">
        <button
          className="action-btn btn-primary-a"
          disabled={submitting}
          onClick={() => submitLabel('A')}
        >
          <ThumbsUp size={18} /> Response A is Better <span className="kbd-badge">A</span>
        </button>

        <button
          className="action-btn btn-primary-b"
          disabled={submitting}
          onClick={() => submitLabel('B')}
        >
          <ThumbsUp size={18} /> Response B is Better <span className="kbd-badge">B</span>
        </button>

        <button
          className="action-btn btn-secondary"
          disabled={submitting}
          onClick={() => submitLabel('tie')}
        >
          <Equal size={18} color="#f59e0b" /> Tie / Both Equal <span className="kbd-badge">T</span>
        </button>

        <button
          className="action-btn btn-secondary"
          disabled={submitting}
          onClick={() => submitLabel('skip')}
        >
          <FastForward size={18} color="#94a3b8" /> Skip Pair <span className="kbd-badge">S</span>
        </button>
      </div>
    </div>
  );
}
