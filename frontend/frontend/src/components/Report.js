import React, { useEffect, useState } from 'react';
import { fetchAnalysis } from '../api';
import './Report.css';

export default function Report() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAnalysis(100);
      setAnalysis(data);
    } catch (err) {
      setError('Failed to load analysis. Please try again.');
      console.error('Error loading analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'low': return '#48bb78';
      case 'moderate': return '#ed8936';
      case 'high': return '#f56565';
      default: return '#718096';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent': return '#48bb78';
      case 'good': return '#38a169';
      case 'fair': return '#ed8936';
      case 'poor': return '#f56565';
      default: return '#718096';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing': return '📈';
      case 'decreasing': return '📉';
      case 'stable': return '➡️';
      default: return '❓';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="report-container">
        <div className="loading-message">Analyzing your health data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="report-container">
        <div className="error-message">{error}</div>
        <button onClick={loadAnalysis} className="retry-btn">Retry</button>
      </div>
    );
  }

  if (!analysis || analysis.error) {
    return (
      <div className="report-container">
        <div className="no-data-message">
          {analysis?.message || 'No analysis data available. Please collect some vital data first.'}
        </div>
      </div>
    );
  }

  const { summary, statistics, trends, concerns, recommendations } = analysis;

  // Debug: Log recommendations to see structure
  console.log('Recommendations data:', recommendations);

  return (
    <div className="report-container">
      <div className="report-header">
        <h1>Health Analysis Report</h1>
        <button onClick={loadAnalysis} className="refresh-btn">🔄 Refresh Analysis</button>
      </div>

      {/* Summary Section */}
      <section className="report-section summary-section">
        <h2>Summary</h2>
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-label">Health Score</div>
            <div 
              className="summary-value health-score"
              style={{ color: getStatusColor(summary.overallStatus) }}
            >
              {summary.healthScore}/100
            </div>
            <div className="summary-status" style={{ color: getStatusColor(summary.overallStatus) }}>
              {summary.overallStatus.toUpperCase()}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Risk Level</div>
            <div 
              className="summary-value"
              style={{ color: getRiskColor(summary.riskLevel) }}
            >
              {summary.riskLevel.toUpperCase()}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Total Records</div>
            <div className="summary-value">{summary.totalRecords}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Analysis Period</div>
            <div className="summary-value small">
              {formatDate(summary.analysisPeriod?.start)}<br />
              to<br />
              {formatDate(summary.analysisPeriod?.end)}
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="report-section">
        <h2>Statistical Analysis</h2>
        <div className="stats-grid">
          {statistics.heartRate && (
            <div className="stat-card">
              <h3>Heart Rate</h3>
              <div className="stat-details">
                <div className="stat-row">
                  <span>Average:</span>
                  <strong>{statistics.heartRate.mean.toFixed(1)} bpm</strong>
                </div>
                <div className="stat-row">
                  <span>Median:</span>
                  <strong>{statistics.heartRate.median.toFixed(1)} bpm</strong>
                </div>
                <div className="stat-row">
                  <span>Range:</span>
                  <strong>{statistics.heartRate.min.toFixed(1)} - {statistics.heartRate.max.toFixed(1)} bpm</strong>
                </div>
                <div className="stat-row">
                  <span>Std Dev:</span>
                  <strong>{statistics.heartRate.stdDev.toFixed(1)}</strong>
                </div>
                <div className="stat-row trend-row">
                  <span>Trend:</span>
                  <strong>
                    {getTrendIcon(trends.heartRate)} {trends.heartRate}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {statistics.spo2 && (
            <div className="stat-card">
              <h3>SpO₂ (Oxygen Saturation)</h3>
              <div className="stat-details">
                <div className="stat-row">
                  <span>Average:</span>
                  <strong>{statistics.spo2.mean.toFixed(1)}%</strong>
                </div>
                <div className="stat-row">
                  <span>Median:</span>
                  <strong>{statistics.spo2.median.toFixed(1)}%</strong>
                </div>
                <div className="stat-row">
                  <span>Range:</span>
                  <strong>{statistics.spo2.min.toFixed(1)} - {statistics.spo2.max.toFixed(1)}%</strong>
                </div>
                <div className="stat-row">
                  <span>Std Dev:</span>
                  <strong>{statistics.spo2.stdDev.toFixed(1)}</strong>
                </div>
                <div className="stat-row trend-row">
                  <span>Trend:</span>
                  <strong>
                    {getTrendIcon(trends.spo2)} {trends.spo2}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {statistics.temperature && (
            <div className="stat-card">
              <h3>Temperature</h3>
              <div className="stat-details">
                <div className="stat-row">
                  <span>Average:</span>
                  <strong>{statistics.temperature.mean.toFixed(1)}°C</strong>
                </div>
                <div className="stat-row">
                  <span>Median:</span>
                  <strong>{statistics.temperature.median.toFixed(1)}°C</strong>
                </div>
                <div className="stat-row">
                  <span>Range:</span>
                  <strong>{statistics.temperature.min.toFixed(1)} - {statistics.temperature.max.toFixed(1)}°C</strong>
                </div>
                <div className="stat-row">
                  <span>Std Dev:</span>
                  <strong>{statistics.temperature.stdDev.toFixed(1)}</strong>
                </div>
                <div className="stat-row trend-row">
                  <span>Trend:</span>
                  <strong>
                    {getTrendIcon(trends.temperature)} {trends.temperature}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Concerns Section */}
      {concerns && concerns.length > 0 && (
        <section className="report-section concerns-section">
          <h2>Health Concerns</h2>
          <div className="concerns-list">
            {concerns.map((concern, index) => (
              <div 
                key={index} 
                className={`concern-item concern-${concern.severity}`}
              >
                <div className="concern-header">
                  <span className="concern-type">{concern.type.toUpperCase()}</span>
                  <span className={`concern-severity severity-${concern.severity}`}>
                    {concern.severity.toUpperCase()}
                  </span>
                </div>
                <div className="concern-message">{concern.message}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendations Section */}
      {recommendations && recommendations.length > 0 && (
        <section className="report-section recommendations-section">
          <h2>Personalized Recommendations</h2>
          <div className="recommendations-list">
            {recommendations.map((rec, index) => {
              // Handle both old format (string) and new format (object)
              const isStringRec = typeof rec === 'string';
              const recObj = isStringRec ? { message: rec, actions: [] } : rec;
              
              return (
                <div 
                  key={index} 
                  className={`recommendation-card recommendation-${recObj.priority || 'low'}`}
                >
                  <div className="recommendation-header">
                    <h3 className="recommendation-title">
                      {recObj.title || `Recommendation ${index + 1}`}
                    </h3>
                    <span className={`recommendation-priority priority-${recObj.priority || 'low'}`}>
                      {recObj.priority ? recObj.priority.toUpperCase() : 'INFO'}
                    </span>
                  </div>
                  {recObj.message && (
                    <p className="recommendation-message">{recObj.message}</p>
                  )}
                  {recObj.actions && Array.isArray(recObj.actions) && recObj.actions.length > 0 ? (
                    <div className="recommendation-actions">
                      <h4>Recommended Actions:</h4>
                      <ul>
                        {recObj.actions.map((action, actionIndex) => (
                          <li key={actionIndex}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="recommendation-actions">
                      <h4>Recommended Actions:</h4>
                      <ul>
                        <li>Monitor your vital signs regularly</li>
                        <li>Consult with a healthcare provider for personalized advice</li>
                        <li>Maintain a healthy lifestyle with regular exercise and balanced diet</li>
                        <li>Get adequate sleep (7-9 hours per night)</li>
                        <li>Stay hydrated throughout the day</li>
                      </ul>
                    </div>
                  )}
                  {recObj.category && (
                    <div className="recommendation-category">
                      Category: <span>{recObj.category}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {(!concerns || concerns.length === 0) && (!recommendations || recommendations.length === 0) && (
        <section className="report-section">
          <div className="all-good-message">
            ✅ Your vital signs are within normal ranges. Keep up the good health!
          </div>
        </section>
      )}

      <div className="report-footer">
        <p>Report generated at: {formatDate(analysis.generatedAt)}</p>
        <p className="disclaimer">
          <strong>Disclaimer:</strong> This analysis is for informational purposes only and should not replace professional medical advice. 
          Please consult with a healthcare provider for medical concerns.
        </p>
      </div>
    </div>
  );
}

