import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Audit() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/assets/audit-logs', { params: { limit: 200 } })
      .then((res) => setRows(res.data))
      .catch((err) => setError(err.response?.data?.message || err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-olive-900">Audit Trail</h2>
        <p className="text-sm text-steel-500">Immutable log of purchases, transfers, assignments, and expenditures.</p>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="panel overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-olive-200 bg-olive-50/80 text-xs uppercase tracking-wide text-steel-500">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-olive-100 hover:bg-olive-50/40">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3">{r.username || '—'}</td>
                <td className="px-4 py-3">
                  <span className="rounded bg-steel-100 px-2 py-0.5 font-mono text-xs font-semibold text-steel-800">
                    {r.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-steel-700">{r.details}</td>
              </tr>
            ))}
            {rows.length === 0 && !error && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-steel-500">No audit entries.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
