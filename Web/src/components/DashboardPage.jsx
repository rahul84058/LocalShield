import React from 'react';
import { Play, Users, Shield, Radio, AlertTriangle } from 'lucide-react';

export default function DashboardPage({ dashboardData, analyticsData, sosHistory, loading, onRefresh }) {
  return (
    <div className="page-panel">
      
      <div className="page-panel-header">
        <h2>Dashboard</h2>
      </div>



      <div className="dashboard-main-grid">
        {/* Left Column */}
        <div className="dashboard-left-col">
          
          <div className="glass-card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '12px', background: 'var(--color-primary)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <span style={{ color: '#fff', fontSize: '12px' }}>📊</span>
              </div>
              <span style={{ fontWeight: '600', color: 'var(--color-text-strong)' }}>Active Metrics</span>
            </div>
            <span style={{ color: 'var(--color-text-muted)' }}>▼</span>
          </div>

          <div className="stats-grid">
            <div className="glass-card stat-card">
              <span className="stat-value">{dashboardData?.users?.residents || 0}</span>
              <span className="stat-label">Total Residents</span>
            </div>
            
            <div className="glass-card stat-card">
              <span className="stat-value">{dashboardData?.users?.authorities || 0}</span>
              <span className="stat-label">Verified Officers</span>
            </div>

            <div className="glass-card stat-card">
              <span className="stat-value">{dashboardData?.sos?.activeSOSCount || 0}</span>
              <span className="stat-label">Active Alerts</span>
            </div>

            <div className="glass-card stat-card">
              <span className="stat-value">{dashboardData?.moderation?.pendingReports || 0}</span>
              <span className="stat-label">Pending Reports</span>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--color-text-strong)' }}>System Status</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-success)', marginTop: '4px', fontWeight: '600' }}>All Systems Operational</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', background: 'var(--color-info)', color: 'white', border: 'none', fontWeight: '600', cursor: 'pointer' }}>Generate Report</button>
              <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: '600', cursor: 'pointer' }} onClick={onRefresh}>Refresh Data</button>
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="glass-card summary-card">
            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--color-text-strong)', marginBottom: '1rem' }}>Engagement Summary</h4>
            <div className="summary-row">
              <span>Total Comments</span>
              <strong>{analyticsData?.engagement?.comments || 0}</strong>
            </div>
            <div className="summary-row">
              <span>Post Reactions</span>
              <strong>{analyticsData?.engagement?.reactions || 0}</strong>
            </div>
            <div className="summary-row">
              <span>Alerts Broadcasted</span>
              <strong>{analyticsData?.safetyMetrics?.alertsBroadcasted || 0}</strong>
            </div>
            <div className="summary-row">
              <span>Active Accounts</span>
              <strong>{analyticsData?.userStatuses?.active || 0}</strong>
            </div>
            <div className="summary-row">
              <span>Suspended Accounts</span>
              <strong>{analyticsData?.userStatuses?.suspended || 0}</strong>
            </div>
          </div>

          <div className="glass-card demo-card">
            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--color-text-strong)' }}>Live Console Feed:</h4>
            
            <div className="demo-video">
              <div className="play-button">
                <Play size={20} fill="currentColor" />
              </div>
            </div>

            <p className="demo-text">
              Monitor maximum safety with carefully selected live feeds from various verified protocols, designed to deliver exceptional performance.
            </p>
            <p className="demo-text">
              This feed will help you get familiar with how our system works and see an example of how to use it properly.
            </p>

            <a href="#" style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--color-text-strong)', textDecoration: 'none', fontWeight: '600', marginTop: '0.5rem' }}>More Info →</a>
          </div>

        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-title)', marginBottom: '1rem' }}>Recent Alerts</h3>
        
        <div className="table-container" style={{ overflow: 'hidden', padding: '0' }}>
          {sosHistory && sosHistory.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Resident</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Coordinates</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Assigned To</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Time</th>
                  <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {sosHistory.slice(0, 5).map(log => (
                  <tr key={log._id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    <td style={{ padding: '1.25rem 1rem', fontWeight: '600', color: 'var(--color-text-strong)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: log.status === 'triggered' ? 'var(--color-danger)' : log.status === 'acknowledged' ? 'var(--color-warning)' : 'var(--color-success)' }}></span>
                        {log.resident?.name || 'Unknown User'}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                      {log.location?.coordinates.map(c => c.toFixed(4)).join(', ')}
                    </td>
                    <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                      {log.acknowledgedBy?.name ? log.acknowledgedBy.name : log.nearestAuthority?.name || 'Searching...'}
                    </td>
                    <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </td>
                    <td style={{ padding: '1.25rem 1rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button style={{ padding: '0.5rem 1rem', background: 'var(--color-info)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}>Details</button>
                        {log.status !== 'resolved' && (
                          <button style={{ padding: '0.5rem 1rem', background: 'var(--color-success)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}>Resolve</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No recent alerts found.</p>
          )}
        </div>
      </div>

    </div>
  );
}
