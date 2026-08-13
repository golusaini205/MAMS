import { Assignment, Expenditure } from '../models/index.js';
import { writeAuditLog } from '../middlewares/loggerMiddleware.js';
import { getAvailableStockQty } from '../utils/inventory.js';

export const createAssignment = async (req, res) => {
  try {
    let { baseId, equipmentTypeId, quantity, assignedTo, notes } = req.body;

    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    if (!baseId || !equipmentTypeId || !quantity || !assignedTo) {
      return res.status(400).json({
        message: 'baseId, equipmentTypeId, quantity, and assignedTo are required.',
      });
    }

    const available = await getAvailableStockQty(baseId, equipmentTypeId);
    if (available < Number(quantity)) {
      return res.status(400).json({
        message: `Insufficient available stock. Available: ${available}`,
      });
    }

    const assignment = await Assignment.create({
      base_id: baseId,
      equipment_type_id: equipmentTypeId,
      quantity: Number(quantity),
      assigned_to: assignedTo,
      assigned_by: req.user.id,
      notes: notes || null,
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'ASSIGNMENT',
      entityType: 'assignment',
      entityId: assignment._id,
      details: `Assigned ${quantity} of equipment #${equipmentTypeId} to ${assignedTo} at base #${baseId}`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      id: String(assignment._id),
      base_id: String(assignment.base_id),
      equipment_type_id: String(assignment.equipment_type_id),
      quantity: assignment.quantity,
      assigned_to: assignment.assigned_to,
      status: assignment.status,
      created_at: assignment.created_at,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const returnAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await Assignment.findById(id);
    if (!row) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    if (
      req.user.role === 'BASE_COMMANDER' &&
      String(row.base_id) !== String(req.user.baseId)
    ) {
      return res.status(403).json({ message: 'Access Denied.' });
    }

    if (row.status !== 'ACTIVE') {
      return res.status(400).json({ message: 'Assignment already returned.' });
    }

    row.status = 'RETURNED';
    row.returned_at = new Date();
    await row.save();

    await writeAuditLog({
      userId: req.user.id,
      action: 'ASSIGNMENT_RETURN',
      entityType: 'assignment',
      entityId: row._id,
      details: `Returned assignment #${id}`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      id: String(row._id),
      status: row.status,
      returned_at: row.returned_at,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const createExpenditure = async (req, res) => {
  try {
    let { baseId, equipmentTypeId, quantity, reason } = req.body;

    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    if (!baseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({
        message: 'baseId, equipmentTypeId, and quantity are required.',
      });
    }

    const available = await getAvailableStockQty(baseId, equipmentTypeId);
    if (available < Number(quantity)) {
      return res.status(400).json({
        message: `Insufficient available stock. Available: ${available}`,
      });
    }

    const expenditure = await Expenditure.create({
      base_id: baseId,
      equipment_type_id: equipmentTypeId,
      quantity: Number(quantity),
      reason: reason || null,
      expended_by: req.user.id,
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'EXPENDITURE',
      entityType: 'expenditure',
      entityId: expenditure._id,
      details: `Expended ${quantity} of equipment #${equipmentTypeId} at base #${baseId}${reason ? `: ${reason}` : ''}`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      id: String(expenditure._id),
      base_id: String(expenditure.base_id),
      equipment_type_id: String(expenditure.equipment_type_id),
      quantity: expenditure.quantity,
      reason: expenditure.reason,
      created_at: expenditure.created_at,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listAssignments = async (req, res) => {
  try {
    let { baseId } = req.query;
    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    const filter = {};
    if (baseId) filter.base_id = baseId;

    const rows = await Assignment.find(filter)
      .sort({ created_at: -1 })
      .limit(200)
      .populate('base_id', 'name')
      .populate('equipment_type_id', 'name category')
      .populate('assigned_by', 'username')
      .lean();

    return res.status(200).json(
      rows.map((a) => ({
        id: String(a._id),
        base_id: String(a.base_id?._id || a.base_id),
        equipment_type_id: String(a.equipment_type_id?._id || a.equipment_type_id),
        quantity: a.quantity,
        assigned_to: a.assigned_to,
        status: a.status,
        notes: a.notes,
        created_at: a.created_at,
        returned_at: a.returned_at,
        base_name: a.base_id?.name,
        equipment_name: a.equipment_type_id?.name,
        category: a.equipment_type_id?.category,
        assigned_by_name: a.assigned_by?.username || null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const listExpenditures = async (req, res) => {
  try {
    let { baseId } = req.query;
    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    const filter = {};
    if (baseId) filter.base_id = baseId;

    const rows = await Expenditure.find(filter)
      .sort({ created_at: -1 })
      .limit(200)
      .populate('base_id', 'name')
      .populate('equipment_type_id', 'name category')
      .populate('expended_by', 'username')
      .lean();

    return res.status(200).json(
      rows.map((x) => ({
        id: String(x._id),
        base_id: String(x.base_id?._id || x.base_id),
        equipment_type_id: String(x.equipment_type_id?._id || x.equipment_type_id),
        quantity: x.quantity,
        reason: x.reason,
        created_at: x.created_at,
        base_name: x.base_id?.name,
        equipment_name: x.equipment_type_id?.name,
        category: x.equipment_type_id?.category,
        expended_by_name: x.expended_by?.username || null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
