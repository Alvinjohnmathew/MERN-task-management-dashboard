import React from 'react';

// Status Donut Chart utilizing standard SVG attributes
export const StatusDonutChart = ({ stats }) => {
  const { todo = 0, in_progress = 0, in_review = 0, done = 0, total = 0 } = stats;

  const data = [
    { label: 'To Do', value: todo, color: '#94a3b8' },
    { label: 'In Progress', value: in_progress, color: '#3b82f6' },
    { label: 'In Review', value: in_review, color: '#a855f7' },
    { label: 'Completed', value: done, color: '#10b981' }
  ];

  // SVG Calculations
  const radius = 70;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  
  // Calculate completion percentage
  const completionPercentage = total > 0 ? Math.round((done / total) * 100) : 0;

  // Compute accumulated offsets for stacked donut charts
  let accumulatedPercent = 0;
  const chartSegments = data.map((item) => {
    const percent = total > 0 ? (item.value / total) * 100 : 0;
    const strokeDashoffset = circumference - (circumference * percent) / 100;
    const strokeRotation = (accumulatedPercent * 360) / 100;
    accumulatedPercent += percent;

    return {
      ...item,
      percent,
      strokeDashoffset,
      strokeRotation
    };
  });

  return (
    <div className="chart-card glass-card">
      <div className="chart-header">
        <h3 className="chart-title">Task Distribution</h3>
      </div>
      <div className="chart-container" style={{ gap: '30px' }}>
        {total === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No task data available yet</div>
        ) : (
          <>
            <div style={{ position: 'relative', width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="180" height="180" viewBox="0 0 180 180" className="svg-donut">
                {/* Background Ring */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="transparent"
                  stroke="rgba(255, 255, 255, 0.03)"
                  strokeWidth={strokeWidth}
                />
                
                {/* Animated Data Segments */}
                {chartSegments.map((seg, idx) => {
                  if (seg.percent === 0) return null;
                  return (
                    <circle
                      key={idx}
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={seg.strokeDashoffset}
                      strokeLinecap="round"
                      style={{
                        transformOrigin: '90px 90px',
                        transform: `rotate(${seg.strokeRotation}deg)`,
                        transition: 'stroke-dashoffset 0.8s ease-in-out',
                      }}
                    />
                  );
                })}
              </svg>

              <div className="donut-label-center">
                <span className="donut-label-val">{completionPercentage}%</span>
                <span className="donut-label-txt">Done</span>
              </div>
            </div>

            {/* Legend checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
              {chartSegments.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    {item.value} <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>({Math.round(item.percent)}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Priority Bar Chart using CSS grid and height scaling
export const PriorityBarChart = ({ priorityDistribution = {} }) => {
  const { low = 0, medium = 0, high = 0, urgent = 0 } = priorityDistribution;
  const data = [
    { label: 'Low', value: low, color: 'var(--priority-low)' },
    { label: 'Medium', value: medium, color: 'var(--priority-medium)' },
    { label: 'High', value: high, color: 'var(--priority-high)' },
    { label: 'Urgent', value: urgent, color: 'var(--priority-urgent)' }
  ];

  const maxVal = Math.max(...data.map(d => d.value), 1);
  const totalTasks = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="chart-card glass-card">
      <div className="chart-header">
        <h3 className="chart-title">Tasks by Priority</h3>
      </div>
      <div className="chart-container" style={{ padding: '0 10px' }}>
        {totalTasks === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No priority data available yet</div>
        ) : (
          <div className="bar-chart-wrapper">
            {data.map((bar, idx) => {
              const heightPercent = (bar.value / maxVal) * 100;
              return (
                <div key={idx} className="bar-column">
                  <div 
                    className="bar-element" 
                    style={{ 
                      height: `${Math.max(heightPercent, 5)}%`, 
                      backgroundColor: bar.color 
                    }}
                  >
                    <div className="bar-tooltip">{bar.value} Tasks</div>
                  </div>
                  <span className="bar-label">{bar.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
