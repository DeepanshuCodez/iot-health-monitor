import React from 'react';

export default function AboutModal({ onClose }) {
  return (
    <div className="about-modal-backdrop">
      <div className="about-modal-content">
        <button className="about-modal-close" onClick={onClose}>&times;</button>
        <h2>Mini Project</h2>
        <h3>IoT-Based Health Monitoring System</h3>
        <p>
          This project monitors key health parameters like heart rate, SpO2, and temperature in real time using IoT technology. The data is displayed on a live dashboard and can help in remote health tracking.
        </p>

        <h4>Submitted by:</h4>
        <ul>
          <li>Deepanshu Singh</li>
          <li>Gaizal Sharma</li>
          <li>Chirag Srivastava</li>
        </ul>

        <p>Presented to: <strong>Steven Sir and Mushtaq Sir</strong></p>

      </div>
    </div>
  );
} 