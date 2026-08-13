import { Base, EquipmentType, AuditLog } from '../models/index.js';
import { computeDashboardMetrics, getAvailableStockQty } from '../utils/inventory.js';

export const getDashboardMetrics = async (req, res) => {
  try {
    let { baseId, equipmentTypeId, startDate, endDate } = req.query;

    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    const metrics = await computeDashboardMetrics({
      baseId: baseId || null,
      equipmentTypeId: equipmentTypeId || null,
      startDate: startDate || null,
      endDate: endDate || null,
    });

    return res.status(200).json(metrics);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getAvailableStock = async (req, res) => {
  try {
    let { baseId, equipmentTypeId } = req.query;
    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }
    if (!baseId || !equipmentTypeId) {
      return res.status(400).json({ message: 'baseId and equipmentTypeId are required.' });
    }

    const available = await getAvailableStockQty(baseId, equipmentTypeId);
    return res.status(200).json({ available });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listBases = async (_req, res) => {
  try {
    const bases = await Base.find().sort({ name: 1 }).lean();
    return res.status(200).json(
      bases.map((b) => ({
        id: String(b._id),
        name: b.name,
        location: b.location,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listEquipmentTypes = async (_req, res) => {
  try {
    const rows = await EquipmentType.find().sort({ category: 1, name: 1 }).lean();
    return res.status(200).json(
      rows.map((e) => ({
        id: String(e._id),
        name: e.name,
        category: e.category,
        unit: e.unit,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listAuditLogs = async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only Admin can view full audit logs.' });
    }
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const rows = await AuditLog.find()
      .sort({ created_at: -1 })
      .limit(limit)
      .populate('user_id', 'username')
      .lean();

    return res.status(200).json(
      rows.map((r) => ({
        id: String(r._id),
        action: r.action,
        entity_type: r.entity_type,
        entity_id: r.entity_id ? String(r.entity_id) : null,
        details: r.details,
        created_at: r.created_at,
        username: r.user_id?.username || null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
