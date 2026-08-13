import { Purchase } from '../models/index.js';
import { writeAuditLog } from '../middlewares/loggerMiddleware.js';

export const createPurchase = async (req, res) => {
  try {
    let { baseId, equipmentTypeId, quantity, unitCost, vendor, notes } = req.body;

    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    if (!baseId || !equipmentTypeId || !quantity || Number(quantity) <= 0) {
      return res.status(400).json({
        message: 'baseId, equipmentTypeId, and a positive quantity are required.',
      });
    }

    const purchase = await Purchase.create({
      base_id: baseId,
      equipment_type_id: equipmentTypeId,
      quantity: Number(quantity),
      unit_cost: unitCost ? Number(unitCost) : 0,
      vendor: vendor || null,
      notes: notes || null,
      purchased_by: req.user.id,
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'PURCHASE',
      entityType: 'purchase',
      entityId: purchase._id,
      details: `Purchased ${quantity} of equipment #${equipmentTypeId} for base #${baseId}`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      id: String(purchase._id),
      base_id: String(purchase.base_id),
      equipment_type_id: String(purchase.equipment_type_id),
      quantity: purchase.quantity,
      unit_cost: purchase.unit_cost,
      vendor: purchase.vendor,
      notes: purchase.notes,
      purchased_by: String(purchase.purchased_by),
      created_at: purchase.created_at,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listPurchases = async (req, res) => {
  try {
    let { baseId, equipmentTypeId } = req.query;
    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    const filter = {};
    if (baseId) filter.base_id = baseId;
    if (equipmentTypeId) filter.equipment_type_id = equipmentTypeId;

    const rows = await Purchase.find(filter)
      .sort({ created_at: -1 })
      .limit(200)
      .populate('base_id', 'name')
      .populate('equipment_type_id', 'name category')
      .populate('purchased_by', 'username')
      .lean();

    return res.status(200).json(
      rows.map((r) => ({
        id: String(r._id),
        base_id: String(r.base_id?._id || r.base_id),
        equipment_type_id: String(r.equipment_type_id?._id || r.equipment_type_id),
        quantity: r.quantity,
        unit_cost: r.unit_cost,
        vendor: r.vendor,
        notes: r.notes,
        created_at: r.created_at,
        base_name: r.base_id?.name,
        equipment_name: r.equipment_type_id?.name,
        category: r.equipment_type_id?.category,
        purchased_by_name: r.purchased_by?.username || null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
