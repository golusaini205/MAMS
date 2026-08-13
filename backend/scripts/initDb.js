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

async function init() {
  await connectDB();
  // Mongoose creates collections on first write; ensure indexes exist
  await Promise.all([
    Base.init(),
    User.init(),
    EquipmentType.init(),
    Purchase.init(),
    Transfer.init(),
    Assignment.init(),
    Expenditure.init(),
    AuditLog.init(),
  ]);
  console.log('MongoDB models/indexes initialized.');
  process.exit(0);
}

init().catch((err) => {
  console.error('Failed to initialize database:', err.message);
  process.exit(1);
});
