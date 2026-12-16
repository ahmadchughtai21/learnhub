import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from './Alert.jsx';

const formatCurrency = (value) => `$${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [analyticsResponse, usersResponse, coursesResponse] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/courses'),
      ]);
      setAnalytics(analyticsResponse.data);
      setUsers(usersResponse.data);
      setCourses(coursesResponse.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteUser = async (account) => {
    if (!window.confirm(`Delete ${account.name}? Their courses and enrollments will also be removed.`)) return;

    setError('');
    setSuccess('');

    try {
      await api.delete(`/admin/users/${account._id}`);
      setSuccess(`${account.name} was deleted.`);
      await loadData();
      window.dispatchEvent(new Event('courses:changed'));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!window.confirm(`Delete "${course.title}"?`)) return;

    setError('');
    setSuccess('');

    try {
      await api.delete(`/courses/${course._id}`);
      setSuccess('Course deleted.');
      await loadData();
      window.dispatchEvent(new Event('courses:changed'));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="panel text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading</span>
        </div>
      </div>
    );
  }

  const totals = analytics ? analytics.totals : { users: 0, courses: 0, enrollments: 0, revenue: 0, averageProgress: 0 };
  const roles = analytics ? analytics.roles : { admin: 0, instructor: 0, student: 0 };
  const topCourses = analytics ? analytics.topCourses : [];

  return (
    <div className="d-flex flex-column gap-4">
      <Alert type="danger" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Users</span>
            <strong className="stat-value">{totals.users}</strong>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Courses</span>
            <strong className="stat-value">{totals.courses}</strong>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Enrollments</span>
            <strong className="stat-value">{totals.enrollments}</strong>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Enrollment value</span>
            <strong className="stat-value">{formatCurrency(totals.revenue)}</strong>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="panel h-100">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Roles</h2>
                <p className="panel-subtitle">Platform composition.</p>
              </div>
            </div>
            <div className="role-list">
              <div>
                <span>Admins</span>
                <strong>{roles.admin}</strong>
              </div>
              <div>
                <span>Instructors</span>
                <strong>{roles.instructor}</strong>
              </div>
              <div>
                <span>Students</span>
                <strong>{roles.student}</strong>
              </div>
              <div>
                <span>Average progress</span>
                <strong>{totals.averageProgress}%</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="panel h-100">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Top courses</h2>
                <p className="panel-subtitle">Ranked by enrollments.</p>
              </div>
            </div>
            {topCourses.length === 0 ? (
              <div className="empty-state">
                <h3>No enrollment data yet</h3>
                <p>Stats appear once students enroll in courses.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle data-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Category</th>
                      <th>Enrollments</th>
                      <th>Avg. progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCourses.map((course) => (
                      <tr key={course.courseId}>
                        <td>
                          <strong>{course.title}</strong>
                        </td>
                        <td>{course.category}</td>
                        <td>{course.enrollments}</td>
                        <td>{course.averageProgress}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Users</h2>
            <p className="panel-subtitle">Manage every account on LearnHub.</p>
          </div>
          <span className="badge category-badge">{users.length} total</span>
        </div>
        <div className="table-responsive">
          <table className="table align-middle data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => (
                <tr key={account._id}>
                  <td>
                    <strong>{account.name}</strong>
                  </td>
                  <td>{account.email}</td>
                  <td>
                    <span className={`role-pill role-${account.role}`}>{account.role}</span>
                  </td>
                  <td>{new Date(account.createdAt).toLocaleDateString()}</td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteUser(account)}
                      disabled={account._id === user.id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Courses</h2>
            <p className="panel-subtitle">Moderate the course catalog.</p>
          </div>
          <span className="badge category-badge">{courses.length} total</span>
        </div>
        {courses.length === 0 ? (
          <div className="empty-state">
            <h3>No courses published</h3>
            <p>Instructor courses will appear here.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Instructor</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Lessons</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course._id}>
                    <td>
                      <strong>{course.title}</strong>
                    </td>
                    <td>{course.instructor ? course.instructor.name : 'Unknown'}</td>
                    <td>{course.category}</td>
                    <td>{Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}</td>
                    <td>{course.lessons ? course.lessons.length : 0}</td>
                    <td className="text-end">
                      <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteCourse(course)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
