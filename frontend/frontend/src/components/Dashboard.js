import React, { useEffect, useState } from 'react';
import { fetchLatestVitals, fetchVitalsHistory } from '../api';
import VitalsCard from './VitalsCard';
import VitalsChart from './VitalsChart';
// import AlertBanner from './AlertBanner'; // <-- Removed

// Bring back getOverallStatus function
function getOverallStatus(vitals) {
  // This logic should match the backend or frontend threshold checks
  // For simplicity, let's assume thresholds similar to VitalsCard
  if (!vitals) return '';

  // Check for critical status in any vital sign
  if (
    (vitals.heartRate > 120 || vitals.heartRate < 50) ||
    (vitals.spo2 !== undefined && vitals.spo2 < 90) ||
    (vitals.temperature > 38.5 || vitals.temperature < 35)
  ) {
    return 'critical';
  }

  // Check for warning status in any vital sign if not critical
  if (
    (vitals.heartRate > 100 || vitals.heartRate < 60) ||
    (vitals.spo2 !== undefined && vitals.spo2 < 94) ||
    (vitals.temperature >= 37.6 && vitals.temperature <= 38.5) || (vitals.temperature >= 35 && vitals.temperature < 36)
  ) {
    return 'warning';
  }

  // Otherwise, status is safe
  if (vitals.heartRate !== undefined && vitals.spo2 !== undefined && vitals.temperature !== undefined) {
     return 'safe';
  }

  return ''; // Default or loading state
}

// Bring back state and useEffect hook
export default function Dashboard() {
  const [vitals, setVitals] = useState({});
  const [history, setHistory] = useState([]);
  const [lastUpdated, setLastUpdated] = useState('--');
  const [loading, setLoading] = useState(true);

  const exportToCSV = () => {
    if (!history || !history.length) return;
    const headers = ['Timestamp', 'Heart Rate', 'SpO2', 'Temperature'];
    const rows = history.map(d =>
      [
        new Date(d.timestamp).toLocaleString(),
        d.heartRate,
        d.spo2,
        d.temperature
      ].join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'vitals_history.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const latest = await fetchLatestVitals();
        const hist = await fetchVitalsHistory(20);
        setVitals(latest || {});
        setHistory(Array.isArray(hist) ? hist : []);
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (e) {
        setVitals({});
        setHistory([]);
      }
      setLoading(false);
    };
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const heartData = Array.isArray(history) ? history.map(d => ({ value: d.heartRate, timestamp: d.timestamp })) : [];
  const spo2Data = Array.isArray(history) ? history.map(d => ({ value: d.spo2, timestamp: d.timestamp })) : [];
  const tempData = Array.isArray(history) ? history.map(d => ({ value: d.temperature, timestamp: d.timestamp })) : [];

  if (loading) {
    return <div style={{textAlign: 'center', marginTop: '2rem'}}>Loading dashboard...</div>;
  }

  const overallStatus = getOverallStatus(vitals);

  return (
    <main className={`dashboard ${overallStatus}`}> {/* Apply overallStatus class here again */}
      <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
        <button onClick={exportToCSV} className="export-btn">Export CSV</button>
      </div>
      {/* <AlertBanner {...vitals} /> */} {/* <-- Removed */}
      <section className="vitals-cards">
        <VitalsCard label="Heart Rate" value={vitals.heartRate} unit="bpm" type="heart" />
        <VitalsCard label="SpO₂" value={vitals.spo2} unit="%" type="spo2" />
        <VitalsCard label="Temperature" value={vitals.temperature} unit="°C" type="temp" />
      </section>
      <div className="last-updated">Last updated at: {lastUpdated}</div>
      {overallStatus === 'warning' && (
        <div className="alert-banner warning">
          Please check your vitals - Warning! ({overallStatus})
        </div>
      )}
      {overallStatus === 'critical' && (
        <div className="alert-banner critical">
          Critical Health Alert! ({overallStatus})
        </div>
      )}
      <section className="charts-section">
        <VitalsChart data={heartData} label="Heart Rate" color="#e53e3e" unit="bpm" overallStatus={overallStatus} />
        <VitalsChart data={spo2Data} label="SpO₂" color="#3182ce" unit="%" overallStatus={overallStatus} />
        <VitalsChart data={tempData} label="Temperature" color="#ed8936" unit="°C" overallStatus={overallStatus} />
      </section>
    </main>
  );
}