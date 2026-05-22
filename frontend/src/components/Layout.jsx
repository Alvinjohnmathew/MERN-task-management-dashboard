import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DBWarning from './DBWarning';
import { 
  LayoutDashboard, 
  Trello, 
  CheckSquare, 
  User, 
  LogOut, 
  Plus, 
  Database,
  Grid
} from 'lucide-react';

const Layout = ({ children, title, subtitle, onAddTaskClick }) => {
  const { user, logout, dbStatus } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/board', label: 'Kanban Board', icon: <Trello size={20} /> },
    { path: '/tasks', label: 'All Tasks', icon: <CheckSquare size={20} /> },
    { path: '/profile', label: 'My Profile', icon: <User size={20} /> }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', minHeight: '100vh' }}>
      {/* Resilient Database Warnings banner */}
      <DBWarning />
      
      <div className="app-container">
        {/* Left Sidebar Navigation */}
        <aside className="sidebar">
          <div className="brand-section">
            <div className="brand-logo">
              <Grid size={22} style={{ strokeWidth: 2.5 }} />
            </div>
            <span className="brand-name">MERNflow</span>
          </div>

          <nav className="nav-menu">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  className={`nav-item ${isActive ? 'active' : ''}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            {user && (
              <div className="user-profile-badge">
                <img 
                  src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.name}`} 
                  alt={user.name} 
                  className="user-avatar" 
                />
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-email">{user.email}</span>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right workspace area */}
        <div className="page-workspace">
          <header className="top-header">
            <div className="page-title-section">
              <h1 className="page-title">{title}</h1>
              <span className="page-subtitle">{subtitle}</span>
            </div>

            <div className="header-actions">
              {onAddTaskClick && (
                <button className="btn btn-primary" onClick={onAddTaskClick}>
                  <Plus size={18} />
                  <span>Create Task</span>
                </button>
              )}
              
              <button 
                onClick={handleLogout} 
                className="btn btn-secondary" 
                style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}
                title="Log Out"
              >
                <LogOut size={18} style={{ color: '#ef4444' }} />
              </button>
            </div>
          </header>

          <main style={{ flex: 1, position: 'relative' }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
