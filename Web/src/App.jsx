import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { 
  Shield, 
  Users, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  LogOut, 
  Lock, 
  Mail, 
  Radio, 
  Plus, 
  AlertCircle,
  Moon,
  Sun
} from 'lucide-react';
import GlobalLayout from './components/GlobalLayout.jsx';
import DashboardPage from './components/DashboardPage.jsx';
import AnalyticsPage from './components/AnalyticsPage.jsx';
import VerificationsPage from './components/VerificationsPage.jsx';
import ModerationPage from './components/ModerationPage.jsx';
import GeofencesPage from './components/GeofencesPage.jsx';
import UsersPage from './components/UsersPage.jsx';

const API_BASE = 'http://localhost:5001/api';
const SOCKET_URL = 'http://localhost:5001';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');
  const [adminUser, setAdminUser] = useState(null);
  
  // Auth Form
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => typeof window !== 'undefined' && localStorage.getItem('adminDarkMode') === 'true');

  // App Navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [users, setUsers] = useState([]);
  const [verificationRequests, setVerificationRequests] = useState([]);
  const [reports, setReports] = useState([]);
  const [sosHistory, setSosHistory] = useState([]);
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [loading, setLoading] = useState(false);

  // Active SOS Alarm State (Real-time)
  const [activeSosAlerts, setActiveSosAlerts] = useState([]);

  // New Geofence Form State
  const [geoName, setGeoName] = useState('');
  const [geoDesc, setGeoDesc] = useState('');
  const [geoCoordinates, setGeoCoordinates] = useState('77.2090, 28.6139\n77.2200, 28.6200\n77.2300, 28.6100\n77.2150, 28.6050');
  const [geoError, setGeoError] = useState('');
  const [geoSuccess, setGeoSuccess] = useState('');

  // Audio for SOS alert
  const audioRef = useRef(null);
  const socketRef = useRef(null);

  // Load profile on start if token exists
  useEffect(() => {
    if (token) {
      fetchProfile();
      fetchDashboardData();
    }
  }, [token]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light';
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('adminDarkMode', String(isDarkMode));
    }
  }, [isDarkMode]);

  // Handle Socket.io real-time connection
  useEffect(() => {
    if (!token) return;

    // Connect socket
    const socket = io(SOCKET_URL, {
      auth: { token }
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Admin connected to socket server');
    });

    // Listen for emergency SOS broadcast
    socket.on('sos:new', (data) => {
      console.log('🚨 EMERGENCY SOS DETECTED:', data);
      setActiveSosAlerts(prev => {
        if (prev.some(alert => alert._id === data._id)) return prev;
        return [data, ...prev];
      });
      setSosHistory(prev => {
        if (prev.some(alert => alert._id === data._id)) return prev;
        return [data, ...prev];
      });
      setDashboardData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sos: { ...prev.sos, activeSOSCount: (prev.sos?.activeSOSCount || 0) + 1 }
        };
      });
      
      // Play alert sound if available
      try {
        if (audioRef.current) {
          audioRef.current.play();
        }
      } catch (err) {
        console.warn('Audio play failed:', err);
      }
    });

    // Listen for responders acknowledging SOS alert
    socket.on('sos:acknowledged', (updatedSos) => {
      setActiveSosAlerts(prev => prev.map(a => a._id === updatedSos._id ? updatedSos : a));
      setSosHistory(prev => prev.map(a => a._id === updatedSos._id ? updatedSos : a));
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [token]);

  // Fetch functions
  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.role === 'Admin') {
          setAdminUser(data);
        } else {
          handleLogout();
          alert('Access denied. Logged in account is not an Administrator.');
        }
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const responses = await Promise.all([
        fetch(`${API_BASE}/admin/dashboard`, { headers }),
        fetch(`${API_BASE}/admin/analytics`, { headers }),
        fetch(`${API_BASE}/admin/users`, { headers }),
        fetch(`${API_BASE}/authority/requests`, { headers }),
        fetch(`${API_BASE}/reports`, { headers }),
        fetch(`${API_BASE}/sos/history`, { headers }),
        fetch(`${API_BASE}/neighborhoods`, { headers })
      ]);

      const [dashRes, analRes, usersRes, reqRes, repRes, sosRes, neighRes] = responses;
      
      if (dashRes.ok) setDashboardData(await dashRes.json());
      if (analRes.ok) setAnalyticsData(await analRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
      if (reqRes.ok) setVerificationRequests(await reqRes.json());
      if (repRes.ok) setReports(await repRes.json());
      if (sosRes.ok) setSosHistory(await sosRes.json());
      if (neighRes.ok) setNeighborhoods(await neighRes.json());
      
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      setLoginLoading(false);

      if (res.ok) {
        if (data.role === 'Admin') {
          localStorage.setItem('adminToken', data.token);
          setToken(data.token);
        } else {
          setLoginError('Access denied. Administrator privileges required.');
        }
      } else {
        setLoginError(data.message || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Server error, check if backend is running.');
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setToken('');
    setAdminUser(null);
    setActiveTab('dashboard');
  };

  // Admin Actions
  const handleApproveVerification = async (id) => {
    if (!confirm('Are you sure you want to approve this local authority applicant?')) return;
    try {
      const res = await fetch(`${API_BASE}/authority/requests/${id}/approve`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ adminRemarks: 'Approved by system administrator' })
      });
      if (res.ok) {
        alert('Verified Authority request approved successfully!');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRejectVerification = async (id) => {
    const remarks = prompt('Enter rejection reason:');
    if (remarks === null) return;
    try {
      const res = await fetch(`${API_BASE}/authority/requests/${id}/reject`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ adminRemarks: remarks || 'Rejected by administrator' })
      });
      if (res.ok) {
        alert('Verified Authority request rejected.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRevokeAuthority = async (userId) => {
    if (!confirm('Are you sure you want to revoke verified authority badge for this user?')) return;
    try {
      const res = await fetch(`${API_BASE}/authority/${userId}/revoke`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Authority status revoked.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleResolveReport = async (reportId, actionTaken) => {
    const resolution = prompt('Enter resolution remarks (e.g. Content deleted, Warned user):');
    if (resolution === null) return;

    try {
      const res = await fetch(`${API_BASE}/reports/${reportId}/resolve`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ resolution, actionTaken })
      });
      if (res.ok) {
        alert('Report resolved.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSuspendUser = async (userId) => {
    if (!confirm('Are you sure you want to suspend this user account?')) return;
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/suspend`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('User suspended.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBanUser = async (userId) => {
    if (!confirm('Are you sure you want to permanently BAN this user account?')) return;
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/ban`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('User account banned.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReactivateUser = async (userId) => {
    if (!confirm('Do you want to reactivate this suspended user?')) return;
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/reactivate`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('User account reactivated.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUnbanUser = async (userId) => {
    if (!confirm('Do you want to unban this user account?')) return;
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/unban`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('User account unbanned.');
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Geofence Creation
  const handleCreateGeofence = async (e) => {
    e.preventDefault();
    setGeoError('');
    setGeoSuccess('');

    if (!geoName) {
      setGeoError('Neighborhood name is required');
      return;
    }

    try {
      // Parse coordinates from text area
      const coordLines = geoCoordinates.trim().split('\n');
      const coordinates = coordLines.map(line => {
        const parts = line.split(',');
        if (parts.length !== 2) throw new Error('Invalid coordinate format. Use "lng, lat"');
        const lng = parseFloat(parts[0].trim());
        const lat = parseFloat(parts[1].trim());
        if (isNaN(lng) || isNaN(lat)) throw new Error('Coordinates must be numeric values.');
        return [lng, lat];
      });

      const res = await fetch(`${API_BASE}/neighborhoods`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: geoName,
          description: geoDesc,
          coordinates
        })
      });

      const data = await res.json();
      if (res.ok) {
        setGeoSuccess(`Geofence for "${geoName}" created successfully!`);
        setGeoName('');
        setGeoDesc('');
        fetchDashboardData();
      } else {
        setGeoError(data.message || 'Failed to create geofence.');
      }
    } catch (err) {
      setGeoError(err.message || 'Parser Error: Please format coordinates as "lng, lat" one per line.');
    }
  };

  // Render Login Panel
  if (!token) {
    return (
      <div className="login-screen-split">
        <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav" preload="auto" />
        
        {/* Left Side: Brand Area */}
        <div className="login-brand-side">
          <div className="login-brand-content">
            <div className="logo-icon" style={{ marginBottom: '2rem', display: 'inline-block' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(255,255,255,0.8)', position: 'relative' }}>
                 <div style={{ width: '12px', height: '24px', background: 'var(--color-primary)', borderTopRightRadius: '12px', borderBottomRightRadius: '12px', position: 'absolute', right: 0 }}></div>
              </div>
            </div>
            
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: '#fff', marginBottom: '1rem', lineHeight: 1.2 }}>
              Unlock The Full Power<br/>of Your Community
            </h1>
            
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1rem', maxWidth: '400px', lineHeight: 1.5, marginBottom: '4rem' }}>
              Just a few simple steps and you'll be ready to automate, optimize, and secure your neighborhoods like never before.
            </p>

            {/* Abstract Graphic Representation */}
            <div className="login-graphic">
              <div className="floating-badge badge-slack"><Radio size={14} color="#EE5D50" /> Real-time SOS</div>
              <div className="floating-badge badge-calendar"><MapPin size={14} color="#3965FF" /> Live Geofencing</div>
              
              <div className="graphic-card">
                <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', fontSize: '13px', fontWeight: 'bold', color: '#333', borderBottom: '1px solid #eee', paddingBottom: '12px' }}>
                  <Shield size={16} color="var(--color-primary)" /> Local Shield Operations
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '120px', paddingBottom: '10px' }}>
                  <div style={{ width: '16px', height: '55%', background: '#05CD99', borderRadius: '4px', boxShadow: '0 4px 10px rgba(5,205,153,0.3)' }}></div>
                  <div style={{ width: '16px', height: '90%', background: 'var(--color-primary)', borderRadius: '4px', boxShadow: '0 4px 10px rgba(67,24,255,0.3)' }}></div>
                  <div style={{ width: '16px', height: '70%', background: '#3965FF', borderRadius: '4px', boxShadow: '0 4px 10px rgba(57,101,255,0.3)' }}></div>
                  
                  <div style={{ marginLeft: 'auto', background: '#f8f9fa', padding: '12px', borderRadius: '10px', fontSize: '11px', width: '180px' }}>
                    <div style={{ color: '#666', display: 'flex', justifyContent: 'space-between' }}><span>• Active Coverage</span> <strong style={{color:'#111'}}>98%</strong></div>
                    <div style={{ color: '#666', margin: '8px 0', display: 'flex', justifyContent: 'space-between' }}><span>• Officer Dispatch</span> <strong style={{color:'#111'}}>92%</strong></div>
                    <div style={{ color: '#666', display: 'flex', justifyContent: 'space-between' }}><span>• Incident Resolution</span> <strong style={{color:'#111'}}>85%</strong></div>
                  </div>
                </div>
              </div>

              <div className="floating-badge badge-shopify"><Shield size={14} color="#05CD99" /> Verified Authorities</div>
              <div className="floating-badge badge-google"><Users size={14} color="#FFCE20" /> Trusted Neighbors</div>
            </div>

            <div style={{ position: 'absolute', bottom: '2rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
              © Local Shield 2026. All Rights Reserved
            </div>
          </div>
        </div>

        {/* Right Side: Form Area */}
        <div className="login-form-side">
          <form onSubmit={handleLogin} className="login-card">
            
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div className="logo-icon" style={{ margin: '0 auto 1rem', width: '48px', height: '48px', background: 'var(--color-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={24} color="#fff" />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-title)' }}>Login to Local Shield</h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                Drive safety with intelligent coordination<br/>and effortless teamwork
              </p>
            </div>

            {loginError && (
              <div style={{ background: 'var(--color-danger-bg)', padding: '0.75rem 1rem', borderRadius: '8px', color: 'var(--color-danger)', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <AlertCircle size={16} />
                <span>{loginError}</span>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>Email</label>
              <input 
                type="email" 
                className="login-input" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Password</label>
                <a href="#" style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600 }}>Forgot Password?</a>
              </div>
              <input 
                type="password" 
                className="login-input" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="login-btn" disabled={loginLoading}>
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>

          </form>

          <div style={{ position: 'absolute', bottom: '2rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-secondary)', zIndex: 10 }}>
            by signing in, you agree to our<br/>Terms of Service and Privacy Policy
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav" preload="auto" />

      <GlobalLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(prev => !prev)}
        sosCount={activeSosAlerts.length}
        pendingVerifications={verificationRequests.filter(r => r.status === 'pending').length}
      >
        {activeSosAlerts.length > 0 && (
          <div className="sos-alert-banner">
            <div className="sos-title-container">
              <div className="sos-dot" />
              <div>
                <h4 className="sos-banner-heading">ACTIVE SOS ALERT</h4>
                <p className="sos-banner-copy">
                  Resident <strong>{activeSosAlerts[0].resident?.name}</strong> triggered an emergency alert. Location: <strong>{activeSosAlerts[0].location?.coordinates.join(', ')}</strong>.
                </p>
              </div>
            </div>
            <div className="sos-actions">
              <button type="button" className="btn btn-danger" onClick={() => setActiveSosAlerts(prev => prev.slice(1))}>Dismiss Overlay</button>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage dashboardData={dashboardData} analyticsData={analyticsData} sosHistory={sosHistory} loading={loading} onRefresh={fetchDashboardData} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsPage analyticsData={analyticsData} loading={loading} />
        )}

        {activeTab === 'verifications' && (
          <VerificationsPage verificationRequests={verificationRequests} onApprove={handleApproveVerification} onReject={handleRejectVerification} />
        )}

        {activeTab === 'moderation' && (
          <ModerationPage reports={reports} onResolve={handleResolveReport} />
        )}

        {activeTab === 'geofences' && (
          <GeofencesPage 
            geoName={geoName} 
            geoDesc={geoDesc} 
            geoCoordinates={geoCoordinates} 
            geoError={geoError} 
            geoSuccess={geoSuccess} 
            neighborhoods={neighborhoods}
            onChangeName={(e) => setGeoName(e.target.value)} 
            onChangeDesc={(e) => setGeoDesc(e.target.value)} 
            onChangeCoordinates={(e) => setGeoCoordinates(e.target.value)} 
            onSubmit={handleCreateGeofence} 
          />
        )}

        {activeTab === 'users' && (
          <UsersPage
            users={users}
            onRevokeAuthority={handleRevokeAuthority}
            onSuspendUser={handleSuspendUser}
            onReactivateUser={handleReactivateUser}
            onUnbanUser={handleUnbanUser}
            onBanUser={handleBanUser}
          />
        )}
      </GlobalLayout>
    </div>
  );
}
