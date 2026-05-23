import React, { useEffect, useState, useCallback } from 'react';
import { adminGetTasks, adminDeleteTask } from '../../utils/api';

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', page: 1, search: '' });
  const [searchInput, setSearchInput] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminGetTasks(filters);
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete task "${title}"?`)) return;
    try {
      await adminDeleteTask(id);
      fetchTasks();
    } catch (err) {
      alert('Failed to delete task.');
    }
  };

  const statusClass = (s) => {
    if (s === 'Completed') return 'badge badge-completed';
    if (s === 'In Progress') return 'badge badge-progress';
    return 'badge badge-pending';
  };

  const priorityClass = (p) => {
    if (p === 'High') return 'badge badge-high';
    if (p === 'Low') return 'badge badge-low';
    return 'badge badge-medium';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Task Monitoring</h1>
        <p className="page-subtitle">{pagination.total} tasks across all users</p>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">All Tasks</span>
          <div className="filters-row">
            <form onSubmit={(e) => { e.preventDefault(); setFilters({ ...filters, search: searchInput, page: 1 }); }}
              style={{ display: 'flex', gap: 8 }}>
              <input className="input" placeholder="Search title..."
                value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                style={{ width: 180 }} />
              <button type="submit" className="btn btn-ghost btn-sm">Go</button>
            </form>
            <select className="input" value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
              <option value="">All Status</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
            <select className="input" value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}>
              <option value="">All Priority</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">No tasks found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Created By</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due Date</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>
                    <div style={{ color: 'var(--text)', fontWeight: 500 }}>{task.title}</div>
                    {task.description && (
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                        {task.description.slice(0, 50)}{task.description.length > 50 ? '…' : ''}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--text)' }}>{task.createdBy?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{task.createdBy?.email}</div>
                  </td>
                  <td><span className={statusClass(task.status)}>{task.status}</span></td>
                  <td><span className={priorityClass(task.priority)}>{task.priority}</span></td>
                  <td style={{ fontSize: 12 }}>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</td>
                  <td style={{ fontSize: 12 }}>{new Date(task.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task._id, task.title)}>
                      Delete
                    </button>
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

export default AdminTasks;
