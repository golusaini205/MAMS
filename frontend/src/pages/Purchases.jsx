import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  baseId: '',
  equipmentTypeId: '',
  quantity: '',
  unitCost: '',
  vendor: '',
  notes: '',
};

export default function Purchases() {
  const { hasRole, user } = useAuth();
  const canCreate = hasRole('ADMIN', 'LOGISTICS_OFFICER');
  const [bases, setBases] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [b, e, p] = await Promise.all([
      api.get('/assets/bases'),
      api.get('/assets/equipment-types'),
      api.get('/purchases'),
    ]);
    setBases(b.data);
    setEquipment(e.data);
    setRows(p.data);
    if (hasRole('BASE_COMMANDER') && user?.baseId) {
      setForm((f) => ({ ...f, baseId: String(user.baseId) }));
    }
  };

  useEffect(() => {
    load().catch((err) => setError(err.response?.data?.message || err.message));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await api.post('/purchases', {
        ...form,
        baseId: Number(form.baseId),
        equipmentTypeId: Number(form.equipmentTypeId),
        quantity: Number(form.quantity),
        unitCost: form.unitCost ? Number(form.unitCost) : 0,
      });
      setForm((f) => ({ ...emptyForm, baseId: hasRole('BASE_COMMANDER') ? String(user.baseId) : '' }));
      setMessage('Purchase recorded successfully.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to create purchase.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-olive-900">Purchases</h2>
        <p className="text-sm text-steel-500">Log inbound stock and review purchase history.</p>
      </div>

      {canCreate && (
        <form onSubmit={submit} className="panel grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
          <div>
            <label className="label">Base</label>
            <select
              className="field"
              required
              value={form.baseId}
              onChange={(e) => setForm({ ...form, baseId: e.target.value })}
            >
              <option value="">Select base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Equipment</label>
            <select
              className="field"
              required
              value={form.equipmentTypeId}
              onChange={(e) => setForm({ ...form, equipmentTypeId: e.target.value })}
            >
              <option value="">Select equipment</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Quantity</label>
            <input
              type="number"
              min="1"
              className="field"
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Unit Cost</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="field"
              value={form.unitCost}
              onChange={(e) => setForm({ ...form, unitCost: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Vendor</label>
            <input
              className="field"
              value={form.vendor}
              onChange={(e) => setForm({ ...form, vendor: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <input
              className="field"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="md:col-span-2 xl:col-span-3">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Record Purchase'}
            </button>
          </div>
        </form>
      )}

      {message && <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}
      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="panel overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-olive-200 bg-olive-50/80 text-xs uppercase tracking-wide text-steel-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Base</th>
              <th className="px-4 py-3">Equipment</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Vendor</th>
              <th className="px-4 py-3">By</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-olive-100 hover:bg-olive-50/50">
                <td className="px-4 py-3 font-mono text-xs">{new Date(r.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">{r.base_name}</td>
                <td className="px-4 py-3">{r.equipment_name}</td>
                <td className="px-4 py-3 font-semibold">{r.quantity}</td>
                <td className="px-4 py-3">{r.vendor || '—'}</td>
                <td className="px-4 py-3">{r.purchased_by_name || '—'}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-steel-500">No purchases recorded.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
