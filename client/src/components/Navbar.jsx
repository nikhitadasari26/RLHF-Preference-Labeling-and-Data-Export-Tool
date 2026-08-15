import React from 'react';
import { Scale, BarChart3, Download, User } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, annotatorId, setAnnotatorId }) {
  return (
    <nav className="glass-panel navbar">
      <div className="brand">
        <Scale size={28} color="#818cf8" />
        <span>RLHF AlignLab</span>
      </div>

      <div className="nav-links">
        <button
          className={`nav-btn ${activeTab === 'label' ? 'active' : ''}`}
          onClick={() => setActiveTab('label')}
        >
          <Scale size={18} />
          Labeling
        </button>
        <button
          className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <BarChart3 size={18} />
          Analytics
        </button>
        <button
          className={`nav-btn ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          <Download size={18} />
          Export JSONL
        </button>
      </div>

      <div className="annotator-selector" title="Change your Annotator ID">
        <User size={16} color="#38bdf8" />
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>User:</span>
        <input
          type="text"
          className="annotator-input"
          value={annotatorId}
          onChange={(e) => setAnnotatorId(e.target.value)}
          placeholder="annotator_1"
        />
      </div>
    </nav>
  );
}
