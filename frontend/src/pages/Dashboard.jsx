import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import MetricCard from '../components/MetricCard';
import { StatusDonutChart, PriorityBarChart } from '../components/SVGCharts';
import TaskModal from '../components/TaskModal';
import { 
  CheckCircle, 
  Hourglass, 
  AlertCircle, 
  ListTodo,
  Calendar,
  Clock,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const { token, apiUrl } = useAuth();
  
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    in_progress: 0,
    in_review: 0,
    done: 0,
    overdue: 0,
    priorityDistribution: { low: 0, medium: 0, high: 0, urgent: 0 },
    activityTimeline: [],
    recentActivity: []
  });

  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Fetch Dashboard Stats & Upcoming deadlines
  const fetchDashboardData = async () => {
    try {
      // 1. Fetch metrics
      const statsRes = await fetch(`${apiUrl}/tasks/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      // 2. Fetch upcoming deadlines (filtering in-progress/todo tasks by soonest due dates)
      const tasksRes = await fetch(`${apiUrl}/tasks?sort=dueDateAsc`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const tasksData = await tasksRes.json();
      if (tasksData.success) {
        // Filter incomplete tasks with active due dates
        const upcoming = tasksData.tasks
          .filter(t => t.status !== 'done' && t.dueDate)
          .slice(0, 5);
        setUpcomingDeadlines(upcoming);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  // Handle task modal save
  const handleSaveTask = async (taskPayload) => {
    try {
      const url = selectedTask ? `${apiUrl}/tasks/${selectedTask._id}` : `${apiUrl}/tasks`;
      const method = selectedTask ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(taskPayload)
      });
      
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setSelectedTask(null);
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error saving task:', err);
    }
  };

  // Handle task deletion
  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    try {
      const res = await fetch(`${apiUrl}/tasks/${selectedTask._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setSelectedTask(null);
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const handleOpenTask = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Format dates for display
  const formatDeadlineDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const diff = date - today;
    const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    let daysText = '';
    let isUrgent = false;

    if (daysLeft === 0) {
      daysText = 'Due today';
      isUrgent = true;
    } else if (daysLeft < 0) {
      daysText = `${Math.abs(daysLeft)} days overdue`;
      isUrgent = true;
    } else if (daysLeft === 1) {
      daysText = '1 day left';
      isUrgent = true;
    } else {
      daysText = `${daysLeft} days left`;
    }

    return (
      <span style={{ color: isUrgent ? '#ef4444' : 'var(--text-muted)' }}>
        {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ({daysText})
      </span>
    );
  };

  return (
    <Layout 
      title="Dashboard Overview" 
      subtitle="Track your progress and sprint metrics"
      onAddTaskClick={() => {
        setSelectedTask(null);
        setIsModalOpen(true);
      }}
    >
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)' }}>
          Loading dashboard insights...
        </div>
      ) : (
        <div className="dashboard-grid animate-fade-in">
          
          {/* Top KPI Cards Row */}
          <div className="metrics-row">
            <MetricCard 
              label="Total Tasks" 
              value={stats.total} 
              icon={<ListTodo size={24} />} 
              type="total"
            />
            <MetricCard 
              label="In Progress" 
              value={stats.in_progress} 
              icon={<Hourglass size={24} />} 
              type="inprogress"
            />
            <MetricCard 
              label="Completed" 
              value={stats.done} 
              icon={<CheckCircle size={24} />} 
              type="done"
            />
            <MetricCard 
              label="Overdue Tasks" 
              value={stats.overdue} 
              icon={<AlertCircle size={24} />} 
              type="overdue"
            />
          </div>

          {/* SVG Charts Area */}
          <div className="charts-row">
            <StatusDonutChart stats={stats} />
            <PriorityBarChart priorityDistribution={stats.priorityDistribution} />
          </div>

          {/* Bottom Feeds Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
            
            {/* Recent activity timeline */}
            <div className="chart-card glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="chart-header">
                <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={18} style={{ color: 'var(--primary)' }} />
                  <span>Activity Stream</span>
                </h3>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1, maxHeight: '280px', overflowY: 'auto' }}>
                {stats.recentActivity.map((activity, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <img 
                      src={activity.user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${activity.user?.name || 'User'}`} 
                      alt="User" 
                      className="user-avatar"
                      style={{ width: '28px', height: '28px', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '0.85rem' }}>
                        <strong>{activity.user?.name || 'Developer'}</strong> {activity.action} on{' '}
                        <span 
                          style={{ cursor: 'pointer', textDecoration: 'underline', color: 'var(--accent-purple)' }}
                          onClick={() => {
                            // Quick fetch task and open
                            fetch(`${apiUrl}/tasks/${activity.taskId}`, {
                              headers: { 'Authorization': `Bearer ${token}` }
                            })
                            .then(res => res.json())
                            .then(data => {
                              if (data.success) handleOpenTask(data.task);
                            });
                          }}
                        >
                          {activity.taskTitle}
                        </span>
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(activity.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {new Date(activity.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
                {stats.recentActivity.length === 0 && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto' }}>No activities logged yet</span>
                )}
              </div>
            </div>

            {/* Upcoming Deadlines list */}
            <div className="chart-card glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="chart-header">
                <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={18} style={{ color: 'var(--secondary)' }} />
                  <span>Upcoming Deadlines</span>
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, maxHeight: '280px', overflowY: 'auto' }}>
                {upcomingDeadlines.map((task) => (
                  <div 
                    key={task._id} 
                    className="glass-card"
                    style={{ 
                      padding: '12px 16px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justify: 'space-between', 
                      cursor: 'pointer',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid rgba(255,255,255,0.03)'
                    }}
                    onClick={() => handleOpenTask(task)}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{task.title}</span>
                      <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem' }}>
                        <span style={{ color: `var(--status-${task.status.replace('_', '')})`, textTransform: 'capitalize' }}>
                          {task.status.replace('_', ' ')}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>•</span>
                        {formatDeadlineDate(task.dueDate)}
                      </div>
                    </div>
                    <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />
                  </div>
                ))}
                {upcomingDeadlines.length === 0 && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto' }}>No pending deadlines</span>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Task Modal trigger */}
      {isModalOpen && (
        <TaskModal 
          task={selectedTask}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}
    </Layout>
  );
};

export default Dashboard;
