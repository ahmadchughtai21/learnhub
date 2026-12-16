import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Alert from './components/Alert.jsx';
import Home from './pages/Home.jsx';
import CourseListing from './pages/CourseListing.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function NotFound() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="empty-state">
          <p className="section-eyebrow">404</p>
          <h2>This page does not exist</h2>
          <p>The link may be outdated or the course may have been removed.</p>
          <Link className="btn btn-primary" to="/">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const { notice, clearNotice } = useAuth();

  return (
    <div className="app-shell">
      <ScrollToTop />
      <Navbar />
      {notice && (
        <div className="container app-notice">
          <Alert type="warning" message={notice} onClose={clearNotice} />
        </div>
      )}
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<CourseListing />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link className="navbar-brand footer-brand" to="/">
                <span className="brand-mark">L</span>
                <span>LearnHub</span>
              </Link>
              <p>A focused learning platform for students, instructors, and administrators.</p>
            </div>
            <div className="footer-links">
              <Link to="/courses">Courses</Link>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <span>LearnHub</span>
            <span>{new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
