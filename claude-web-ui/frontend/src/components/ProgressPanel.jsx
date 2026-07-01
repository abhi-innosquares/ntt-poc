import React, { useState, useEffect } from 'react';
import './ProgressPanel.css';

function ProgressPanel({ session }) {
  const [elapsedTime, setElapsedTime] = useState(0);

  // Update elapsed time every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (session && session.startTime) {
        const elapsed = Date.now() - session.startTime;
        setElapsedTime(elapsed);
      }
    }, 100); // Update 10 times per second for smooth display

    return () => clearInterval(interval);
  }, [session]);

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  return (
    <div className="progress-panel">
      <div className="progress-header">
        <div className="progress-title">
          <span className="spinner-icon">⚙️</span>
          Processing Query
        </div>
        <span className="elapsed-time">
          {formatTime(elapsedTime)}
        </span>
      </div>

      <div className="progress-status">
        <div className="status-item">
          <div className="status-label">Status:</div>
          <div className={`status-value ${session.status}`}>
            {session.status === 'running' ? '\u{1F504} Running' : '\u{2713} ' + session.status}
          </div>
        </div>
      </div>

      <div className="progress-info">
        <div className="info-item">
          <div className="info-label">Current Step:</div>
          <div className="info-value">{session.progress || 'Initializing...'}</div>
        </div>
      </div>

      <div className="execution-stats">
        <div className="stat">
          <div className="stat-label">Output Lines</div>
          <div className="stat-value">{session.output?.length || 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Execution Time</div>
          <div className="stat-value">{formatTime(elapsedTime)}</div>
        </div>
      </div>
    </div>
  );
}

export default ProgressPanel;

