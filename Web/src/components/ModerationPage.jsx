import React from 'react';

export default function ModerationPage({ reports, onResolve }) {
  return (
    <div className="page-panel">
      <div className="page-panel-header">
        <div>
          <h2>Content Moderation Center</h2>
          <p className="page-title-desc">Review flagged posts, comments, and offensive user accounts reported by neighbors.</p>
        </div>
      </div>

      <div className="table-container" style={{ overflow: 'hidden', padding: '0', marginTop: '1rem' }}>
        {reports.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.02)' }}>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Reporter</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Target Type</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Item ID</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Reason</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr key={report._id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                  <td style={{ padding: '1.25rem 1rem', fontWeight: '600', color: 'var(--color-text-strong)' }}>
                    {report.reportedBy?.name || 'Anonymous'}
                  </td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <span style={{ padding: '0.35rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: report.targetType === 'User' ? 'var(--color-danger)' : 'var(--color-info)', color: '#fff' }}>
                      {report.targetType}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                    {report.targetId}
                  </td>
                  <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                    "{report.reason}"
                  </td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <span style={{ padding: '0.35rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: report.status === 'pending' ? 'var(--color-warning)' : 'var(--color-success)', color: '#fff' }}>
                      {report.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    {report.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button type="button" style={{ padding: '0.5rem 1rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }} onClick={() => onResolve(report._id, 'dismiss')}>Dismiss Report</button>
                        <button type="button" style={{ padding: '0.5rem 1rem', background: 'var(--color-danger)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }} onClick={() => onResolve(report._id, 'delete')}>Delete Target</button>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Resolved: {report.resolution}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>No moderation reports have been filed.</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Community is looking safe.</p>
          </div>
        )}
      </div>
    </div>
  );
}
