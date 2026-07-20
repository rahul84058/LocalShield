import React from 'react';
import { BarChart2, Activity, MessageSquare, Heart, ShieldAlert, Users, UserX } from 'lucide-react';

export default function AnalyticsPage({ analyticsData, loading }) {
  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading Analytics...</div>;
  }

  return (
    <div className="page-panel">
      <div className="page-panel-header">
        <div>
          <h2>Platform Analytics</h2>
          <p className="page-title-desc">Deep dive into engagement, safety metrics, and user activity.</p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="glass-card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span className="stat-label">Total Comments</span>
            <MessageSquare size={20} color="var(--color-primary)" />
          </div>
          <span className="stat-value">{analyticsData?.engagement?.comments || 0}</span>
        </div>
        
        <div className="glass-card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span className="stat-label">Total Reactions</span>
            <Heart size={20} color="#EE5D50" />
          </div>
          <span className="stat-value">{analyticsData?.engagement?.reactions || 0}</span>
        </div>

        <div className="glass-card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span className="stat-label">Alerts Broadcasted</span>
            <ShieldAlert size={20} color="#FFCE20" />
          </div>
          <span className="stat-value">{analyticsData?.safetyMetrics?.alertsBroadcasted || 0}</span>
        </div>

        <div className="glass-card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span className="stat-label">Active Accounts</span>
            <Users size={20} color="#05CD99" />
          </div>
          <span className="stat-value">{analyticsData?.userStatuses?.active || 0}</span>
        </div>
      </div>

      <div className="dashboard-main-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text-strong)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} color="var(--color-primary)" /> Engagement Overview
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Messages Sent</span>
              <strong style={{ color: 'var(--color-text-strong)' }}>{analyticsData?.engagement?.comments || 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Content Reactions</span>
              <strong style={{ color: 'var(--color-text-strong)' }}>{analyticsData?.engagement?.reactions || 0}</strong>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text-strong)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserX size={18} color="var(--color-danger)" /> Account Moderation
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Suspended Accounts</span>
              <strong style={{ color: 'var(--color-text-strong)' }}>{analyticsData?.userStatuses?.suspended || 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>Banned Accounts</span>
              <strong style={{ color: 'var(--color-text-strong)' }}>{analyticsData?.userStatuses?.banned || 0}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
