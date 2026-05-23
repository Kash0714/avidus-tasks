import React, { useEffect, useState, useCallback } from 'react';
import { getActivityLogs } from '../../utils/api';

const actionColors = {
  LOGIN: 'badge-active',
  LOGOUT: 'badge-inactive',
  TASK_CREATED: 'badge-progress',
  TASK_UPDATED: 'badge-medium',
  TASK_DELETED: 'badge-high',
  USER_CREATED: 'badge-active',
  USER_UPDATED: 'badge-medium',
  USER_DELETED: 'badge-high',
  STATUS_CHANGED: 'badge-orange',
};

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ action: '', page: 1 });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getActivityLogs(filters);
      setLogs(data.logs);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Activity Log</h1>
        <p className="page-subtitle">{pagination.total} total events</p>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">Events</span>
          <div className="filters-row">
            <select className="input" value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value, page: 1 })}>
              <option value="">All Actions</option>
              <option value="LOGIN">Login</option>
              <option value="TASK_CREATED">Task Created</option>
              <option value="TASK_UPDATED">Task Updated</option>
              <option value="TASK_DELETED">Task Deleted</option>
              <option value="USER_CREATED">User Created</option>
              <option value="USER_DELETED">User Deleted</option>
              <option value="STATUS_CHANGED">Status Changed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state">No activity found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Description</th>
                <th>IP</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td>
                    <div style={{ color: 'var(--text)', fontWeight: 500 }}>{log.user?.name || 'Unknown'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{log.user?.email}</div>
                  </td>
                  <td>
                    <span className={`badge ${actionColors[log.action] || 'badge-user'}`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ maxWidth: 300 }}>{log.description}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{log.ipAddress || '—'}</td>
                  <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {pagination.pages > 1 && (
          <div className="pagination">
            <button className="btn btn-ghost btn-sm"
              disabled={pagination.page === 1}
              onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}>←</button>
            <span>{pagination.page} / {pagination.pages}</span>
            <button className="btn btn-ghost btn-sm"
              disabled={pagination.page === pagination.pages}
              onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}>→</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;
