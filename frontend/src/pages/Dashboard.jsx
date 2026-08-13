import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import NetMoveModal from '../components/NetMoveModal';

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const [bases, setBases] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    baseId: '',
    equipmentTypeId: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    Promise.all([api.get('/assets/bases'), api.get('/assets/equipment-types')])
      .then(([b, e]) => {
        setBases(b.data);
        setEquipment(e.data);
        if (hasRole('BASE_COMMANDER') && user?.baseId) {
          setFilters((f) => ({ ...f, baseId: String(user.baseId) }));
        }
      })
      .catch((err) => setError(err.response?.data?.message || err.message));
  }, [hasRole, user]);

  useEffect(() => {
    const params = {};
    if (filters.baseId) params.baseId = filters.baseId;
    if (filters.equipmentTypeId) params.equipmentTypeId = filters.equipmentTypeId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = `${filters.endDate}T23:59:59`;

    api
      .get('/assets/dashboard', { params })
      .then((res) => {
        setMetrics(res.data);
        setError('');
      })
      .catch((err) => setError(err.response?.data?.error || err.response?.data?.message || err.message));
  }, [filters]);

  const chartData = metrics
    ? [
        { name: 'Purchases', value: Number(metrics.purchases || 0) },
        { name: 'Transfer In', value: Number(metrics.transfersIn || 0) },
        { name: 'Transfer Out', value: Number(metrics.transfersOut || 0) },
        { name: 'Assigned', value: Number(metrics.assigned || 0) },
        { name: 'Expended', value: Number(metrics.expended || 0) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="panel p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-semibold text-olive-900">Operations Dashboard</h2>
            <p className="text-sm text-steel-500">
              Closing = Opening + Net Movement − Assigned − Expended
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="label">Base</label>
            <select
              className="field"
              value={filters.baseId}
              disabled={hasRole('BASE_COMMANDER')}
              onChange={(e) => setFilters((f) => ({ ...f, baseId: e.target.value }))}
            >
              {!hasRole('BASE_COMMANDER') && <option value="">All Bases</option>}
              {bases.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Equipment Type</label>
            <select
              className="field"
              value={filters.equipmentTypeId}
              onChange={(e) => setFilters((f) => ({ ...f, equipmentTypeId: e.target.value }))}
            >
              <option value="">All Equipment</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>{eq.name} ({eq.category})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Start Date</label>
            <input
              type="date"
              className="field"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">End Date</label>
            <input
              type="date"
              className="field"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Opening Balance" value={metrics?.openingBalance} accent="border-steel-500" hint="Before selected start date" />
        <StatCard
          title="Net Movement"
          value={metrics?.netMovement}
          accent="border-emerald-600"
          hint="Click for breakdown"
          interactive
          onClick={() => setShowModal(true)}
        />
        <StatCard title="Assigned" value={metrics?.assigned} accent="border-amber-500" />
        <StatCard title="Expended" value={metrics?.expended} accent="border-red-500" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <StatCard
          title="Closing Balance"
          value={metrics?.closingBalance}
          accent="border-olive-700"
          hint="Available after assignments & expenditures"
        />
        <div className="panel p-5 lg:col-span-2">
          <h3 className="mb-4 font-display text-xl font-semibold text-olive-900">Movement Profile</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#c9d5b8" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#51673b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {showModal && <NetMoveModal metrics={metrics} onClose={() => setShowModal(false)} />}
    </div>
  );
}
