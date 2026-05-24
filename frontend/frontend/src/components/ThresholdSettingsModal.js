import React, { useState, useEffect } from 'react';

const defaultThresholds = {
  heart: { min: 60, max: 100, warnMin: 50, warnMax: 120 },
  spo2: { min: 94, warnMin: 90 },
  temp: { min: 36, max: 37.2, warnMin: 35, warnMax: 38 }
};

export default function ThresholdSettingsModal({ onClose }) {
  const [thresholds, setThresholds] = useState(() =>
    JSON.parse(localStorage.getItem('thresholds')) || defaultThresholds
  );

  const handleChange = (type, key, value) => {
    setThresholds(prev => ({
      ...prev,
      [type]: { ...prev[type], [key]: value }
    }));
  };

  const handleSave = () => {
    localStorage.setItem('thresholds', JSON.stringify(thresholds));
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Set Alert Thresholds</h3>
        <div>
          <strong>Heart Rate (bpm):</strong><br />
          Warning Min: <input type="number" value={thresholds.heart.warnMin} onChange={e => handleChange('heart', 'warnMin', +e.target.value)} />
          Min: <input type="number" value={thresholds.heart.min} onChange={e => handleChange('heart', 'min', +e.target.value)} />
          Max: <input type="number" value={thresholds.heart.max} onChange={e => handleChange('heart', 'max', +e.target.value)} />
          Warning Max: <input type="number" value={thresholds.heart.warnMax} onChange={e => handleChange('heart', 'warnMax', +e.target.value)} />
        </div>
        <div>
          <strong>SpO₂ (%):</strong><br />
          Warning Min: <input type="number" value={thresholds.spo2.warnMin} onChange={e => handleChange('spo2', 'warnMin', +e.target.value)} />
          Min: <input type="number" value={thresholds.spo2.min} onChange={e => handleChange('spo2', 'min', +e.target.value)} />
        </div>
        <div>
          <strong>Temperature (°C):</strong><br />
          Warning Min: <input type="number" value={thresholds.temp.warnMin} onChange={e => handleChange('temp', 'warnMin', +e.target.value)} />
          Min: <input type="number" value={thresholds.temp.min} onChange={e => handleChange('temp', 'min', +e.target.value)} />
          Max: <input type="number" value={thresholds.temp.max} onChange={e => handleChange('temp', 'max', +e.target.value)} />
          Warning Max: <input type="number" value={thresholds.temp.warnMax} onChange={e => handleChange('temp', 'warnMax', +e.target.value)} />
        </div>
        <button onClick={handleSave} className="export-btn" style={{ marginTop: 12 }}>Save</button>
        <button onClick={onClose} className="export-btn" style={{ marginLeft: 8, background: '#aaa' }}>Cancel</button>
      </div>
    </div>
  );
}