# Military Asset Management — MongoDB Collections Overview
#
# Collections (Mongoose models in models/index.js):
#
# bases
#   name, location, created_at
#
# users
#   username (unique), password_hash, role [ADMIN|BASE_COMMANDER|LOGISTICS_OFFICER],
#   base_id → bases, created_at
#
# equipmenttypes
#   name, category [WEAPON|VEHICLE|AMMUNITION], unit, created_at
#
# purchases
#   base_id, equipment_type_id, quantity, unit_cost, vendor, notes, purchased_by, created_at
#
# transfers
#   source_base_id, destination_base_id, equipment_type_id, quantity,
#   status [PENDING|IN_TRANSIT|COMPLETED|CANCELLED], notes, initiated_by, created_at
#
# assignments
#   base_id, equipment_type_id, quantity, assigned_to, assigned_by,
#   status [ACTIVE|RETURNED], notes, returned_at, created_at
#
# expenditures
#   base_id, equipment_type_id, quantity, reason, expended_by, created_at
#
# auditlogs
#   user_id, action, entity_type, entity_id, details, ip_address, created_at
#
# Balance model (computed, not stored):
#   Net Movement    = Purchases + Transfers In − Transfers Out
#   Closing Balance = Opening + Net Movement − Assigned − Expended
