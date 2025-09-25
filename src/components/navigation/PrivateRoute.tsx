import { Navigate, Outlet } from 'react-router-dom';

const isAuthenticated = () => {
  return Boolean(localStorage.getItem('token'));
};

const PrivateRoute = () => {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
