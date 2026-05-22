import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Database, AlertTriangle, ArrowRight } from 'lucide-react';

const DBWarning = () => {
  const { dbStatus } = useAuth();

  if (dbStatus.connected) return null;

  return (
    <div className="db-warning-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <AlertTriangle size={18} style={{ color: '#fbbf24' }} />
        <span>
          <strong>Database Status:</strong> Local MongoDB service not detected on port 27017. Activated <strong>JSON File Database Fallback</strong> mode.
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>
          Everything works! Tasks are saved to <code>backend/config/mock_db.json</code>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'help' }} title="Start your MongoDB server locally, or edit backend/.env to supply a MONGO_URI from MongoDB Atlas. Once MongoDB starts, the app automatically transitions.">
          <span style={{ textDecoration: 'underline', fontSize: '0.8rem' }}>How to connect MongoDB</span>
          <ArrowRight size={12} />
        </div>
      </div>
    </div>
  );
};

export default DBWarning;
