import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/jwt.js';

const BEARER_PATTERN = /^Bearer (\S+)$/;

// Requires a valid `Authorization: Bearer <token>` header and sets req.user = { id, role }.
export function requireAuth(req, res, next) {
  const match = BEARER_PATTERN.exec(req.get('Authorization') ?? '');
  if (!match) {
    throw new AppError('Authentication required', 401);
  }

  let payload;
  try {
    payload = verifyAccessToken(match[1]);
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }

  req.user = { id: payload.sub, role: payload.role };
  next();
}

// Allows the request only if requireAuth set a user with one of the given roles.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw new AppError('Forbidden', 403);
    }
    next();
  };
}
