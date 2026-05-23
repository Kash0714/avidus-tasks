import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getMyTasks } from '../../utils/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getMyTasks({ limit: 5, page: 1 });
        const tasks = data.tasks;
        setRecentTasks(tasks);
        setStats({
          total: data.pagination.total,
          pending: tasks.filter(t => t.status === 'Pending').length,
          inProgress: tasks.filter(t => t.status === 'In Progress').length,
          completed: tasks.filter(t => t.status === 'Completed').length,
        });

        // Get full counts
        const [p, ip, c] = await Promise.all([
          getMyTasks({ status: 'Pending', limit: 1 }),
          getMyTasks({ status: 'In Progress', limit: 1 }),
          getMyTasks({ status: 'Completed', limit: 1 }),
        ]);
        setStats({
          total: data.pagination.total,
          pending: p.data.pagination.total,
          inProgress: ip.data.pagination.total,
          completed: c.data.pagination.total,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, {user?.name} 👋</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-value">{loading ? '—' : stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-value">{loading ? '—' : stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card pink">
          <div className="stat-value">{loading ? '—' : stats.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value">{loading ? '—' : stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">Recent Tasks</span>
          <Link to="/tasks" className="btn btn-ghost btn-sm">View All →</Link>
        </div>
        {loading ? (
          <div className="empty-state">Loading tasks...</div>
        ) : recentTasks.length === 0 ? (
          <div className="empty-state">
            No tasks yet. <Link to="/tasks" style={{ color: 'var(--accent)' }}>Create your first task →</Link>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.map((task) => (
                <tr key={task._id}>
                  <td style={{ color: 'var(--text)', fontWeight: 500 }}>{task.title}</td>
                  <td><span className={statusClass(task.status)}>{task.status}</span></td>
                  <td><span className={priorityClass(task.priority)}>{task.priority}</span></td>
                  <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
