import React from 'react';

const MetricCard = ({ label, value, icon, type }) => {
  return (
    <div className={`metric-card ${type} glass-card animate-fade-in`}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span className="metric-label">{label}</span>
        <span className="metric-value">{value}</span>
      </div>
      <div className="metric-icon-box">
        {icon}
      </div>
    </div>
  );
};

export default MetricCard;
