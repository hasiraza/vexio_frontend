import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Requirements from './pages/Requirements';
import Controls from './pages/Controls';
import Risks from './pages/Risks';
import Documents from './pages/Documents';
import Reviews from './pages/Reviews';
import Issues from './pages/Issues';
import PDFAnalysis from './pages/PDFAnalysis';
import './styles.css';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155', borderRadius: '12px' },
        success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
      }} />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="requirements" element={<Requirements />} />
          <Route path="controls" element={<Controls />} />
          <Route path="risks" element={<Risks />} />
          <Route path="documents" element={<Documents />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="issues" element={<Issues />} />
          <Route path="pdf-analysis" element={<PDFAnalysis />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
