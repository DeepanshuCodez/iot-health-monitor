import React, { useState, useEffect } from 'react';
import { getAlerts } from '../services/alertService';

const AlertBanner = () => {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const data = await getAlerts();
        setAlerts(data);
      } catch (error) {
        console.error('Error fetching alerts:', error);
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (alerts.length === 0) return null;

  return (
    <div className="alert-banner">
      {alerts.map(alert => (
        <div key={alert._id} className={`alert-item ${alert.type}`}>
          <span className="alert-message">{alert.message}</span>
        </div>
      ))}
    </div>
  );
};

export default AlertBanner;