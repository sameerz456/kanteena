import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import LoadingSpinner from './LoadingSpinner.jsx';
export default function ProtectedRoute({roles,children}){
  const {user,loading}=useAuth();
  if(loading) return <LoadingSpinner/>;
  if(!user) return <Navigate to="/login" replace/>;
  if(roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace/>;
  return children;
}
