import mongoose from 'mongoose';

const baseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password_hash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ['ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'],
    },
    base_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Base', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const equipmentTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['WEAPON', 'VEHICLE', 'AMMUNITION'] },
    unit: { type: String, default: 'unit' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const purchaseSchema = new mongoose.Schema(
  {
    base_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Base', required: true, index: true },
    equipment_type_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EquipmentType',
      required: true,
      index: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    unit_cost: { type: Number, default: 0 },
    vendor: { type: String, default: null },
    notes: { type: String, default: null },
    purchased_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const transferSchema = new mongoose.Schema(
  {
    source_base_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Base', required: true, index: true },
    destination_base_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Base',
      required: true,
      index: true,
    },
    equipment_type_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EquipmentType',
      required: true,
      index: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED'],
      default: 'COMPLETED',
    },
    notes: { type: String, default: null },
    initiated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const assignmentSchema = new mongoose.Schema(
  {
    base_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Base', required: true, index: true },
    equipment_type_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EquipmentType',
      required: true,
      index: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    assigned_to: { type: String, required: true },
    assigned_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: ['ACTIVE', 'RETURNED'], default: 'ACTIVE' },
    notes: { type: String, default: null },
    returned_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const expenditureSchema = new mongoose.Schema(
  {
    base_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Base', required: true, index: true },
    equipment_type_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EquipmentType',
      required: true,
      index: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    reason: { type: String, default: null },
    expended_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const auditLogSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    action: { type: String, required: true },
    entity_type: { type: String, default: null },
    entity_id: { type: mongoose.Schema.Types.ObjectId, default: null },
    details: { type: String, required: true },
    ip_address: { type: String, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

purchaseSchema.index({ created_at: 1 });
transferSchema.index({ created_at: 1 });
auditLogSchema.index({ created_at: -1 });

export const Base = mongoose.model('Base', baseSchema);
export const User = mongoose.model('User', userSchema);
export const EquipmentType = mongoose.model('EquipmentType', equipmentTypeSchema);
export const Purchase = mongoose.model('Purchase', purchaseSchema);
export const Transfer = mongoose.model('Transfer', transferSchema);
export const Assignment = mongoose.model('Assignment', assignmentSchema);
export const Expenditure = mongoose.model('Expenditure', expenditureSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  BASE_COMMANDER: 'BASE_COMMANDER',
  LOGISTICS_OFFICER: 'LOGISTICS_OFFICER',
});
