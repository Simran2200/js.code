import React from 'react';

function OfflineIndicator() {
  return (
    <div className="offline-indicator">
      <strong>⚠️ Offline Mode</strong>
      <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
        Data will sync when connection is restored
      </p>
    </div>
  );
}

export default OfflineIndicator;
