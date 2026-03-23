import { useRef } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notifyWarning } from '../../utils/toast';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();
    const hasNotifiedRef = useRef(false);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-page-bg">
                <div className="text-nav-navy animate-pulse font-bold text-xl">Verifying Session...</div>
            </div>
        );
    }

    if (!user) {
        // Not logged in
        if (!hasNotifiedRef.current) {
            notifyWarning('Please sign in to continue.', 'Login required');
            hasNotifiedRef.current = true;
        }
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Logged in but doesn't have the right role
        if (!hasNotifiedRef.current) {
            notifyWarning('You do not have permission to view that page.', 'Unauthorized');
            hasNotifiedRef.current = true;
        }
        const redirectPath = user.role === 'admin' ? '/admin' : '/';
        return <Navigate to={redirectPath} replace />;
    }

    hasNotifiedRef.current = false;
    return <Outlet />;
};

export default ProtectedRoute;
