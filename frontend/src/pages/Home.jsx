import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import CourseCard from '../components/CourseCard.jsx';

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api
      .get('/courses')
      .then(({ data }) => {
        if (active) setCourses(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const featured = courses.slice(0, 3);
  const categories = new Set(courses.map((course) => course.category)).size;
  const instructors = new Set(
    courses.map((course) => (course.instructor ? course.instructor._id : null)).filter(Boolean)
  ).size;
  const spotlight = courses[0];

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <p className="hero-eyebrow">Learn without limits</p>
              <h1>Build skills that move your career forward.</h1>
              <p className="lead mt-4">
                LearnHub brings courses, structured lessons, and progress tracking into one focused
                workspace for students, instructors, and administrators.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link className="btn btn-primary btn-lg" to="/courses">
                  Browse courses
                </Link>
                <Link className="btn btn-ghost btn-lg" to="/register">
                  Start teaching
                </Link>
              </div>
              <div className="hero-stats">
                <div>
                  <strong>{courses.length}</strong>
                  <span>Courses</span>
                </div>
                <div>
                  <strong>{categories}</strong>
                  <span>Categories</span>
                </div>
                <div>
                  <strong>{instructors}</strong>
                  <span>Instructors</span>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="hero-panel">
                <div className="hero-panel-head">
                  <span className="pulse-dot" />
                  <span>{spotlight ? 'Featured course' : 'Live classroom'}</span>
                </div>
                <h2>{spotlight ? spotlight.title : 'A single home for your learning'}</h2>
                <p>
                  {spotlight
                    ? spotlight.description
                    : 'Publish lessons, enroll students, and track progress from one place.'}
                </p>
                <div className="hero-panel-row">
                  <span>Lessons</span>
                  <strong>{spotlight && spotlight.lessons ? spotlight.lessons.length : 0}</strong>
                </div>
                <div className="hero-panel-row">
                  <span>Instructor</span>
                  <strong>{spotlight && spotlight.instructor ? spotlight.instructor.name : 'LearnHub faculty'}</strong>
                </div>
                <div className="hero-panel-row">
                  <span>Category</span>
                  <strong>{spotlight ? spotlight.category : 'All disciplines'}</strong>
                </div>
                <Link className="btn btn-light w-100 mt-3" to={spotlight ? `/courses/${spotlight._id}` : '/courses'}>
                  {spotlight ? 'View this course' : 'Explore the catalog'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Catalog</p>
              <h2>Popular right now</h2>
            </div>
            <Link className="btn btn-outline-primary" to="/courses">
              All courses
            </Link>
          </div>
          {loading ? (
            <div className="row g-4">
              {[1, 2, 3].map((item) => (
                <div className="col-md-6 col-lg-4" key={item}>
                  <div className="course-card skeleton-card" />
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <h3>The catalog is just getting started</h3>
              <p>Instructors can publish the first course from their dashboard.</p>
              <Link className="btn btn-primary" to="/register">
                Become an instructor
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {featured.map((course) => (
                <div className="col-md-6 col-lg-4" key={course._id}>
                  <CourseCard course={course} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">One platform</p>
              <h2>Built for every role</h2>
            </div>
          </div>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="role-card">
                <span className="role-icon">01</span>
                <h3>Students</h3>
                <p>Enroll in courses, open every lesson, and follow your progress from a personal dashboard.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="role-card">
                <span className="role-icon">02</span>
                <h3>Instructors</h3>
                <p>Create courses, add lessons, update pricing, and manage your catalog without leaving the dashboard.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="role-card">
                <span className="role-icon">03</span>
                <h3>Administrators</h3>
                <p>Review platform analytics, moderate courses, and manage user accounts with full visibility.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Ready to start learning?</h2>
              <p>Create a free account and enroll in your first course today.</p>
            </div>
            <div className="d-flex flex-wrap gap-3">
              <Link className="btn btn-light btn-lg" to="/register">
                Create account
              </Link>
              <Link className="btn btn-ghost btn-lg" to="/courses">
                See courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
