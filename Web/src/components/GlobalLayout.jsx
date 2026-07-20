import React, { useState, useRef, useEffect } from 'react';
import { Shield, Home, Users, Map, Settings, Search, Bell, Mail, Sun, Moon, LogOut, CheckSquare, BarChart2 } from 'lucide-react';

export default function GlobalLayout({ children, activeTab, onTabChange, onLogout, isDarkMode, onToggleTheme, sosCount = 0, pendingVerifications = 0 }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const notifRef = useRef(null);
  const msgRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (msgRef.current && !msgRef.current.contains(event.target)) {
        setShowMessages(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="global-sidebar">
        <div className="nav-brand">
          <div className="logo-icon" style={{ backgroundColor: 'var(--color-primary)', color: 'white', padding: '10px', borderRadius: '12px' }}>
            <Shield size={24} />
          </div>
          <div className="brand-title">Local Shield</div>
        </div>

        <nav className="nav-links">
          <div className="nav-category">Main</div>
          <button
            type="button"
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => onTabChange('dashboard')}
          >
            <Home size={20} />
            <span>Dashboard</span>
          </button>
          
          <button
            type="button"
            className={`nav-link ${activeTab === 'geofences' ? 'active' : ''}`}
            onClick={() => onTabChange('geofences')}
          >
            <Map size={20} />
            <span>Geofences</span>
          </button>
          
          <button
            type="button"
            className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => onTabChange('analytics')}
          >
            <BarChart2 size={20} />
            <span>Analytics</span>
          </button>

          <div className="nav-category">Users & Trust</div>
          <button
            type="button"
            className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => onTabChange('users')}
          >
            <Users size={20} />
            <span>Users</span>
          </button>
          
          <button
            type="button"
            className={`nav-link ${activeTab === 'verifications' ? 'active' : ''}`}
            onClick={() => onTabChange('verifications')}
          >
            <CheckSquare size={20} />
            <span>Verifications</span>
          </button>

          <button
            type="button"
            className={`nav-link ${activeTab === 'moderation' ? 'active' : ''}`}
            onClick={() => onTabChange('moderation')}
          >
            <Shield size={20} />
            <span>Moderation</span>
          </button>
        </nav>
      </aside>

      {/* Topbar */}
      <header className="global-topbar">
        <div className="topbar-search" style={{ position: 'relative', width: '300px' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search..." 
            style={{ 
              width: '100%', 
              padding: '12px 16px 12px 48px', 
              borderRadius: '99px', 
              border: 'none', 
              background: 'var(--bg-card)', 
              color: 'var(--color-text-strong)',
              boxShadow: 'var(--shadow-card)',
              outline: 'none'
            }} 
          />
        </div>

        <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px', background: 'var(--bg-card)', padding: '8px 12px', borderRadius: '99px', boxShadow: 'var(--shadow-card)' }}>
          <button onClick={onToggleTheme} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center' }}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowMessages(false); }} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', display: 'flex' }}
            >
              <Bell size={20} style={{ color: 'var(--color-text-muted)' }} />
              {(sosCount > 0 || pendingVerifications > 0) && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '10px', height: '10px', backgroundColor: 'var(--color-danger)', borderRadius: '50%', border: '2px solid var(--bg-card)' }}></span>
              )}
            </button>
            {showNotifications && (
              <div style={{ position: 'absolute', top: '100%', right: '0', marginTop: '10px', width: '280px', backgroundColor: 'var(--bg-card)', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', border: '1px solid var(--border-glass)', zIndex: 50, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-glass)', fontWeight: 'bold', color: 'var(--color-text-strong)' }}>Notifications</div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {sosCount > 0 && (
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => { onTabChange('dashboard'); setShowNotifications(false); }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-danger)' }}></div>
                      <div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-strong)' }}>{sosCount} Active SOS Alerts</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Emergency response needed</div>
                      </div>
                    </div>
                  )}
                  {pendingVerifications > 0 && (
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => { onTabChange('verifications'); setShowNotifications(false); }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-warning)' }}></div>
                      <div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-strong)' }}>{pendingVerifications} Pending Verifications</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Action required</div>
                      </div>
                    </div>
                  )}
                  {sosCount === 0 && pendingVerifications === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No new notifications</div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div ref={msgRef} style={{ position: 'relative' }}>
            <button 
              onClick={() => { setShowMessages(!showMessages); setShowNotifications(false); }} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', display: 'flex' }}
            >
              <Mail size={20} style={{ color: 'var(--color-text-muted)' }} />
            </button>
            {showMessages && (
              <div style={{ position: 'absolute', top: '100%', right: '0', marginTop: '10px', width: '280px', backgroundColor: 'var(--bg-card)', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', border: '1px solid var(--border-glass)', zIndex: 50, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-glass)', fontWeight: 'bold', color: 'var(--color-text-strong)' }}>Messages</div>
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                  Your inbox is empty
                </div>
              </div>
            )}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '10px', borderLeft: '1px solid var(--border-glass)', paddingLeft: '15px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--color-text-strong)' }}>Admin User</div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Authority</div>
            </div>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontWeight: 'bold' }}>
              A
            </div>
          </div>
          
          <button onClick={onLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', marginLeft: '5px' }}>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="page-content">{children}</main>
    </div>
  );
}
