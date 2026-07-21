import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole === 'Admin') {
    const isAdmin = user.groups?.includes('Admin') || user.is_staff;
    if (!isAdmin) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}
