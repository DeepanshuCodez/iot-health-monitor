import React from 'react';
import './AboutButton.css';

export default function AboutButton({ onClick }) {
  return (
    <button className="about-button" onClick={onClick}>
      About
    </button>
  );
} 