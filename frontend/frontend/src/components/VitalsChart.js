import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, LineElement, PointElement, LinearScale, CategoryScale, Legend, Tooltip, Filler } from 'chart.js';

Chart.register(LineElement, PointElement, LinearScale, CategoryScale, Legend, Tooltip, Filler);

export default function VitalsChart({ data, label, color, unit, overallStatus }) {
  const safeData = Array.isArray(data) ? data : [];
  if (!safeData.length) {
    return (
      <div className="chart-container" style={{ textAlign: 'center', color: '#888', padding: '2rem' }}>
        No data to display for {label}
      </div>
    );
  }
  const chartData = {
    labels: safeData.map(d => d.timestamp ? new Date(d.timestamp).toLocaleTimeString() : ''),
    datasets: [
      {
        label: label,
        data: safeData.map(d => d.value),
        borderColor: overallStatus === 'critical' ? '#f44336' : (overallStatus === 'warning' ? '#ff9800' : '#4caf50'),
        backgroundColor: overallStatus === 'critical' ? '#f44336' + '22' : (overallStatus === 'warning' ? '#ff9800' + '22' : '#4caf50' + '22'),
        tension: 0.3,
        pointRadius: 3,
        fill: true
      }
    ]
  };
  const options = {
    responsive: true,
    plugins: {
      legend: { display: true },
      tooltip: { callbacks: { label: ctx => `${ctx.parsed.y} ${unit}` } }
    },
    scales: {
      y: { beginAtZero: false }
    }
  };
  return (
    <div className="chart-container">
      <Line data={chartData} options={options} />
    </div>
  );
}