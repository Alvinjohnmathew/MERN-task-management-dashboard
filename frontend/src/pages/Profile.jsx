import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { User, Mail, Database, LogOut, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, token, dbStatus, logout, apiUrl } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    userTasks: 0,
    userAssigned: 0,
    databaseName: 'Offline'
  });

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const res = await fetch(`${apiUrl}/tasks`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success && user) {
          const created = data.tasks.filter(t => t.creator?._id === user._id || t.creator === user._id).length;
          const assigned = data.tasks.filter(t => t.assignee?._id === user._id || t.assignee === user._id).length;
          setStats({
            userTasks: created,
            userAssigned: assigned,
            databaseName: dbStatus.mode
          });
        }
      } catch (err) {
        console.error('Failed to compile profile metrics:', err);
      }
    };

    fetchUserStats();
  }, [token, user, dbStatus]);

  if (!user) return null;

  return (
    <Layout title="My Workspace Profile" subtitle="Account details and database telemetry diagnostics">
      <div style={{ padding: '30px 40px', maxWidth: '800px' }} className="animate-fade-in">
        
        <div className="glass-card" style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Header section with avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <img 
              src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.name}`} 
              alt={user.name} 
              style={{ width: '90px', height: '90px', borderRadius: '50%', border: '3px solid var(--primary)', background: 'rgba(255,255,255,0.02)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{user.name}</h2>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={14} />
                <span>{user.email}</span>
              </span>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)' }} />

          {/* Statistics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            
            <div className="glass-card" style={{ padding: '20px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.02)', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tasks Created</span>
              <h3 style={{ fontSize: '1.8rem', fontFamily: 'var(--font-display)', fontWeight: 700, marginTop: '8px', color: 'var(--primary)' }}>{stats.userTasks}</h3>
            </div>

            <div className="glass-card" style={{ padding: '20px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.02)', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tasks Assigned To Me</span>
              <h3 style={{ fontSize: '1.8rem', fontFamily: 'var(--font-display)', fontWeight: 700, marginTop: '8px', color: 'var(--secondary)' }}>{stats.userAssigned}</h3>
            </div>

          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)' }} />

          {/* Database connections status */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={16} style={{ color: 'var(--primary)' }} />
              <span>Database Telemetry System</span>
            </h3>

            <div 
              style={{ 
                padding: '16px 20px', 
                borderRadius: 'var(--border-radius-sm)', 
                background: 'rgba(8,12,20,0.3)', 
                border: '1px solid rgba(255,255,255,0.04)',
                display: 'flex',
                alignItems: 'center',
                justify: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Active Storage Mode</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{stats.databaseName}</span>
              </div>

              <div 
                style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  padding: '6px 12px', 
                  borderRadius: '20px', 
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  background: dbStatus.connected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  color: dbStatus.connected ? 'var(--priority-low)' : 'var(--priority-medium)',
                  border: dbStatus.connected ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)'
                }}
              >
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: dbStatus.connected ? 'var(--priority-low)' : 'var(--priority-medium)' }} />
                <span>{dbStatus.connected ? 'Operational' : 'Fallback Active'}</span>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)' }} />

          {/* Action Row */}
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button onClick={handleLogout} className="btn btn-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <LogOut size={16} />
              <span>Log Out Account</span>
            </button>
          </div>

        </div>

      </div>
    </Layout>
  );
};

export default Profile;
