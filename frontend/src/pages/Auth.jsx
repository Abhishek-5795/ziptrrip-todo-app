import React, { useState } from 'react';
import { login, register } from '../api/auth';

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && !form.name.trim()) {
      setError('Please tell us your name');
      return;
    }
    if (!form.email.trim()) {
      setError('Email is required');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email.trim(), form.password);
      } else {
        await register(form.name.trim(), form.email.trim(), form.password);
      }
      window.location.href = '/';
    } catch (err) {
      const apiMsg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message;
      setError(apiMsg || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="auth-brand-top">
          <span className="auth-brand-mark">Z</span>
          Ziptrrip
        </div>

        <div className="auth-brand-mid">
          <h1>Your day, organized without the noise.</h1>
          <p>Track what matters, tag what's urgent, and clear your list with focus — not friction.</p>

          <div className="auth-mock-card">
            <div className="auth-mock-check">✓</div>
            <div>
              <div className="line">Ship the client proposal</div>
              <div className="sub">Due today · High priority</div>
            </div>
          </div>
        </div>

        <div className="auth-brand-bottom">Built with Node.js, TypeScript &amp; MongoDB</div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-subtitle">
            {mode === 'login' ? 'Sign in to pick up where you left off.' : 'Takes less than a minute, promise.'}
          </p>

          <div className="auth-toggle">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
              Sign in
            </button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
              Create account
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <label>Name</label>
                <input value={form.name} onChange={set('name')} placeholder="abhishek Chaudhary" autoComplete="name" />
              </>
            )}
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
            <label>Password</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="At least 6 characters" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />

            <button className="btn btn-primary btn-block" type="submit" disabled={loading} style={{ marginTop: '4px' }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
