import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Grid, AlertTriangle } from 'lucide-react';

const Auth = () => {
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  // Avatar picker states
  const avatarSeeds = ['Oliver', 'Sophia', 'Lucas', 'Bella', 'Max', 'Mia', 'Jack', 'Zoe'];
  const [selectedAvatarSeed, setSelectedAvatarSeed] = useState('Oliver');

  const getAvatarUrl = (seed) => {
    return `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const res = await login(email, password);
      if (res.success) {
        navigate('/');
      } else {
        setError(res.message);
      }
    } else {
      if (!name.trim()) {
        setError('Please enter a username');
        return;
      }
      const avatarUrl = getAvatarUrl(selectedAvatarSeed);
      const res = await register(name.trim(), email, password, avatarUrl);
      if (res.success) {
        navigate('/');
      } else {
        setError(res.message);
      }
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-glow" />
      
      <div className="auth-card glass-card">
        <div className="auth-header">
          <div className="auth-logo">
            <Grid size={24} style={{ strokeWidth: 2.5 }} />
          </div>
          <h1 className="auth-title">MERNflow</h1>
          <p className="auth-subtitle">
            {isLogin ? 'Sign in to access your sprint workspace' : 'Create an account to join the agile dashboard'}
          </p>
        </div>

        {error && (
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              padding: '12px', 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              borderRadius: 'var(--border-radius-sm)', 
              color: '#ef4444', 
              fontSize: '0.85rem', 
              marginBottom: '20px' 
            }}
          >
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field" 
                  placeholder="John Doe" 
                  style={{ width: '100%', paddingLeft: '44px' }}
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field" 
                placeholder="john@example.com" 
                style={{ width: '100%', paddingLeft: '44px' }}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field" 
                placeholder="••••••••" 
                style={{ width: '100%', paddingLeft: '44px' }}
                required 
              />
            </div>
          </div>

          {/* Premium Avatar Selector for Registration */}
          {!isLogin && (
            <div className="form-group" style={{ marginTop: '4px' }}>
              <label className="form-label">Select Workspace Avatar</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '4px' }}>
                <img 
                  src={getAvatarUrl(selectedAvatarSeed)} 
                  alt="Avatar preview" 
                  className="user-avatar"
                  style={{ width: '54px', height: '54px', border: '2px solid var(--primary)', background: 'rgba(255,255,255,0.02)' }}
                />
                
                {/* Horizontal scrollbar for avatar seeds */}
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '4px 0', flex: 1 }}>
                  {avatarSeeds.map((seed) => {
                    const isSelected = selectedAvatarSeed === seed;
                    return (
                      <img 
                        key={seed}
                        src={getAvatarUrl(seed)}
                        alt={seed}
                        onClick={() => setSelectedAvatarSeed(seed)}
                        style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '50%', 
                          cursor: 'pointer',
                          border: isSelected ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                          background: 'rgba(255,255,255,0.01)',
                          transition: 'border 0.2s',
                          padding: '2px'
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '10px' }}
          >
            {isLogin ? 'Log In' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {isLogin ? (
            <span>
              Don't have an account?{' '}
              <button 
                onClick={() => { setIsLogin(false); setError(''); }} 
                style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
              >
                Register
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button 
                onClick={() => { setIsLogin(true); setError(''); }} 
                style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
              >
                Sign In
              </button>
            </span>
          )}
        </div>

      </div>
    </div>
  );
};

export default Auth;
