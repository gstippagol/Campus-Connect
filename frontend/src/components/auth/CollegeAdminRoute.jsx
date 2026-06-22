import { Navigate, Outlet } from 'react-router-dom';

const CollegeAdminRoute = ({ children }) => {
  const token = localStorage.getItem('collegeAdminToken');
  if (!token) return <Navigate to="/college-admin/login" replace />;
  return children || <Outlet />;
};

export default CollegeAdminRoute;
