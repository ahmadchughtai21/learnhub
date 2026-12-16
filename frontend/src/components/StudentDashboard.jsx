import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import Alert from './Alert.jsx';

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadEnrollments = async () => {
      try {
        const { data } = await api.get('/my-courses');
        if (active) setEnrollments(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadEnrollments();

    return () => {
      active = false;
    };
  }, []);

  const completed = enrollments.filter((enrollment) => enrollment.progress >= 100).length;
  const averageProgress = enrollments.length
    ? Math.round(enrollments.reduce((total, enrollment) => total + enrollment.progress, 0) / enrollments.length)
    : 0;

  if (loading) {
    return (
      <div className="panel text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading</span>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <Alert type="danger" message={error} onClose={() => setError('')} />

      <div className="row g-3">
        <div className="col-sm-4">
          <div className="stat-card">
            <span className="stat-label">Enrolled courses</span>
            <strong className="stat-value">{enrollments.length}</strong>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{completed}</strong>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card">
            <span className="stat-label">Average progress</span>
            <strong className="stat-value">{averageProgress}%</strong>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">My learning</h2>
            <p className="panel-subtitle">Pick up where you left off.</p>
          </div>
          <Link className="btn btn-outline-primary btn-sm" to="/courses">
            Find more courses
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="empty-state">
            <h3>No enrollments yet</h3>
            <p>Browse the catalog and enroll in your first course to start learning.</p>
            <Link className="btn btn-primary" to="/courses">
              Explore courses
            </Link>
          </div>
        ) : (
          <div className="enrollment-list">
            {enrollments.map((enrollment) => (
              <div className="enrollment-row" key={enrollment._id}>
                <div className="enrollment-info">
                  <span className="badge category-badge">
                    {enrollment.course ? enrollment.course.category : 'Course'}
                  </span>
                  <h3>
                    {enrollment.course ? (
                      <Link to={`/courses/${enrollment.course._id}`}>{enrollment.course.title}</Link>
                    ) : (
                      'Course removed'
                    )}
                  </h3>
                  <p>
                    {enrollment.course && enrollment.course.instructor
                      ? `Instructor: ${enrollment.course.instructor.name}`
                      : 'Instructor unavailable'}
                  </p>
                </div>
                <div className="enrollment-progress">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="progress-label">Progress</span>
                    <strong>{enrollment.progress}%</strong>
                  </div>
                  <div className="progress-track" role="progressbar" aria-valuenow={enrollment.progress} aria-valuemin="0" aria-valuemax="100">
                    <span style={{ width: `${enrollment.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
