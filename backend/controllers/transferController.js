import { Transfer } from '../models/index.js';
import { writeAuditLog } from '../middlewares/loggerMiddleware.js';
import { getAvailableStockQty } from '../utils/inventory.js';

export const createTransfer = async (req, res) => {
  try {
    let { sourceBaseId, destinationBaseId, equipmentTypeId, quantity, notes } = req.body;
    const userId = req.user.id;

    if (req.user.role === 'BASE_COMMANDER') {
      sourceBaseId = req.user.baseId;
    }

    if (!sourceBaseId || !destinationBaseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({
        message: 'sourceBaseId, destinationBaseId, equipmentTypeId, and quantity are required.',
      });
    }

    if (String(sourceBaseId) === String(destinationBaseId)) {
      return res.status(400).json({ message: 'Source and destination bases must differ.' });
    }

    if (Number(quantity) <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than zero.' });
    }

    const available = await getAvailableStockQty(sourceBaseId, equipmentTypeId);
    if (available < Number(quantity)) {
      return res.status(400).json({
        message: `Insufficient stock at source base. Available: ${available}`,
      });
    }

    const transfer = await Transfer.create({
      source_base_id: sourceBaseId,
      destination_base_id: destinationBaseId,
      equipment_type_id: equipmentTypeId,
      quantity: Number(quantity),
      status: 'COMPLETED',
      notes: notes || null,
      initiated_by: userId,
    });

    await writeAuditLog({
      userId,
      action: 'TRANSFER',
      entityType: 'transfer',
      entityId: transfer._id,
      details: `Transferred ${quantity} items (Type: ${equipmentTypeId}) from Base #${sourceBaseId} to Base #${destinationBaseId}`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      message: 'Transfer completed successfully',
      transfer: {
        id: String(transfer._id),
        source_base_id: String(transfer.source_base_id),
        destination_base_id: String(transfer.destination_base_id),
        equipment_type_id: String(transfer.equipment_type_id),
        quantity: transfer.quantity,
        status: transfer.status,
        created_at: transfer.created_at,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: 'Transfer failed: ' + error.message });
  }
};

export const listTransfers = async (req, res) => {
  try {
    let { baseId } = req.query;
    if (req.user.role === 'BASE_COMMANDER') {
      baseId = req.user.baseId;
    }

    const filter = baseId
      ? { $or: [{ source_base_id: baseId }, { destination_base_id: baseId }] }
      : {};

    const rows = await Transfer.find(filter)
      .sort({ created_at: -1 })
      .limit(200)
      .populate('source_base_id', 'name')
      .populate('destination_base_id', 'name')
      .populate('equipment_type_id', 'name category')
      .populate('initiated_by', 'username')
      .lean();

    return res.status(200).json(
      rows.map((r) => ({
        id: String(r._id),
        source_base_id: String(r.source_base_id?._id || r.source_base_id),
        destination_base_id: String(r.destination_base_id?._id || r.destination_base_id),
        equipment_type_id: String(r.equipment_type_id?._id || r.equipment_type_id),
        quantity: r.quantity,
        status: r.status,
        notes: r.notes,
        created_at: r.created_at,
        source_base_name: r.source_base_id?.name,
        destination_base_name: r.destination_base_id?.name,
        equipment_name: r.equipment_type_id?.name,
        category: r.equipment_type_id?.category,
        initiated_by_name: r.initiated_by?.username || null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
