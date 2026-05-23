import React, { useEffect, useState, useCallback } from 'react';
import { adminGetUsers, adminDeleteUser, adminUpdateStatus, adminUpdateRole } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const AdminUsers = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '', search: '', page: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminGetUsers(filters);
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const setLoaderFor = (id, val) => setActionLoading(p => ({ ...p, [id]: val }));

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}" and all their tasks? This cannot be undone.`)) return;
    setLoaderFor(id, true);
    try {
      await adminDeleteUser(id);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user.');
    } finally {
      setLoaderFor(id, false);
    }
  };

  const handleStatusToggle = async (user) => {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    setLoaderFor(user._id, true);
    try {
      await adminUpdateStatus(user._id, newStatus);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setLoaderFor(user._id, false);
    }
  };

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'Admin' ? 'User' : 'Admin';
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    setLoaderFor(user._id + '_role', true);
    try {
      await adminUpdateRole(user._id, newRole);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role.');
    } finally {
      setLoaderFor(user._id + '_role', false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, search: searchInput, page: 1 });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">{pagination.total} users registered</p>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">All Users</span>
          <div className="filters-row">
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
              <input className="input" placeholder="Search name/email..."
                value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                style={{ width: 200 }} />
              <button type="submit" className="btn btn-ghost btn-sm">Search</button>
            </form>
            <select className="input" value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}>
              <option value="">All Roles</option>
              <option>Admin</option>
              <option>User</option>
            </select>
            <select className="input" value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
              <option value="">All Status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">No users found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 13, flexShrink: 0
                      }}>
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ color: 'var(--text)', fontWeight: 500 }}>
                          {user.name}
                          {user._id === me._id && (
                            <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>(you)</span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <button
                      className={`badge ${user.role === 'Admin' ? 'badge-admin' : 'badge-user'}`}
                      onClick={() => user._id !== me._id && handleRoleToggle(user)}
                      style={{ cursor: user._id === me._id ? 'default' : 'pointer', border: 'none', background: 'inherit' }}
                      disabled={user._id === me._id || actionLoading[user._id + '_role']}
                      title={user._id !== me._id ? 'Click to toggle role' : ''}
                    >
                      {user.role}
                    </button>
                  </td>
                  <td>
                    <button
                      className={`badge ${user.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}
                      onClick={() => user._id !== me._id && handleStatusToggle(user)}
                      style={{ cursor: user._id === me._id ? 'default' : 'pointer', border: 'none', background: 'inherit' }}
                      disabled={user._id === me._id || actionLoading[user._id]}
                      title={user._id !== me._id ? 'Click to toggle status' : ''}
                    >
                      {user.status}
                    </button>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
                  </td>
                  <td style={{ fontSize: 12 }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    {user._id !== me._id ? (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(user._id, user.name)}
                        disabled={actionLoading[user._id]}
                      >
                        {actionLoading[user._id] ? '...' : 'Delete'}
                      </button>
                    ) : (
                      <span style={{ color: 'var(--text3)', fontSize: 12 }}>—</span>
                    )}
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

export default AdminUsers;
