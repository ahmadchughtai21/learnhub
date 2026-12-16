import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';
import Alert from '../components/Alert.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
  });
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

    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      navigate('/dashboard', { replace: true });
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
            <p className="hero-eyebrow">Join LearnHub</p>
            <h1>Start learning or start teaching.</h1>
            <p>Create one account and unlock a dashboard tailored to your role.</p>
            <ul className="auth-points">
              <li>Students enroll and track progress</li>
              <li>Instructors publish courses and lessons</li>
              <li>Admins manage users and analytics</li>
            </ul>
            <p className="auth-note">The first account created on a new platform becomes the administrator.</p>
          </div>
          <div className="auth-card">
            <h2>Create account</h2>
            <p className="auth-subtitle">It takes less than a minute.</p>
            <Alert type="danger" message={error} onClose={() => setError('')} />
            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
              <div>
                <label className="form-label" htmlFor="register-name">
                  Full name
                </label>
                <input
                  id="register-name"
                  className="form-control"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Amina Yusuf"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="register-email">
                  Email
                </label>
                <input
                  id="register-email"
                  className="form-control"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
              </div>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="register-password">
                    Password
                  </label>
                  <input
                    id="register-password"
                    className="form-control"
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 6 characters"
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="register-confirm">
                    Confirm password
                  </label>
                  <input
                    id="register-confirm"
                    className="form-control"
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                  />
                </div>
              </div>
              <div>
                <label className="form-label" htmlFor="register-role">
                  I am joining as
                </label>
                <select
                  id="register-role"
                  className="form-select"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create account'}
              </button>
            </form>
            <p className="auth-switch">
              Already registered? <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
