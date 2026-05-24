import React from 'react';

function getStatus(type, value) {
  if (type === 'heart') {
    if (value > 120 || value < 50) return 'critical';
    if (value > 100 || value < 60) return 'warning';
    return 'safe';
  }
  if (type === 'spo2') {
    if (value < 90) return 'critical';
    if (value < 94) return 'warning';
    return 'safe';
  }
  if (type === 'temp') {
    if (value > 38 || value < 35) return 'critical';
    if (value > 37.2 || value < 36) return 'warning';
    return 'safe';
  }
  return '';
}

export default function VitalsCard({ label, value, unit, type }) {
  const status = getStatus(type, value);

  // Determine icon based on type
  let icon = '';
  if (type === 'heart') icon = '❤️';
  else if (type === 'spo2') icon = '🫁'; // Using lungs as a symbol for SpO2
  else if (type === 'temp') icon = '🌡️';

  return (
    <div className={`vital-card ${status}`}>
      {(status === 'warning' || status === 'critical') && (
        <div className="warning-indicator">!</div>
      )}
      <div className="vital-icon">{icon}</div>
      <div className="vital-label">{label}</div>
      <div className="vital-value">{value !== undefined ? value : '--'}</div>
      <div className="vital-unit">{unit}</div>
    </div>
  );
}