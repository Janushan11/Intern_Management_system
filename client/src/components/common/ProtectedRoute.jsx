import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notifyWarning } from '../../utils/toast';
import { getDashboardRoute, getRoleLandingRoute } from '../../utils/authRoles';

const ProtectedRoute = ({ allowedRoles, guestOnly = false }) => {
    const { user, loading } = useAuth();
    const hasNotifiedRef = useRef(false);
    const location = useLocation();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                if (!hasNotifiedRef.current) {
                    notifyWarning('Please log in to continue.', 'Login needed');
                    hasNotifiedRef.current = true;
                }
            } else if (allowedRoles && !allowedRoles.includes(user.role)) {
                if (!hasNotifiedRef.current) {
                    notifyWarning('You cannot open that page.', 'Access denied');
                    hasNotifiedRef.current = true;
                }
            } else {
                hasNotifiedRef.current = false;
            }
        }
    }, [loading, user, allowedRoles]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-page-bg">
                <div className="text-nav-navy animate-pulse font-bold text-xl">Checking your session...</div>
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
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to={getDashboardRoute(user.role)} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
