import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', icon: '◈', label: 'Dashboard' },
  { path: '/requirements', icon: '⊞', label: 'Requirements' },
  { path: '/controls', icon: '⊙', label: 'Controls' },
  { path: '/risks', icon: '⚠', label: 'Risk Assessment' },
  { path: '/documents', icon: '⊟', label: 'Documents' },
  { path: '/reviews', icon: '◉', label: 'Reviews' },
  { path: '/issues', icon: '◈', label: 'Issues & Actions' },
  { path: '/pdf-analysis', icon: '⊕', label: 'PDF Analysis', highlight: true },
];

const pageTitles = {
  '/dashboard': { title: 'Executive Dashboard', subtitle: 'Compliance overview and KPIs' },
  '/requirements': { title: 'Requirements', subtitle: 'Regulatory & compliance requirements' },
  '/controls': { title: 'Controls', subtitle: 'Control library and effectiveness' },
  '/risks': { title: 'Risk Assessment', subtitle: 'Risk register and analysis' },
  '/documents': { title: 'Documents & Evidence', subtitle: 'Policy and evidence repository' },
  '/reviews': { title: 'Monitoring & Reviews', subtitle: 'Audit and review schedule' },
  '/issues': { title: 'Issues & Actions', subtitle: 'Issue tracking and remediation' },
  '/pdf-analysis': { title: 'PDF Analysis', subtitle: 'AI-powered compliance extraction' },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageInfo = pageTitles[location.pathname] || { title: 'Vexio', subtitle: '' };

  return (
    <div className="app-layout">
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, display: window.innerWidth <= 900 ? 'block' : 'none' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">V</div>
          <div className="logo-text">Vex<span>io</span></div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-label">Main</div>
            {navItems.slice(0, 1).map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-section">
            <div className="nav-section-label">Compliance</div>
            {navItems.slice(1, 7).map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-section">
            <div className="nav-section-label">Tools</div>
            <NavLink
              to="/pdf-analysis"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">⊕</span>
              PDF Analysis
              <span style={{ marginLeft: 'auto', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontSize: '9px', fontWeight: 700, padding: '2px 6px', borderRadius: '8px', letterSpacing: '0.5px' }}>AI</span>
            </NavLink>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div style={{ marginBottom: 4, fontWeight: 600, color: 'var(--text-secondary)' }}>Vexio v1.0.0</div>
          <div>Compliance Monitoring Platform</div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="topbar">
          <button
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 20, padding: '4px 8px', display: 'none' }}
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <div>
            <div className="topbar-title">{pageInfo.title}</div>
            <div className="topbar-subtitle">{pageInfo.subtitle}</div>
          </div>
          <div className="topbar-actions">
            <div style={{
              background: 'var(--bg-hover)', border: '1px solid var(--border)',
              borderRadius: 20, padding: '6px 14px',
              fontSize: 12, color: 'var(--text-secondary)',
              display: 'flex', alignItems: 'center', gap: 6
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
              Live
            </div>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: '#fff', cursor: 'pointer'
            }}>A</div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
