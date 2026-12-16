import { Link } from 'react-router-dom';

const formatPrice = (price) => (Number(price) === 0 ? 'Free' : `$${Number(price).toFixed(2)}`);

export default function CourseCard({ course }) {
  return (
    <article className="course-card h-100">
      <div className="course-card-body">
        <span className="badge category-badge">{course.category}</span>
        <h3 className="course-title">
          <Link to={`/courses/${course._id}`}>{course.title}</Link>
        </h3>
        <p className="course-description">{course.description}</p>
        <div className="course-meta">
          <span>{course.instructor ? course.instructor.name : 'LearnHub Instructor'}</span>
          <span>{course.lessons ? course.lessons.length : 0} lessons</span>
        </div>
      </div>
      <div className="course-card-footer">
        <span className="course-price">{formatPrice(course.price)}</span>
        <Link className="btn btn-primary btn-sm" to={`/courses/${course._id}`}>
          View course
        </Link>
      </div>
    </article>
  );
}
