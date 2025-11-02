import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/attendance', label: 'Attendance', icon: '✓' },
    { path: '/students', label: 'Students', icon: '👥' },
    { path: '/learning', label: 'Learning', icon: '📚' },
    { path: '/reports', label: 'Reports', icon: '📄' },
    { path: '/alerts', label: 'Alerts', icon: '🔔' }
  ];

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: 'white',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      zIndex: 1000
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)' }}>
            📚 Attendance Tracker
          </h2>
          
          <div style={{ display: 'flex', gap: '0.5rem' }} className="desktop-nav">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  textDecoration: 'none',
                  color: location.pathname === item.path ? 'var(--primary)' : 'var(--gray-600)',
                  backgroundColor: location.pathname === item.path ? 'var(--gray-100)' : 'transparent',
                  fontWeight: location.pathname === item.path ? '500' : '400',
                  fontSize: '0.875rem'
                }}
              >
                {item.icon} {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
            {user?.name}
          </span>
          <button
            onClick={onLogout}
            className="btn"
            style={{
              backgroundColor: 'var(--gray-100)',
              color: 'var(--gray-700)'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
}

export default Navigation;
