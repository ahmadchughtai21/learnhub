import { useAuth } from '../context/AuthContext.jsx';
import StudentDashboard from '../components/StudentDashboard.jsx';
import InstructorDashboard from '../components/InstructorDashboard.jsx';
import AdminDashboard from '../components/AdminDashboard.jsx';

const roleCopy = {
  admin: {
    label: 'Administrator',
    title: 'Platform overview',
    subtitle: 'Monitor users, courses, and enrollment activity.',
  },
  instructor: {
    label: 'Instructor',
    title: 'Teaching studio',
    subtitle: 'Create courses, add lessons, and keep your catalog current.',
  },
  student: {
    label: 'Student',
    title: 'My learning',
    subtitle: 'Continue your courses and track progress.',
  },
};

export default function Dashboard() {
  const { user } = useAuth();
  const copy = roleCopy[user.role] || roleCopy.student;

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-head dashboard-head">
          <div>
            <p className="section-eyebrow">{copy.label} dashboard</p>
            <h1>{copy.title}</h1>
            <p>{copy.subtitle}</p>
          </div>
          <div className="dashboard-identity">
            <span className="user-avatar user-avatar-lg">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </span>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        </div>

        {user.role === 'admin' && <AdminDashboard />}
        {user.role === 'instructor' && <InstructorDashboard />}
        {user.role === 'student' && <StudentDashboard />}
      </div>
    </section>
  );
}
