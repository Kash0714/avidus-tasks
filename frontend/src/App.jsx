import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/common/RouteGuards';
import Layout from './components/common/Layout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/user/Dashboard';
import MyTasks from './pages/user/MyTasks';
import ActivityLog from './pages/user/ActivityLog';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminTasks from './pages/admin/AdminTasks';

import './components/common/Layout.css';

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Public / Guest routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected user routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout><Dashboard /></Layout>} path="/dashboard" />
          <Route element={<Layout><MyTasks /></Layout>} path="/tasks" />
          <Route element={<Layout><ActivityLog /></Layout>} path="/activity" />
        </Route>

        {/* Admin-only routes */}
        <Route element={<AdminRoute />}>
          <Route element={<Layout><AdminOverview /></Layout>} path="/admin" />
          <Route element={<Layout><AdminUsers /></Layout>} path="/admin/users" />
          <Route element={<Layout><AdminTasks /></Layout>} path="/admin/tasks" />
          <Route element={<Layout><ActivityLog /></Layout>} path="/admin/logs" />
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
