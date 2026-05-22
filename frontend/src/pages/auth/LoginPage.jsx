import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Invalid email format';
    if (!form.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setServerError('');

    try {
      const user = await login(form);
      navigate(user.role === 'Admin' ? '/admin/analytics' : '/tasks', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-orb auth-bg-orb-1"></div>
      <div className="auth-bg-orb auth-bg-orb-2"></div>

      <div className="auth-split-card reverse">
        {/* Form Panel */}
        <div className="auth-split-panel-form">
          <h1 className="auth-title">Sign in to TM</h1>
          
          <div className="auth-social-icons">
            <button className="auth-social-btn">f</button>
            <button className="auth-social-btn">G+</button>
            <button className="auth-social-btn">in</button>
          </div>
          
          <div className="auth-divider">or use your email account:</div>

          {serverError && (
            <div className="alert alert-error" style={{ marginBottom: '16px', width: '100%', maxWidth: '320px' }}>
              ⚠ {serverError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-input-group">
              <span className="auth-input-icon">✉</span>
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={`form-input ${errors.email ? 'input-error' : ''}`}
                placeholder="Email"
                autoComplete="email"
                autoFocus
                style={{ width: '100%' }}
              />
            </div>
            {errors.email && <span className="form-error" style={{ marginTop: '-10px' }}>⚠ {errors.email}</span>}

            <div className="auth-input-group">
              <span className="auth-input-icon">🔒</span>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className={`form-input ${errors.password ? 'input-error' : ''}`}
                  placeholder="Password"
                  autoComplete="current-password"
                  style={{ width: '100%' }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>
            {errors.password && <span className="form-error" style={{ marginTop: '-10px' }}>⚠ {errors.password}</span>}

            <div style={{ textAlign: 'right', marginTop: '-8px' }}>
              <a href="#" style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Forgot your password?</a>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>
          
          <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(52,211,153,0.08)', borderRadius: '8px', fontSize: '11px', color: 'var(--color-text-muted)', textAlign: 'center' }}>
            <strong style={{ color: '#34d399' }}>Demo accounts:</strong><br />
            admin@taskmanager.com / Admin123<br />
            john@example.com / User1234
          </div>
        </div>

        {/* Brand/Welcome Panel */}
        <div className="auth-split-panel-brand">
          <h2 className="auth-split-brand-title">Hello, Friend!</h2>
          <p className="auth-split-brand-text">
            Enter your personal details and start your journey with us
          </p>
          <Link to="/register" className="auth-btn-outline">
            SIGN UP
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
