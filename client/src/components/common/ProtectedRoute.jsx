import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-page-bg">
                <div className="text-nav-navy animate-pulse font-bold text-xl">Verifying Session...</div>
            </div>
        );
    }

    if (!user) {
        // Not logged in
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Logged in but doesn't have the right role
        return <Navigate to="/" replace />; // Or a 403 page
    }

    return <Outlet />;
};

export default ProtectedRoute;
