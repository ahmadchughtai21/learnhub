import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from '../components/Alert.jsx';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(0);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/courses/${id}`);
        if (!active) return;
        setCourse(data);
        setActiveLesson(0);
        setError('');
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCourse();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      setEnrollment(null);
      return undefined;
    }

    let active = true;

    api
      .get('/my-courses')
      .then(({ data }) => {
        if (!active) return;
        setEnrollment(data.find((item) => item.course && item.course._id === id) || null);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user, id, success]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    setEnrolling(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await api.post('/enroll', { courseId: id });
      setEnrollment(data);
      setSuccess('You are enrolled. Track your progress from the dashboard.');
      window.dispatchEvent(new Event('courses:changed'));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="panel text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!course) {
    return (
      <section className="page-section">
        <div className="container">
          <Alert type="danger" message={error || 'Course not found'} onClose={() => setError('')} />
          <Link className="btn btn-outline-primary" to="/courses">
            Back to courses
          </Link>
        </div>
      </section>
    );
  }

  const lessons = course.lessons || [];
  const currentLesson = lessons[activeLesson];
  const instructorName = course.instructor ? course.instructor.name : 'LearnHub Instructor';

  return (
    <section className="page-section">
      <div className="container">
        <nav className="breadcrumb-line" aria-label="Breadcrumb">
          <Link to="/courses">Courses</Link>
          <span>/</span>
          <span>{course.category}</span>
        </nav>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="panel">
              <span className="badge category-badge">{course.category}</span>
              <h1 className="detail-title">{course.title}</h1>
              <p className="detail-description">{course.description}</p>
              <div className="detail-meta">
                <span>Instructor: {instructorName}</span>
                <span>{lessons.length} lessons</span>
                <span>Updated {new Date(course.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="panel mt-4">
              <div className="panel-head">
                <div>
                  <h2 className="panel-title">Course content</h2>
                  <p className="panel-subtitle">{lessons.length} lessons in this course.</p>
                </div>
              </div>

              {lessons.length === 0 ? (
                <div className="empty-state">
                  <h3>Lessons coming soon</h3>
                  <p>The instructor has not published lessons for this course yet.</p>
                </div>
              ) : (
                <div className="row g-4">
                  <div className="col-md-5">
                    <div className="lesson-list">
                      {lessons.map((lesson, index) => (
                        <button
                          type="button"
                          key={lesson._id || `lesson-${index}`}
                          className={`lesson-item ${index === activeLesson ? 'lesson-item-active' : ''}`}
                          onClick={() => setActiveLesson(index)}
                        >
                          <span className="lesson-index">{String(index + 1).padStart(2, '0')}</span>
                          <span>{lesson.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-md-7">
                    <div className="lesson-content">
                      <h3>{currentLesson.title}</h3>
                      <p>{currentLesson.content}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="detail-sidebar">
              <Alert type="danger" message={error} onClose={() => setError('')} />
              <Alert type="success" message={success} onClose={() => setSuccess('')} />

              <div className="panel">
                <span className="stat-label">Course price</span>
                <p className="detail-price">
                  {Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}
                </p>

                {!user && (
                  <>
                    <button type="button" className="btn btn-primary w-100" onClick={handleEnroll}>
                      Log in to enroll
                    </button>
                    <p className="sidebar-note">
                      New to LearnHub? <Link to="/register">Create an account</Link>
                    </p>
                  </>
                )}

                {user && user.role !== 'student' && (
                  <>
                    <button type="button" className="btn btn-secondary w-100" disabled>
                      Student enrollment only
                    </button>
                    <p className="sidebar-note">You are signed in as {user.role}.</p>
                  </>
                )}

                {user && user.role === 'student' && (
                  <>
                    {enrollment ? (
                      <>
                        <button type="button" className="btn btn-success w-100" disabled>
                          Enrolled
                        </button>
                        <div className="sidebar-progress">
                          <div className="d-flex justify-content-between">
                            <span>Progress</span>
                            <strong>{enrollment.progress}%</strong>
                          </div>
                          <div className="progress-track">
                            <span style={{ width: `${enrollment.progress}%` }} />
                          </div>
                        </div>
                        <Link className="btn btn-outline-primary w-100" to="/dashboard">
                          Go to dashboard
                        </Link>
                      </>
                    ) : (
                      <button type="button" className="btn btn-primary w-100" onClick={handleEnroll} disabled={enrolling}>
                        {enrolling ? 'Enrolling...' : 'Enroll now'}
                      </button>
                    )}
                  </>
                )}

                <ul className="sidebar-list">
                  <li>{lessons.length} lessons</li>
                  <li>Lifetime access</li>
                  <li>Progress tracking</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
