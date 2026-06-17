import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FullPageLoader } from './ui/LoadingSkeleton';

export function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (adminOnly && userProfile?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return children;
}

export function GuestRoute({ children }) {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (currentUser) {
    return <Navigate to={userProfile?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}
