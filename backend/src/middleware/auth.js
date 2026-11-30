const jwt = require('jsonwebtoken');

function signToken(user) {
  const secret = process.env.JWT_SECRET || 'octus_dev_secret_change_me';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      name: user.name,
      householdId: user.householdId ? user.householdId.toString() : null,
    },
    secret,
    { expiresIn }
  );
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'octus_dev_secret_change_me';
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this resource' });
    }
    return next();
  };
}

module.exports = { signToken, requireAuth, requireRole };
