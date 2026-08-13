import {
  Purchase,
  Transfer,
  Assignment,
  Expenditure,
} from '../models/index.js';
import mongoose from 'mongoose';

const toObjectId = (value) => {
  if (!value) return null;
  if (value instanceof mongoose.Types.ObjectId) return value;
  if (mongoose.Types.ObjectId.isValid(value)) return new mongoose.Types.ObjectId(value);
  return null;
};

const sumQuantity = async (Model, match) => {
  const [row] = await Model.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: '$quantity' } } },
  ]);
  return row?.total || 0;
};

/**
 * Available stock = purchases + transfers_in - transfers_out - active assignments - expenditures
 */
export const getAvailableStockQty = async (baseId, equipmentTypeId) => {
  const base = toObjectId(baseId);
  const equipment = toObjectId(equipmentTypeId);
  if (!base || !equipment) return 0;

  const [purchases, transferIn, transferOut, assigned, expended] = await Promise.all([
    sumQuantity(Purchase, { base_id: base, equipment_type_id: equipment }),
    sumQuantity(Transfer, {
      status: 'COMPLETED',
      destination_base_id: base,
      equipment_type_id: equipment,
    }),
    sumQuantity(Transfer, {
      status: 'COMPLETED',
      source_base_id: base,
      equipment_type_id: equipment,
    }),
    sumQuantity(Assignment, {
      status: 'ACTIVE',
      base_id: base,
      equipment_type_id: equipment,
    }),
    sumQuantity(Expenditure, { base_id: base, equipment_type_id: equipment }),
  ]);

  return purchases + transferIn - transferOut - assigned - expended;
};

const periodFilter = (fieldBase, baseId, equipmentTypeId, startDate, endDate, extra = {}) => {
  const match = { ...extra };
  if (baseId) match[fieldBase] = baseId;
  if (equipmentTypeId) match.equipment_type_id = equipmentTypeId;
  if (startDate || endDate) {
    match.created_at = {};
    if (startDate) match.created_at.$gte = new Date(startDate);
    if (endDate) match.created_at.$lte = new Date(endDate);
  }
  return match;
};

const beforeFilter = (fieldBase, baseId, equipmentTypeId, startDate, extra = {}) => {
  if (!startDate) return null;
  const match = { ...extra, created_at: { $lt: new Date(startDate) } };
  if (baseId) match[fieldBase] = baseId;
  if (equipmentTypeId) match.equipment_type_id = equipmentTypeId;
  return match;
};

export const computeDashboardMetrics = async ({ baseId, equipmentTypeId, startDate, endDate }) => {
  const base = toObjectId(baseId);
  const equipment = toObjectId(equipmentTypeId);

  const openingParts = startDate
    ? await Promise.all([
        sumQuantity(Purchase, beforeFilter('base_id', base, equipment, startDate)),
        sumQuantity(
          Transfer,
          beforeFilter('destination_base_id', base, equipment, startDate, { status: 'COMPLETED' })
        ),
        sumQuantity(
          Transfer,
          beforeFilter('source_base_id', base, equipment, startDate, { status: 'COMPLETED' })
        ),
        sumQuantity(
          Assignment,
          beforeFilter('base_id', base, equipment, startDate, { status: 'ACTIVE' })
        ),
        sumQuantity(Expenditure, beforeFilter('base_id', base, equipment, startDate)),
      ])
    : [0, 0, 0, 0, 0];

  const [pOpen, tiOpen, toOpen, aOpen, eOpen] = openingParts;
  const openingBalance = startDate ? pOpen + tiOpen - toOpen - aOpen - eOpen : 0;

  const [purchases, transfersIn, transfersOut, assigned, expended] = await Promise.all([
    sumQuantity(Purchase, periodFilter('base_id', base, equipment, startDate, endDate)),
    sumQuantity(
      Transfer,
      periodFilter('destination_base_id', base, equipment, startDate, endDate, {
        status: 'COMPLETED',
      })
    ),
    sumQuantity(
      Transfer,
      periodFilter('source_base_id', base, equipment, startDate, endDate, { status: 'COMPLETED' })
    ),
    sumQuantity(
      Assignment,
      periodFilter('base_id', base, equipment, startDate, endDate, { status: 'ACTIVE' })
    ),
    sumQuantity(Expenditure, periodFilter('base_id', base, equipment, startDate, endDate)),
  ]);

  const netMovement = purchases + transfersIn - transfersOut;
  const closingBalance = openingBalance + netMovement - assigned - expended;

  return {
    openingBalance,
    purchases,
    transfersIn,
    transfersOut,
    netMovement,
    assigned,
    expended,
    closingBalance,
  };
};

export const serializeDoc = (doc) => {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.id = String(obj._id);
  return obj;
};
