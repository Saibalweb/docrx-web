import { Navigate, Outlet } from 'react-router-dom';

const isAuthenticated = () => {
  // You can change this logic as per your auth implementation
  return Boolean(localStorage.getItem('token'));
};

const PrivateRoute = () => {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
