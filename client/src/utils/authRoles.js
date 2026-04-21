export const ROLES = {
    ADMIN: 'admin',
    HR: 'hr',
    SUPERVISOR: 'supervisor',
    INTERN: 'intern',
};

export const PUBLIC_REGISTRATION_ROLE_OPTIONS = [
    { value: ROLES.INTERN, label: 'Intern' },
    { value: ROLES.SUPERVISOR, label: 'Supervisor' },
    { value: ROLES.HR, label: 'Job Giver (HR)' },
];

export const getDashboardRoute = (role) => {
    switch (String(role || '').toLowerCase()) {
        case ROLES.ADMIN:
            return '/admin';
        case ROLES.SUPERVISOR:
            return '/supervisor';
        case ROLES.HR:
            return '/hr';
        case ROLES.INTERN:
            return '/intern/dashboard';
        default:
            return '/';
    }
};

export const getRoleLandingRoute = (role) => {
    switch (String(role || '').toLowerCase()) {
        case ROLES.ADMIN:
            return '/admin';
        case ROLES.SUPERVISOR:
            return '/supervisor';
        case ROLES.HR:
            return '/hr';
        case ROLES.INTERN:
        default:
            return '/';
    }
};

export const isRoleAllowed = (user, allowedRoles = []) => {
    if (!user) return false;
    if (!allowedRoles?.length) return true;
    return allowedRoles.includes(user.role);
};

export const canPostAsIntern = (user) => user?.role === ROLES.INTERN;
