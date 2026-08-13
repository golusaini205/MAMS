import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import {
  Base,
  User,
  EquipmentType,
  Purchase,
  Transfer,
  Assignment,
  Expenditure,
  AuditLog,
} from '../models/index.js';

dotenv.config();

async function seed() {
  await connectDB();

  // Drop collections to remove any stale indexes (like the email index)
  await Promise.all([
    AuditLog.collection.drop().catch(() => {}),
    Expenditure.collection.drop().catch(() => {}),
    Assignment.collection.drop().catch(() => {}),
    Transfer.collection.drop().catch(() => {}),
    Purchase.collection.drop().catch(() => {}),
    User.collection.drop().catch(() => {}),
    EquipmentType.collection.drop().catch(() => {}),
    Base.collection.drop().catch(() => {}),
  ]);

  const bases = await Base.insertMany([
    { name: 'Fort Alpha', location: 'Northern Sector' },
    { name: 'Fort Bravo', location: 'Eastern Sector' },
    { name: 'Camp Delta', location: 'Coastal Zone' },
  ]);

  const fortAlpha = bases[0]._id;
  const fortBravo = bases[1]._id;

  const equipment = await EquipmentType.insertMany([
    { name: 'M4 Carbine', category: 'WEAPON', unit: 'unit' },
    { name: 'M249 SAW', category: 'WEAPON', unit: 'unit' },
    { name: 'Humvee', category: 'VEHICLE', unit: 'unit' },
    { name: 'MRAP', category: 'VEHICLE', unit: 'unit' },
    { name: '5.56mm Ammo', category: 'AMMUNITION', unit: 'round' },
    { name: '7.62mm Ammo', category: 'AMMUNITION', unit: 'round' },
  ]);

  const m4 = equipment[0]._id;
  const humvee = equipment[2]._id;
  const ammo556 = equipment[4]._id;

  const [adminHash, commanderHash, logisticsHash] = await Promise.all([
    bcrypt.hash('AdminPass123!', 10),
    bcrypt.hash('CommandPass123!', 10),
    bcrypt.hash('LogisticsPass123!', 10),
  ]);

  const users = await User.insertMany([
    { username: 'admin_user', password_hash: adminHash, role: 'ADMIN', base_id: null },
    {
      username: 'commander_alpha',
      password_hash: commanderHash,
      role: 'BASE_COMMANDER',
      base_id: fortAlpha,
    },
    {
      username: 'logistics_officer',
      password_hash: logisticsHash,
      role: 'LOGISTICS_OFFICER',
      base_id: fortAlpha,
    },
  ]);

  const adminId = users[0]._id;
  const logisticsId = users[2]._id;

  const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

  // Use native collection inserts so historical created_at values are preserved
  await Purchase.collection.insertMany([
    {
      base_id: fortAlpha,
      equipment_type_id: m4,
      quantity: 200,
      unit_cost: 750,
      vendor: 'Defense Supply Co',
      purchased_by: logisticsId,
      created_at: daysAgo(40),
    },
    {
      base_id: fortAlpha,
      equipment_type_id: humvee,
      quantity: 25,
      unit_cost: 85000,
      vendor: 'Tactical Motors',
      purchased_by: logisticsId,
      created_at: daysAgo(35),
    },
    {
      base_id: fortAlpha,
      equipment_type_id: ammo556,
      quantity: 50000,
      unit_cost: 0.45,
      vendor: 'Ammunition Depot',
      purchased_by: logisticsId,
      created_at: daysAgo(30),
    },
    {
      base_id: fortBravo,
      equipment_type_id: m4,
      quantity: 120,
      unit_cost: 750,
      vendor: 'Defense Supply Co',
      purchased_by: logisticsId,
      created_at: daysAgo(28),
    },
    {
      base_id: fortBravo,
      equipment_type_id: ammo556,
      quantity: 20000,
      unit_cost: 0.45,
      vendor: 'Ammunition Depot',
      purchased_by: logisticsId,
      created_at: daysAgo(25),
    },
    {
      base_id: fortAlpha,
      equipment_type_id: m4,
      quantity: 50,
      unit_cost: 750,
      vendor: 'Defense Supply Co',
      purchased_by: logisticsId,
      created_at: daysAgo(5),
    },
  ]);

  await Transfer.collection.insertOne({
    source_base_id: fortAlpha,
    destination_base_id: fortBravo,
    equipment_type_id: m4,
    quantity: 20,
    status: 'COMPLETED',
    notes: null,
    initiated_by: logisticsId,
    created_at: daysAgo(3),
  });

  await Assignment.collection.insertOne({
    base_id: fortAlpha,
    equipment_type_id: m4,
    quantity: 15,
    assigned_to: 'Sgt. Ramirez',
    assigned_by: adminId,
    status: 'ACTIVE',
    notes: null,
    returned_at: null,
    created_at: daysAgo(2),
  });

  await Expenditure.collection.insertOne({
    base_id: fortAlpha,
    equipment_type_id: ammo556,
    quantity: 1500,
    reason: 'Live-fire training exercise',
    expended_by: adminId,
    created_at: daysAgo(1),
  });

  await AuditLog.create({
    user_id: adminId,
    action: 'SEED',
    details: 'Database seeded with sample bases, equipment, users, and transactions',
  });

  console.log('Seed completed.');
  console.log('Sample accounts:');
  console.log('  Admin             → admin_user / AdminPass123!');
  console.log('  Base Commander    → commander_alpha / CommandPass123!  (Fort Alpha)');
  console.log('  Logistics Officer → logistics_officer / LogisticsPass123!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
