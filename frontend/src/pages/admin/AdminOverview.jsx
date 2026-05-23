import React, { useEffect, useState } from 'react';
import { getAnalytics } from '../../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#6c63ff', '#ff6584', '#43d9ad', '#ff9f43'];

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await getAnalytics();
        setData(res.analytics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <div className="empty-state">Loading analytics...</div>;
  if (!data) return <div className="empty-state">Failed to load analytics.</div>;

  const taskChartData = [
    { name: 'Pending', value: data.tasks.pending },
    { name: 'In Progress', value: data.tasks.inProgress },
    { name: 'Completed', value: data.tasks.completed },
  ];

  const userChartData = [
    { name: 'Active', value: data.users.active },
    { name: 'Inactive', value: data.users.inactive },
  ];

  const actionColors = {
    LOGIN: 'badge-active',
    TASK_CREATED: 'badge-progress',
    TASK_DELETED: 'badge-high',
    TASK_UPDATED: 'badge-medium',
    USER_DELETED: 'badge-high',
    STATUS_CHANGED: 'badge-medium',
    USER_CREATED: 'badge-active',
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Overview</h1>
        <p className="page-subtitle">Platform analytics and activity</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-value">{data.users.total}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value">{data.users.active}</div>
          <div className="stat-label">Active Users</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-value">{data.users.admins}</div>
          <div className="stat-label">Admins</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-value">{data.tasks.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value">{data.tasks.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-value">{data.tasks.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card pink">
          <div className="stat-value">{data.tasks.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card red">
          <div className="stat-value">{data.users.inactive}</div>
          <div className="stat-label">Inactive Users</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, marginBottom: 20, color: 'var(--text2)' }}>
            TASK DISTRIBUTION
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={taskChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {taskChartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, marginBottom: 20, color: 'var(--text2)' }}>
            USER STATUS
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={userChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                dataKey="value" nameKey="name">
                {userChartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
              <Tooltip contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">Recent Activity</span>
        </div>
        {data.recentActivities.length === 0 ? (
          <div className="empty-state">No activity yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Description</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {data.recentActivities.map((log) => (
                <tr key={log._id}>
                  <td>
                    <div style={{ color: 'var(--text)', fontWeight: 500 }}>{log.user?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{log.user?.role}</div>
                  </td>
                  <td>
                    <span className={`badge ${actionColors[log.action] || 'badge-user'}`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{log.description}</td>
                  <td style={{ fontSize: 12 }}>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;
