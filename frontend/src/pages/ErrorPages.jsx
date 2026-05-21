import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NotFound.css';

const ForbiddenPage = () => {
  const { isAdmin } = useAuth();
  return (
    <div className="error-page">
      <div className="error-card">
        <div className="error-code">403</div>
        <div className="error-emoji">🚫</div>
        <h1 className="error-title">Access Forbidden</h1>
        <p className="error-description">
          You don't have permission to view this page. Admin privileges are required.
        </p>
        <Link
          to={isAdmin ? '/admin/analytics' : '/tasks'}
          className="btn btn-primary"
        >
          ← Go Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

const NotFoundPage = () => (
  <div className="error-page">
    <div className="error-card">
      <div className="error-code">404</div>
      <div className="error-emoji">🔍</div>
      <h1 className="error-title">Page Not Found</h1>
      <p className="error-description">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary">← Go Home</Link>
    </div>
  </div>
);

export { ForbiddenPage, NotFoundPage };
