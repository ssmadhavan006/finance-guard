import ApiError from '../utils/ApiError.js';

// Usage: authorize('ADMIN') or authorize('ANALYST', 'ADMIN')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(new ApiError(401, 'Not authenticated'));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action'));
  }
  next();
};

export default authorize;
