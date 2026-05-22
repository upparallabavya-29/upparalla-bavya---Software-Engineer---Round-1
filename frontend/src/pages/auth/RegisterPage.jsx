import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    else if (form.name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters';
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Invalid email format';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    else if (!/\d/.test(form.password)) newErrors.password = 'Password must contain at least one number';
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
    try {
      await register(form);
      navigate('/tasks', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-orb auth-bg-orb-1"></div>
      <div className="auth-bg-orb auth-bg-orb-2"></div>

      <div className="auth-split-card">
        {/* Brand/Welcome Panel (Left for Register) */}
        <div className="auth-split-panel-brand">
          <h2 className="auth-split-brand-title">Welcome Back!</h2>
          <p className="auth-split-brand-text">
            To keep connected with us please login with your personal info
          </p>
          <Link to="/login" className="auth-btn-outline">
            SIGN IN
          </Link>
        </div>

        {/* Form Panel (Right for Register) */}
        <div className="auth-split-panel-form">
          <h1 className="auth-title">Create Account</h1>
          
          <div className="auth-social-icons">
            <button className="auth-social-btn">f</button>
            <button className="auth-social-btn">G+</button>
            <button className="auth-social-btn">in</button>
          </div>
          
          <div className="auth-divider">or use your email for registration:</div>

          {serverError && (
            <div className="alert alert-error" style={{ marginBottom: '16px', width: '100%', maxWidth: '320px' }}>
              ⚠ {serverError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-input-group">
              <span className="auth-input-icon">👤</span>
              <input
                id="name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className={`form-input ${errors.name ? 'input-error' : ''}`}
                placeholder="Name"
                autoFocus
                style={{ width: '100%' }}
              />
            </div>
            {errors.name && <span className="form-error" style={{ marginTop: '-10px' }}>⚠ {errors.name}</span>}

            <div className="auth-input-group">
              <span className="auth-input-icon">✉</span>
              <input
                id="reg-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={`form-input ${errors.email ? 'input-error' : ''}`}
                placeholder="Email"
                style={{ width: '100%' }}
              />
            </div>
            {errors.email && <span className="form-error" style={{ marginTop: '-10px' }}>⚠ {errors.email}</span>}

            <div className="auth-input-group">
              <span className="auth-input-icon">🔒</span>
              <div className="password-wrapper">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className={`form-input ${errors.password ? 'input-error' : ''}`}
                  placeholder="Password"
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

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'SIGNING UP...' : 'SIGN UP'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
