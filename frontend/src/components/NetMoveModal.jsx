import { X } from 'lucide-react';

export default function NetMoveModal({ metrics, onClose }) {
  if (!metrics) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive-950/50 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-olive-900">Net Movement Breakdown</h2>
            <p className="text-sm text-steel-500">Purchases + Transfers In − Transfers Out</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-steel-500 hover:bg-steel-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <Row label="Purchases (+)" value={metrics.purchases} tone="text-steel-900" />
          <Row label="Transfers In (+)" value={metrics.transfersIn} tone="text-emerald-700" prefix="+" />
          <Row label="Transfers Out (−)" value={metrics.transfersOut} tone="text-red-700" prefix="−" />
          <hr className="border-olive-200" />
          <div className="flex items-center justify-between font-semibold">
            <span>Total Net Movement</span>
            <span className="font-display text-2xl text-olive-800">
              {Number(metrics.netMovement ?? 0).toLocaleString()}
            </span>
          </div>
        </div>

        <button type="button" onClick={onClose} className="btn-primary mt-6 w-full">
          Close
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, tone, prefix = '' }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-olive-50/70 px-3 py-2">
      <span className="text-steel-600">{label}</span>
      <span className={`font-mono font-semibold ${tone}`}>
        {prefix}
        {Number(value ?? 0).toLocaleString()}
      </span>
    </div>
  );
}
