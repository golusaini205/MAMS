export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access Denied: Insufficient authorization level.',
      });
    }
    next();
  };
};

/** Force Base Commanders to their assigned base on query/body where relevant */
export const enforceBaseScope = (req, res, next) => {
  if (req.user.role === 'BASE_COMMANDER') {
    if (!req.user.baseId) {
      return res.status(403).json({ message: 'Base Commander has no assigned base.' });
    }
    req.query.baseId = String(req.user.baseId);
  }
  next();
};

/** Ensure write operations cannot target another base for commanders */
export const enforceBaseWriteScope = (baseIdField = 'baseId') => {
  return (req, res, next) => {
    if (req.user.role === 'BASE_COMMANDER') {
      const incoming = req.body[baseIdField] ?? req.body.base_id;
      if (incoming != null && Number(incoming) !== Number(req.user.baseId)) {
        return res.status(403).json({
          message: 'Access Denied: You may only operate on your assigned base.',
        });
      }
      req.body[baseIdField] = req.user.baseId;
    }
    next();
  };
};
