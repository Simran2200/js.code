import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import AttendanceMarking from './components/AttendanceMarking';
import StudentList from './components/StudentList';
import LearningProgress from './components/LearningProgress';
import Reports from './components/Reports';
import Alerts from './components/Alerts';
import Login from './components/Login';
import Navigation from './components/Navigation';
import OfflineIndicator from './components/OfflineIndicator';
import { initDB } from './utils/db';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Initialize IndexedDB
    initDB();

    // Check authentication
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }

    // Online/offline listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="app">
        <Navigation user={user} onLogout={handleLogout} />
        <main className="container" style={{ marginTop: '4rem' }}>
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/attendance" element={<AttendanceMarking user={user} />} />
            <Route path="/students" element={<StudentList user={user} />} />
            <Route path="/learning" element={<LearningProgress user={user} />} />
            <Route path="/reports" element={<Reports user={user} />} />
            <Route path="/alerts" element={<Alerts user={user} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        {!isOnline && <OfflineIndicator />}
      </div>
    </Router>
  );
}

export default App;
