/**
 * Middleware to verify a user is logged in.
 * Redirects unauthenticated visitors to /login.
 */
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'Please log in to access this page.');
        return res.redirect('/login');
    }
    next();
};

/**
 * Middleware factory to verify the logged-in user has the required role.
 * Checks both `role_name` (from joining `roles`) and `role` for compatibility.
 */
const requireRole = (requiredRole) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'Please log in to access this page.');
            return res.redirect('/login');
        }

        const userRole = req.session.user.role_name || req.session.user.role;

        if (userRole !== requiredRole) {
            req.flash('error', 'You do not have permission to access this page.');
            return res.redirect('/');
        }

        next();
    };
};

/**
 * Global middleware to expose authentication state to all EJS templates.
 * Register this in server.js / app.js before your routes.
 */
const setAuthLocals = (req, res, next) => {
    const user = req.session?.user || null;
    const userRole = user ? (user.role_name || user.role) : null;

    res.locals.user = user;
    res.locals.isLoggedIn = Boolean(user);
    res.locals.isAdmin = userRole === 'admin';
    next();
};

export { requireLogin, requireRole, setAuthLocals };