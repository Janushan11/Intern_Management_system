import { useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notifyWarning } from '../../utils/toast';
import { getDashboardRoute, getRoleLandingRoute } from '../../utils/authRoles';

const ProtectedRoute = ({ allowedRoles, guestOnly = false }) => {
    const { user, loading } = useAuth();
    const hasNotifiedRef = useRef(false);
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-page-bg">
                <div className="text-nav-navy animate-pulse font-bold text-xl">Verifying Session...</div>
            </div>
        );
    }

    if (guestOnly) {
        if (user) {
            return <Navigate to={getRoleLandingRoute(user.role)} replace />;
        }

        return <Outlet />;
    }

    if (!user) {
        if (!hasNotifiedRef.current) {
            notifyWarning('Please sign in to continue.', 'Login required');
            hasNotifiedRef.current = true;
        }
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (!hasNotifiedRef.current) {
            notifyWarning('You do not have permission to view that page.', 'Unauthorized');
            hasNotifiedRef.current = true;
        }
        return <Navigate to={getDashboardRoute(user.role)} replace />;
    }

    hasNotifiedRef.current = false;
    return <Outlet />;
};

export default ProtectedRoute;
