import { AuditLog } from '../models/index.js';

export const writeAuditLog = async (payload, session = null) => {
  const {
    userId,
    action,
    details,
    entityType = null,
    entityId = null,
    ipAddress = null,
  } = payload;

  const doc = {
    user_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
    ip_address: ipAddress,
  };

  if (session) {
    await AuditLog.create([doc], { session });
  } else {
    await AuditLog.create(doc);
  }
};

export const auditRequestLogger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (req.method === 'GET' || !req.user) return;
    const ms = Date.now() - start;
    console.log(
      `[AUDIT] ${req.user.username} ${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`
    );
  });
  next();
};
