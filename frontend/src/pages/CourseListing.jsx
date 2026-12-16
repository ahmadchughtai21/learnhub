import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';
import CourseCard from '../components/CourseCard.jsx';
import Alert from '../components/Alert.jsx';

export default function CourseListing() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCourses = useCallback(async () => {
    try {
      const { data } = await api.get('/courses');
      setCourses(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
    window.addEventListener('courses:changed', loadCourses);
    window.addEventListener('focus', loadCourses);

    return () => {
      window.removeEventListener('courses:changed', loadCourses);
      window.removeEventListener('focus', loadCourses);
    };
  }, [loadCourses]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((course) => course.category)))],
    [courses]
  );

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesCategory = category === 'All' || course.category === category;
      const matchesSearch =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        (course.instructor && course.instructor.name.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [courses, category, search]);

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="section-eyebrow">Catalog</p>
            <h1>Explore courses</h1>
            <p>Find the right course and start learning at your own pace.</p>
          </div>
          <span className="count-pill">{filteredCourses.length} courses</span>
        </div>

        <Alert type="danger" message={error} onClose={() => setError('')} />

        <div className="filter-bar">
          <input
            className="form-control search-field"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by course, category, or instructor"
            aria-label="Search courses"
          />
          <div className="chips">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={`chip ${category === item ? 'chip-active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="row g-4">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div className="col-md-6 col-lg-4" key={item}>
                <div className="course-card skeleton-card" />
              </div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="empty-state">
            <h3>No courses match your filters</h3>
            <p>Try a different search term or clear the category filter.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredCourses.map((course) => (
              <div className="col-md-6 col-lg-4" key={course._id}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
