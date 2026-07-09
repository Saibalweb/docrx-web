import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';

const isAuthenticated = () => {
  const { token } = useAppSelector((state) => state.auth);
  return Boolean(token);
};

const PrivateRoute = () => {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
