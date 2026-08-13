import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const emptyAssignment = {
  baseId: '',
  equipmentTypeId: '',
  quantity: '',
  assignedTo: '',
  notes: '',
};

const emptyExpenditure = {
  baseId: '',
  equipmentTypeId: '',
  quantity: '',
  reason: '',
};

export default function Assignments() {
  const { hasRole, user } = useAuth();
  const [bases, setBases] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [assignmentForm, setAssignmentForm] = useState(emptyAssignment);
  const [expenditureForm, setExpenditureForm] = useState(emptyExpenditure);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const [b, e, a, x] = await Promise.all([
      api.get('/assets/bases'),
      api.get('/assets/equipment-types'),
      api.get('/assignments'),
      api.get('/expenditures'),
    ]);
    setBases(b.data);
    setEquipment(e.data);
    setAssignments(a.data);
    setExpenditures(x.data);
    if (hasRole('BASE_COMMANDER') && user?.baseId) {
      const baseId = String(user.baseId);
      setAssignmentForm((f) => ({ ...f, baseId }));
      setExpenditureForm((f) => ({ ...f, baseId }));
    }
  };

  useEffect(() => {
    load().catch((err) => setError(err.response?.data?.message || err.message));
  }, []);

  const scopedBase = hasRole('BASE_COMMANDER');

  const submitAssignment = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/assignments', {
        ...assignmentForm,
        baseId: Number(assignmentForm.baseId),
        equipmentTypeId: Number(assignmentForm.equipmentTypeId),
        quantity: Number(assignmentForm.quantity),
      });
      setAssignmentForm({
        ...emptyAssignment,
        baseId: scopedBase ? String(user.baseId) : '',
      });
      setMessage('Assignment recorded.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Assignment failed.');
    }
  };

  const returnAssignment = async (id) => {
    setError('');
    try {
      await api.patch(`/assignments/${id}/return`);
      setMessage(`Assignment #${id} returned to stock.`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Return failed.');
    }
  };

  const submitExpenditure = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/expenditures', {
        ...expenditureForm,
        baseId: Number(expenditureForm.baseId),
        equipmentTypeId: Number(expenditureForm.equipmentTypeId),
        quantity: Number(expenditureForm.quantity),
      });
      setExpenditureForm({
        ...emptyExpenditure,
        baseId: scopedBase ? String(user.baseId) : '',
      });
      setMessage('Expenditure recorded.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Expenditure failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-olive-900">Assignments & Expenditures</h2>
        <p className="text-sm text-steel-500">Track personnel allocations and consumed assets.</p>
      </div>

      {message && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={submitAssignment} className="panel space-y-3 p-5">
          <h3 className="font-display text-xl font-semibold text-olive-900">New Assignment</h3>
          <div>
            <label className="label">Base</label>
            <select
              className="field"
              required
              disabled={scopedBase}
              value={assignmentForm.baseId}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, baseId: e.target.value })}
            >
              <option value="">Select base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Equipment</label>
            <select
              className="field"
              required
              value={assignmentForm.equipmentTypeId}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, equipmentTypeId: e.target.value })}
            >
              <option value="">Select equipment</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name}
                </option>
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
              value={assignmentForm.quantity}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, quantity: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Assigned To</label>
            <input
              className="field"
              required
              placeholder="e.g. Sgt. Ramirez"
              value={assignmentForm.assignedTo}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, assignedTo: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <input
              className="field"
              value={assignmentForm.notes}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, notes: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary">
            Assign Asset
          </button>
        </form>

        <form onSubmit={submitExpenditure} className="panel space-y-3 p-5">
          <h3 className="font-display text-xl font-semibold text-olive-900">Record Expenditure</h3>
          <div>
            <label className="label">Base</label>
            <select
              className="field"
              required
              disabled={scopedBase}
              value={expenditureForm.baseId}
              onChange={(e) => setExpenditureForm({ ...expenditureForm, baseId: e.target.value })}
            >
              <option value="">Select base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Equipment</label>
            <select
              className="field"
              required
              value={expenditureForm.equipmentTypeId}
              onChange={(e) => setExpenditureForm({ ...expenditureForm, equipmentTypeId: e.target.value })}
            >
              <option value="">Select equipment</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name}
                </option>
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
              value={expenditureForm.quantity}
              onChange={(e) => setExpenditureForm({ ...expenditureForm, quantity: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Reason</label>
            <input
              className="field"
              placeholder="e.g. Live-fire training"
              value={expenditureForm.reason}
              onChange={(e) => setExpenditureForm({ ...expenditureForm, reason: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary">
            Mark Expended
          </button>
        </form>
      </div>

      <div className="panel overflow-x-auto">
        <h3 className="border-b border-olive-200 px-4 py-3 font-display text-xl font-semibold text-olive-900">
          Active & Historical Assignments
        </h3>
        <table className="min-w-full text-left text-sm">
          <thead className="bg-olive-50/80 text-xs uppercase tracking-wide text-steel-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Base</th>
              <th className="px-4 py-3">Equipment</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Assigned To</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.id} className="border-t border-olive-100">
                <td className="px-4 py-3 font-mono text-xs">{new Date(a.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">{a.base_name}</td>
                <td className="px-4 py-3">{a.equipment_name}</td>
                <td className="px-4 py-3 font-semibold">{a.quantity}</td>
                <td className="px-4 py-3">{a.assigned_to}</td>
                <td className="px-4 py-3">{a.status}</td>
                <td className="px-4 py-3">
                  {a.status === 'ACTIVE' ? (
                    <button type="button" className="btn-secondary" onClick={() => returnAssignment(a.id)}>
                      Return
                    </button>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-steel-500">
                  No assignments yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="panel overflow-x-auto">
        <h3 className="border-b border-olive-200 px-4 py-3 font-display text-xl font-semibold text-olive-900">
          Expenditures
        </h3>
        <table className="min-w-full text-left text-sm">
          <thead className="bg-olive-50/80 text-xs uppercase tracking-wide text-steel-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Base</th>
              <th className="px-4 py-3">Equipment</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">By</th>
            </tr>
          </thead>
          <tbody>
            {expenditures.map((x) => (
              <tr key={x.id} className="border-t border-olive-100">
                <td className="px-4 py-3 font-mono text-xs">{new Date(x.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">{x.base_name}</td>
                <td className="px-4 py-3">{x.equipment_name}</td>
                <td className="px-4 py-3 font-semibold">{x.quantity}</td>
                <td className="px-4 py-3">{x.reason || '—'}</td>
                <td className="px-4 py-3">{x.expended_by_name || '—'}</td>
              </tr>
            ))}
            {expenditures.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-steel-500">
                  No expenditures yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
