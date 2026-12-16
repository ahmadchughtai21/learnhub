import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from './Alert.jsx';

const emptyForm = { title: '', description: '', category: '', price: '' };
const emptyLesson = { title: '', content: '' };

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [lessons, setLessons] = useState([emptyLesson]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCourses = useCallback(async () => {
    try {
      const { data } = await api.get('/courses');
      setCourses(data.filter((course) => course.instructor && course.instructor._id === user.id));
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const resetForm = () => {
    setForm(emptyForm);
    setLessons([emptyLesson]);
    setEditingId(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleLessonChange = (index, field, value) => {
    setLessons((current) =>
      current.map((lesson, position) => (position === index ? { ...lesson, [field]: value } : lesson))
    );
  };

  const addLessonRow = () => setLessons((current) => [...current, emptyLesson]);

  const removeLessonRow = (index) => {
    setLessons((current) =>
      current.length === 1 ? [emptyLesson] : current.filter((lesson, position) => position !== index)
    );
  };

  const startEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      price: String(course.price),
    });
    setLessons(
      course.lessons && course.lessons.length
        ? course.lessons.map((lesson) => ({ title: lesson.title, content: lesson.content }))
        : [emptyLesson]
    );
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      price: Number(form.price || 0),
      lessons: lessons.filter((lesson) => lesson.title.trim() && lesson.content.trim()),
    };

    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, payload);
        setSuccess('Course updated successfully.');
      } else {
        await api.post('/courses', payload);
        setSuccess('Course created successfully.');
      }
      resetForm();
      await loadCourses();
      window.dispatchEvent(new Event('courses:changed'));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? Its enrollments will also be removed.`)) return;

    setError('');
    setSuccess('');

    try {
      await api.delete(`/courses/${course._id}`);
      if (editingId === course._id) resetForm();
      setSuccess('Course deleted successfully.');
      await loadCourses();
      window.dispatchEvent(new Event('courses:changed'));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const totalLessons = courses.reduce((total, course) => total + (course.lessons ? course.lessons.length : 0), 0);

  return (
    <div className="d-flex flex-column gap-4">
      <Alert type="danger" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <div className="row g-3">
        <div className="col-sm-4">
          <div className="stat-card">
            <span className="stat-label">My courses</span>
            <strong className="stat-value">{courses.length}</strong>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card">
            <span className="stat-label">Total lessons</span>
            <strong className="stat-value">{totalLessons}</strong>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card">
            <span className="stat-label">Mode</span>
            <strong className="stat-value stat-value-sm">{editingId ? 'Editing' : 'Creating'}</strong>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">{editingId ? 'Edit course' : 'New course'}</h2>
                <p className="panel-subtitle">Publish lessons for your students.</p>
              </div>
              {editingId && (
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>

            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
              <div>
                <label className="form-label" htmlFor="course-title">
                  Title
                </label>
                <input
                  id="course-title"
                  className="form-control"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Advanced React Patterns"
                  required
                />
              </div>

              <div>
                <label className="form-label" htmlFor="course-description">
                  Description
                </label>
                <textarea
                  id="course-description"
                  className="form-control"
                  name="description"
                  rows="3"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="What will students learn?"
                  required
                />
              </div>

              <div className="row g-3">
                <div className="col-sm-7">
                  <label className="form-label" htmlFor="course-category">
                    Category
                  </label>
                  <input
                    id="course-category"
                    className="form-control"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="Web Development"
                    required
                  />
                </div>
                <div className="col-sm-5">
                  <label className="form-label" htmlFor="course-price">
                    Price (USD)
                  </label>
                  <input
                    id="course-price"
                    className="form-control"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              <div className="lessons-editor">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="form-label mb-0">Lessons</span>
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={addLessonRow}>
                    Add lesson
                  </button>
                </div>
                {lessons.map((lesson, index) => (
                  <div className="lesson-editor-row" key={`lesson-${index}`}>
                    <div className="d-flex gap-2 align-items-center">
                      <input
                        className="form-control"
                        value={lesson.title}
                        onChange={(event) => handleLessonChange(index, 'title', event.target.value)}
                        placeholder={`Lesson ${index + 1} title`}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => removeLessonRow(index)}
                        aria-label="Remove lesson"
                      >
                        Remove
                      </button>
                    </div>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={lesson.content}
                      onChange={(event) => handleLessonChange(index, 'content', event.target.value)}
                      placeholder="Lesson content"
                    />
                  </div>
                ))}
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create course'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="panel h-100">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Course catalog</h2>
                <p className="panel-subtitle">Everything you have published.</p>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading</span>
                </div>
              </div>
            ) : courses.length === 0 ? (
              <div className="empty-state">
                <h3>No courses yet</h3>
                <p>Use the form to publish your first course.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle data-table">
                  <thead>
                    <tr>
                      <th>Course</th>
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
                          <div className="table-subtext">{course.category}</div>
                        </td>
                        <td>{Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}</td>
                        <td>{course.lessons ? course.lessons.length : 0}</td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => startEdit(course)}>
                              Edit
                            </button>
                            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(course)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
