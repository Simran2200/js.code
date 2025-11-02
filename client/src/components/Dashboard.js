import React, { useState, useEffect } from 'react';
import { getStudents, getAttendance, getAlerts } from '../utils/db';
import { syncWithServer } from '../utils/db';

function Dashboard({ user }) {
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    attendanceRate: 0,
    activeAlerts: 0
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const students = await getStudents({ schoolId: user.schoolId });
      const today = new Date().toISOString().split('T')[0];
      const todayAttendance = await getAttendance({ date: today });
      const alerts = await getAlerts({ resolved: false });

      const present = todayAttendance.filter(a => a.status === 'present').length;
      const absent = todayAttendance.filter(a => a.status === 'absent').length;
      const rate = students.length > 0 ? ((present / students.length) * 100).toFixed(1) : 0;

      setStats({
        totalStudents: students.length,
        presentToday: present,
        absentToday: absent,
        attendanceRate: rate,
        activeAlerts: alerts.length
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncMessage('');
    
    const result = await syncWithServer();
    setSyncMessage(result.message);
    
    setTimeout(() => {
      setIsSyncing(false);
      setSyncMessage('');
    }, 3000);
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Dashboard</h1>
        <button
          onClick={handleSync}
          className="btn btn-primary"
          disabled={isSyncing}
        >
          {isSyncing ? '🔄 Syncing...' : '🔄 Sync Data'}
        </button>
      </div>

      {syncMessage && (
        <div className="card" style={{
          backgroundColor: syncMessage.includes('success') ? '#d1fae5' : '#fef3c7',
          color: syncMessage.includes('success') ? '#065f46' : '#92400e'
        }}>
          {syncMessage}
        </div>
      )}

      <div className="grid grid-2">
        <div className="card" style={{ backgroundColor: '#dbeafe', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
            Total Students
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
            {stats.totalStudents}
          </div>
        </div>

        <div className="card" style={{ backgroundColor: '#d1fae5', borderLeft: '4px solid var(--success)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
            Present Today
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>
            {stats.presentToday}
          </div>
        </div>

        <div className="card" style={{ backgroundColor: '#fee2e2', borderLeft: '4px solid var(--danger)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
            Absent Today
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--danger)' }}>
            {stats.absentToday}
          </div>
        </div>

        <div className="card" style={{ backgroundColor: '#fef3c7', borderLeft: '4px solid var(--warning)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
            Attendance Rate
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning)' }}>
            {stats.attendanceRate}%
          </div>
        </div>
      </div>

      {stats.activeAlerts > 0 && (
        <div className="card" style={{
          marginTop: '2rem',
          backgroundColor: '#fef3c7',
          borderLeft: '4px solid var(--warning)'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            ⚠️ Active Alerts
          </h3>
          <p>You have {stats.activeAlerts} unresolved alert(s) that need attention.</p>
          <a href="/alerts" style={{ color: 'var(--primary)', textDecoration: 'underline', marginTop: '0.5rem', display: 'inline-block' }}>
            View Alerts →
          </a>
        </div>
      )}

      <div className="card" style={{ marginTop: '2rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Quick Actions
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <a href="/attendance" className="btn btn-primary" style={{ textAlign: 'center', textDecoration: 'none' }}>
            ✓ Mark Attendance
          </a>
          <a href="/students" className="btn" style={{ textAlign: 'center', textDecoration: 'none', backgroundColor: 'var(--gray-100)' }}>
            👥 Manage Students
          </a>
          <a href="/learning" className="btn" style={{ textAlign: 'center', textDecoration: 'none', backgroundColor: 'var(--gray-100)' }}>
            📚 Update Learning
          </a>
          <a href="/reports" className="btn" style={{ textAlign: 'center', textDecoration: 'none', backgroundColor: 'var(--gray-100)' }}>
            📄 Generate Reports
          </a>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
