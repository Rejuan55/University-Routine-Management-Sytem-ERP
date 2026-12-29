import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Routine from './pages/Routine';
import FreeRooms from './pages/FreeRooms';
import Notices from './pages/Notices';
import Cancellations from './pages/Cancellations';
import AdminClasses from './pages/AdminClasses';
import AdminData from './pages/AdminData';
import AdminUsers from './pages/AdminUsers';
import Profile from './pages/Profile';
import './styles.css';

function Guard({ roles, children }) {
  const { user, ready } = useApp();
  if (!ready) return <p className="center muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const { ready, metaError } = useApp();
  if (!ready) return <p className="center muted">Loading…</p>;
  if (metaError) return <p className="center error">{metaError}</p>;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="routine" element={<Routine />} />
        <Route path="rooms" element={<FreeRooms />} />
        <Route path="notices" element={<Notices />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="profile" element={<Guard><Profile /></Guard>} />
        <Route path="cancellations" element={<Guard roles={['teacher', 'admin']}><Cancellations /></Guard>} />
        <Route path="admin/classes" element={<Guard roles={['admin']}><AdminClasses /></Guard>} />
        <Route path="admin/data" element={<Guard roles={['admin']}><AdminData /></Guard>} />
        <Route path="admin/users" element={<Guard roles={['admin']}><AdminUsers /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider><App /></AppProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
