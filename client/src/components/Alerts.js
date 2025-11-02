import React, { useState, useEffect } from 'react';
import { getAlerts, resolveAlert, getStudents, getAttendance } from '../utils/db';

function Alerts({ user }) {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadAlerts();
    checkForNewAlerts();
  }, []);

  const loadAlerts = async () => {
    const allAlerts = await getAlerts({});
    setAlerts(allAlerts);
  };

  const checkForNewAlerts = async () => {
    const students = await getStudents({ schoolId: user.schoolId });
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    for (const student of students) {
      const attendance = await getAttendance({
        studentId: student.id,
        startDate: thirtyDaysAgo.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      });
      
      const absentCount = attendance.filter(a => a.status === 'absent').length;
      
      if (absentCount >= 3) {
        const existingAlert = alerts.find(
          a => a.studentId === student.id && a.type === 'attendance' && !a.resolved
        );
        
        if (!existingAlert) {
          const newAlert = {
            id: Date.now().toString() + student.id,
            type: 'attendance',
            severity: absentCount >= 5 ? 'high' : 'medium',
            studentId: student.id,
            studentName: student.name,
            message: `${student.name} has been absent for ${absentCount} days in the last 30 days`,
            createdAt: new Date().toISOString(),
            resolved: false
          };
          
          await addAlert(newAlert);
        }
      }
    }
    
    await loadAlerts();
  };

  const addAlert = async (alert) => {
    const { addAlert: addAlertToDB } = await import('../utils/db');
    await addAlertToDB(alert);
  };

  const handleResolve = async (alertId) => {
    await resolveAlert(alertId);
    await loadAlerts();
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'all') return true;
    if (filter === 'unresolved') return !alert.resolved;
    if (filter === 'resolved') return alert.resolved;
    return true;
  });

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'var(--danger)';
      case 'medium': return 'var(--warning)';
      case 'low': return 'var(--primary)';
      default: return 'var(--gray-600)';
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        Alerts & Notifications
      </h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('all')}
            className="btn"
            style={{
              backgroundColor: filter === 'all' ? 'var(--primary)' : 'var(--gray-100)',
              color: filter === 'all' ? 'white' : 'var(--gray-700)'
            }}
          >
            All ({alerts.length})
          </button>
          <button
            onClick={() => setFilter('unresolved')}
            className="btn"
            style={{
              backgroundColor: filter === 'unresolved' ? 'var(--primary)' : 'var(--gray-100)',
              color: filter === 'unresolved' ? 'white' : 'var(--gray-700)'
            }}
          >
            Unresolved ({alerts.filter(a => !a.resolved).length})
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className="btn"
            style={{
              backgroundColor: filter === 'resolved' ? 'var(--primary)' : 'var(--gray-100)',
              color: filter === 'resolved' ? 'white' : 'var(--gray-700)'
            }}
          >
            Resolved ({alerts.filter(a => a.resolved).length})
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map(alert => (
            <div
              key={alert.id}
              className="card"
              style={{
                borderLeft: `4px solid ${getSeverityColor(alert.severity)}`,
                opacity: alert.resolved ? 0.6 : 1
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: alert.severity === 'high' ? '#fee2e2' : '#fef3c7',
                      color: alert.severity === 'high' ? '#991b1b' : '#92400e'
                    }}
                  >
                    {alert.severity.toUpperCase()}
                  </span>
                  <span className="badge" style={{ backgroundColor: 'var(--gray-100)', color: 'var(--gray-700)' }}>
                    {alert.type}
                  </span>
                  {alert.resolved && (
                    <span className="badge badge-success">
                      ✓ Resolved
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>
                  {new Date(alert.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                {alert.studentName}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
                {alert.message}
              </p>

              {!alert.resolved && (
                <button
                  onClick={() => handleResolve(alert.id)}
                  className="btn btn-success"
                  style={{ fontSize: '0.875rem' }}
                >
                  Mark as Resolved
                </button>
              )}

              {alert.resolved && alert.resolvedAt && (
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)', marginTop: '0.5rem' }}>
                  Resolved on {new Date(alert.resolvedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-600)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✓</div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              No alerts found
            </h3>
            <p>All students are doing well!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Alerts;
