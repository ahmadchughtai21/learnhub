import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';
import Alert from '../components/Alert.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);

    try {
      await login(form.email.trim(), form.password);
      const destination = location.state && location.state.from ? location.state.from : '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="container">
        <div className="auth-shell">
          <div className="auth-aside">
            <p className="hero-eyebrow">Welcome back</p>
            <h1>Continue where you left off.</h1>
            <p>Your courses, lessons, and progress are waiting in your dashboard.</p>
            <ul className="auth-points">
              <li>Pick up any lesson instantly</li>
              <li>Track progress across courses</li>
              <li>Manage your catalog as an instructor</li>
            </ul>
          </div>
          <div className="auth-card">
            <h2>Log in</h2>
            <p className="auth-subtitle">Use the email you registered with.</p>
            <Alert type="danger" message={error} onClose={() => setError('')} />
            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
              <div>
                <label className="form-label" htmlFor="login-email">
                  Email
                </label>
                <input
                  id="login-email"
                  className="form-control"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  className="form-control"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Your password"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
            <p className="auth-switch">
              No account yet? <Link to="/register">Create one</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
