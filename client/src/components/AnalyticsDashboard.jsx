import React, { useState, useEffect } from 'react';
import { BarChart2, PieChart, Users, RefreshCw } from 'lucide-react';

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/analytics');
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="glass-panel empty-state">
        <RefreshCw className="animate-spin" size={32} color="#818cf8" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: 12, color: 'var(--text-muted)' }}>Calculating dataset analytics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-panel empty-state">
        <p style={{ color: 'var(--accent-danger)' }}>Error loading analytics: {error}</p>
        <button className="action-btn btn-secondary" onClick={fetchAnalytics} style={{ margin: '16px auto 0' }}>
          Retry
        </button>
      </div>
    );
  }

  const { total_labels, label_distribution, agreement_rate } = data;
  const { A = 0, B = 0, tie = 0, skip = 0 } = label_distribution || {};

  const total = total_labels || 1; // avoid division by zero
  const pctA = Math.round((A / total) * 100);
  const pctB = Math.round((B / total) * 100);
  const pctTie = Math.round((tie / total) * 100);
  const pctSkip = Math.round((skip / total) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Header */}
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>RLHF Analytics Dashboard</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Real-time preference statistics and inter-annotator agreement metrics
          </p>
        </div>
        <button className="action-btn btn-secondary" onClick={fetchAnalytics}>
          <RefreshCw size={16} /> Refresh Metrics
        </button>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="glass-panel metric-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <BarChart2 size={18} color="#818cf8" />
            <span>Total Submitted Labels</span>
          </div>
          <div className="metric-value">{total_labels}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Across all annotators</span>
        </div>

        <div className="glass-panel metric-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <Users size={18} color="#34d399" />
            <span>Inter-Rater Agreement</span>
          </div>
          <div className="metric-value" style={{ color: agreement_rate >= 0.7 ? '#34d399' : '#f59e0b' }}>
            {(agreement_rate * 100).toFixed(1)}%
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Majority agreement score ({agreement_rate.toFixed(2)})</span>
        </div>

        <div className="glass-panel metric-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <PieChart size={18} color="#f59e0b" />
            <span>Response A vs B Ratio</span>
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>
            {A} : {B}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Preferred choice comparison</span>
        </div>
      </div>

      {/* Label Distribution Section */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>Preference Distribution</h3>

        {/* Visual Stacked Progress Bar */}
        <div className="distribution-bar-container">
          <div className="dist-bar dist-a" style={{ width: `${pctA}%` }} title={`Response A: ${pctA}%`} />
          <div className="dist-bar dist-b" style={{ width: `${pctB}%` }} title={`Response B: ${pctB}%`} />
          <div className="dist-bar dist-tie" style={{ width: `${pctTie}%` }} title={`Tie: ${pctTie}%`} />
          <div className="dist-bar dist-skip" style={{ width: `${pctSkip}%` }} title={`Skip: ${pctSkip}%`} />
        </div>

        {/* Detailed Breakdown Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginTop: 20 }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', padding: 16, borderRadius: 12 }}>
            <div style={{ fontSize: '0.85rem', color: '#a5b4fc', fontWeight: 600 }}>Response A Preferred</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#818cf8', marginTop: 4 }}>{A} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({pctA}%)</span></div>
          </div>

          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: 16, borderRadius: 12 }}>
            <div style={{ fontSize: '0.85rem', color: '#6ee7b7', fontWeight: 600 }}>Response B Preferred</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#34d399', marginTop: 4 }}>{B} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({pctB}%)</span></div>
          </div>

          <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: 16, borderRadius: 12 }}>
            <div style={{ fontSize: '0.85rem', color: '#fcd34d', fontWeight: 600 }}>Ties / Equal</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f59e0b', marginTop: 4 }}>{tie} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({pctTie}%)</span></div>
          </div>

          <div style={{ background: 'rgba(100, 116, 139, 0.1)', border: '1px solid rgba(100, 116, 139, 0.3)', padding: 16, borderRadius: 12 }}>
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 600 }}>Skipped Pairs</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#94a3b8', marginTop: 4 }}>{skip} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({pctSkip}%)</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
