import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function UsersPage({ users = [], onRevokeAuthority = () => {}, onSuspendUser = () => {}, onReactivateUser = () => {}, onUnbanUser = () => {}, onBanUser = () => {} }) {
  const [expandedUserId, setExpandedUserId] = useState(null);

  const toggleActions = (userId) => {
    setExpandedUserId((prev) => (prev === userId ? null : userId));
  };

  const handleActionClick = async (action, userId) => {
    // collapse menu first for snappy UI
    setExpandedUserId(null);
    try {
      await action(userId);
    } catch (err) {
      console.error('Action failed', err);
    }
  };

  useEffect(() => {
    const onDocClick = (e) => {
      if (!e.target.closest || !e.target.closest('.action-menu')) {
        setExpandedUserId(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const roleBadge = (role) => {
    if (role === 'Admin') return 'badge-primary';
    if (role === 'Verified Local Authority') return 'badge-success';
    return 'badge-info';
  };

  const statusBadge = (status) => {
    if (status === 'active') return 'badge-success';
    if (status === 'suspended') return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className="page-panel">
      <div className="page-panel-header">
        <div>
          <h2>User Registry & Role Manager</h2>
          <p className="page-title-desc">Audit resident accounts, toggle authority badges, and execute user suspensions.</p>
        </div>
      </div>

      <div className="table-container">
        <div className="user-table-scroller">
          {users.length > 0 ? (
            <table className="user-table" aria-label="Users table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>Account Role</th>
                  <th>Assigned Neighborhood</th>
                  <th>Verified Authority</th>
                  <th>Status</th>
                  <th>Moderator Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const neighborhoodName = (user.neighborhood && user.neighborhood.name) || 'Unassigned (Awaiting GPS/Proof)';
                  return (
                    <tr key={user._id}>
                      <td className="name-cell">{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`badge ${roleBadge(user.role)}`}>{user.role}</span>
                      </td>
                      <td>{neighborhoodName}</td>
                      <td>
                        <span className={user.isVerifiedAuthority ? 'badge badge-success' : 'badge badge-info'}>
                          {user.isVerifiedAuthority ? 'Verified' : 'Not Verified'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${statusBadge(user.status)}`}>{String(user.status).toUpperCase()}</span>
                      </td>
                      <td>
                        {user.role !== 'Admin' ? (
                          <div className="user-actions action-menu">
                            <button type="button" className="btn btn-action-toggle btn-sm" onClick={() => toggleActions(user._id)}>
                              Actions {expandedUserId === user._id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>

                            {expandedUserId === user._id && (
                              <div className="action-menu-popover">
                                {user.isVerifiedAuthority && (
                                  <button type="button" className="btn btn-revoke btn-sm" onClick={() => handleActionClick(onRevokeAuthority, user._id)}>
                                    Revoke Badge
                                  </button>
                                )}

                                {user.status === 'active' && (
                                  <button type="button" className="btn btn-suspend btn-sm" onClick={() => handleActionClick(onSuspendUser, user._id)}>
                                    Suspend
                                  </button>
                                )}

                                {user.status === 'suspended' && (
                                  <button type="button" className="btn btn-reactivate btn-sm" onClick={() => handleActionClick(onReactivateUser, user._id)}>
                                    Reactivate
                                  </button>
                                )}

                                {user.status === 'banned' && (
                                  <button type="button" className="btn btn-unban btn-sm" onClick={() => handleActionClick(onUnbanUser, user._id)}>
                                    Unban
                                  </button>
                                )}

                                <button type="button" className="btn btn-ban btn-sm" onClick={() => handleActionClick(onBanUser, user._id)}>
                                  Ban
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="muted-text">No actions available</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="empty-state">No users loaded.</p>
          )}
        </div>
      </div>
    </div>
  );
}
