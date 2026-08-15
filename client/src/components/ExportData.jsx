import React, { useState } from 'react';
import { Download, Filter, FileCheck, Code2 } from 'lucide-react';

export default function ExportData() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [downloading, setDownloading] = useState(false);

  const handleExport = () => {
    setDownloading(true);
    let url = '/api/export';
    if (selectedCategory) {
      url += `?category=${encodeURIComponent(selectedCategory)}`;
    }

    // Trigger file download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'labels.jsonl');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setDownloading(false), 800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Overview Header */}
      <div className="glass-panel">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>Export RLHF Training Dataset</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: 750 }}>
          Export human preference labels in standard JSON Lines (JSONL) format for downstream Reward Model training pipelines.
        </p>
      </div>

      {/* Export Configuration Card */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Dataset Filter Options</h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={18} color="#818cf8" />
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Category Filter:</label>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              background: 'rgba(15, 23, 42, 0.8)',
              color: '#f8fafc',
              border: '1px solid var(--border-color)',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '0.95rem',
              outline: 'none',
              cursor: 'pointer',
              minWidth: 220,
            }}
          >
            <option value="">All Categories (Full Dataset)</option>
            <option value="factual_qa">Factual QA</option>
            <option value="creative_writing">Creative Writing</option>
            <option value="code_generation">Code Generation</option>
            <option value="summarization">Summarization</option>
            <option value="reasoning">Reasoning</option>
          </select>

          <button
            className="action-btn btn-primary-a"
            onClick={handleExport}
            disabled={downloading}
            style={{ marginLeft: 'auto' }}
          >
            <Download size={18} />
            {downloading ? 'Generating JSONL...' : 'Download labels.jsonl'}
          </button>
        </div>
      </div>

      {/* JSONL Format Spec & Preview */}
      <div className="glass-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Code2 size={20} color="#34d399" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>JSONL Output Schema Specification</h3>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
          Each line in the exported file is a standalone, streaming JSON object containing the required RLHF triplet keys:
        </p>

        <pre
          style={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid var(--border-color)',
            padding: 20,
            borderRadius: 12,
            fontFamily: 'var(--font-mono)',
            fontSize: '0.88rem',
            color: '#38bdf8',
            overflowX: 'auto',
            lineHeight: 1.5,
          }}
        >
{`{
  "prompt": "What is the capital of France?",
  "chosen": "The capital of France is Paris.",
  "rejected": "France's capital is Berlin.",
  "metadata": {
    "category": "factual_qa",
    "annotator_id": "annotator_1"
  }
}`}
        </pre>
      </div>

      {/* Downstream Validation Stub Guide */}
      <div className="glass-panel" style={{ borderLeft: '4px solid #818cf8' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <FileCheck size={20} color="#818cf8" />
          <h4 style={{ fontWeight: 600 }}>Downstream Validator Script</h4>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 12 }}>
          You can test and validate the downloaded dataset using the included downstream verification script:
        </p>
        <code
          style={{
            display: 'block',
            background: 'rgba(0, 0, 0, 0.4)',
            padding: '10px 16px',
            borderRadius: 8,
            fontFamily: 'var(--font-mono)',
            color: '#34d399',
            fontSize: '0.9rem',
          }}
        >
          python downstream/validate_data.py labels.jsonl
        </code>
      </div>
    </div>
  );
}
