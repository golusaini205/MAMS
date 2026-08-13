export default function StatCard({
  title,
  value,
  accent = 'border-olive-600',
  hint,
  onClick,
  interactive = false,
}) {
  const Tag = interactive ? 'button' : 'div';

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`panel w-full border-l-4 ${accent} p-5 text-left transition ${
        interactive ? 'cursor-pointer hover:-translate-y-0.5 hover:bg-olive-50/80' : ''
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-steel-500">{title}</p>
      <p className="mt-2 font-display text-4xl font-bold tracking-wide text-steel-950">
        {Number(value ?? 0).toLocaleString()}
      </p>
      {hint && <p className="mt-2 text-xs text-steel-500">{hint}</p>}
    </Tag>
  );
}
