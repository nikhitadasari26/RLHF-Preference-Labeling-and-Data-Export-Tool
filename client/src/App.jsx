import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LabelingInterface from './components/LabelingInterface';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import ExportData from './components/ExportData';

export default function App() {
  const [activeTab, setActiveTab] = useState('label');
  const [annotatorId, setAnnotatorId] = useState('annotator_1');

  return (
    <div className="app-container">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        annotatorId={annotatorId}
        setAnnotatorId={setAnnotatorId}
      />

      <main style={{ marginTop: 8 }}>
        {activeTab === 'label' && <LabelingInterface annotatorId={annotatorId} />}
        {activeTab === 'analytics' && <AnalyticsDashboard />}
        {activeTab === 'export' && <ExportData />}
      </main>
    </div>
  );
}
