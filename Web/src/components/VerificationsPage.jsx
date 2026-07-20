import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

export default function VerificationsPage({ verificationRequests, onApprove, onReject }) {
  return (
    <div className="page-panel">
      <div className="page-panel-header">
        <div>
          <h2>Authority Verification Requests</h2>
          <p className="page-title-desc">Review submitted credentials for Police and RWA roles to grant broadcasting authorization badges.</p>
        </div>
      </div>

      <div className="table-container" style={{ overflow: 'hidden', padding: '0', marginTop: '1rem' }}>
        {verificationRequests.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.02)' }}>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Applicant User</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Credentials</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>ID Document</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Submitted</th>
                <th style={{ padding: '1.25rem 1rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {verificationRequests.map(req => (
                <tr key={req._id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <div style={{ fontWeight: '600', color: 'var(--color-text-strong)' }}>{req.user?.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>{req.user?.email}</div>
                  </td>
                  <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>{req.officialIdType}</td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <a href="#" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none', fontSize: '0.9rem' }} onClick={e => { e.preventDefault(); alert(`Vetting document contents:\n${req.documentUrl.substring(0, 100)}...`); }}>
                      View Document
                    </a>
                  </td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <span style={{ padding: '0.35rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: 'var(--color-warning)', color: '#fff' }}>
                      {req.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                    {new Date(req.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1.25rem 1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      <button type="button" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 1rem', background: 'var(--color-success)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }} onClick={() => onApprove(req._id)}>
                        <CheckCircle size={14} /> Approve
                      </button>
                      <button type="button" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 1rem', background: 'var(--color-danger)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }} onClick={() => onReject(req._id)}>
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <CheckCircle size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>No pending verification requests</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>You're all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
}
